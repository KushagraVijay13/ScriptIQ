import { NextResponse } from "next/server";
import { readFile, unlink } from "fs/promises";
import os from "os";
import path from "path";
import { evaluateFromImage, evaluateAnswerSheet } from "@/lib/gemini";
import mammoth from "mammoth";
import { query } from "@/lib/db";
import { getGrade } from "@/lib/utils";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { randomUUID } from "crypto";

export const maxDuration = 60;

export async function POST(request: Request) {
  let filePath: string | null = null;
  try {
    const body = await request.json();
    const { uploadId, fileType, subject, grade, examType, totalMarks, answerKey, inlineFile } = body;

    if (!uploadId && !inlineFile?.data) {
      return NextResponse.json({ error: "uploadId is required" }, { status: 400 });
    }

    // Find the uploaded file in tmpdir first, fall back to inlineFile across serverless containers
    const uploadDir = path.join(os.tmpdir(), "scriptiq-uploads");
    const extensions = ["pdf", "jpg", "jpeg", "png", "webp", "docx", "txt"];
    let actualFileType = fileType || inlineFile?.mimeType;
    let fileBuffer: Buffer | null = null;

    if (uploadId) {
      for (const ext of extensions) {
        const testPath = path.join(uploadDir, `${uploadId}.${ext}`);
        try {
          fileBuffer = await readFile(testPath);
          filePath = testPath;
          if (!actualFileType) {
            if (ext === "pdf") actualFileType = "application/pdf";
            else if (ext === "docx") actualFileType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            else if (ext === "txt") actualFileType = "text/plain";
            else actualFileType = `image/${ext === "jpg" ? "jpeg" : ext}`;
          }
          break;
        } catch { }
      }
    }

    if (!fileBuffer && inlineFile?.data) {
      fileBuffer = Buffer.from(inlineFile.data, "base64");
      actualFileType = actualFileType || inlineFile.mimeType || "application/octet-stream";
    }

    if (!fileBuffer) {
      return NextResponse.json({ error: "Uploaded file not found" }, { status: 404 });
    }
    let result;
    let ocrText = "";

    const resolvedExt = (filePath || inlineFile?.ext || "").toLowerCase();

    if (actualFileType === "application/pdf" || resolvedExt.endsWith("pdf")) {
      const base64 = fileBuffer.toString("base64");
      result = await evaluateFromImage({
        imageBase64: base64,
        mimeType: "application/pdf",
        subject,
        grade,
        examType,
        totalMarks: totalMarks ? parseInt(totalMarks.toString(), 10) : 100,
      });
      ocrText = `[PDF document processed directly by Gemini - Upload ID: ${uploadId}]`;
    } else if (actualFileType === "text/plain" || resolvedExt.endsWith("txt")) {
      ocrText = fileBuffer.toString("utf-8");
      result = await evaluateAnswerSheet({
        extractedText: ocrText,
        subject,
        grade,
        examType,
        totalMarks: totalMarks ? parseInt(totalMarks.toString(), 10) : 100,
        answerKey,
      });
    } else if (
      actualFileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      resolvedExt.endsWith("docx")
    ) {
      const extractResult = await mammoth.extractRawText({ buffer: fileBuffer });
      ocrText = extractResult.value;
      result = await evaluateAnswerSheet({
        extractedText: ocrText,
        subject,
        grade,
        examType,
        totalMarks: totalMarks ? parseInt(totalMarks.toString(), 10) : 100,
        answerKey,
      });
    } else {
      // Images
      const base64 = fileBuffer.toString("base64");
      result = await evaluateFromImage({
        imageBase64: base64,
        mimeType: actualFileType,
        subject,
        grade,
        examType,
        totalMarks: totalMarks ? parseInt(totalMarks.toString(), 10) : 100,
      });
      ocrText = `[Image document processed directly by Gemini - Upload ID: ${uploadId}]`;
    }

    // Ensure grade is populated
    if (!result.grade) {
      result.grade = getGrade(result.percentage || 0);
    }

    // Get authenticated user session or fall back to an existing DB user
    const session = await getServerSession(authOptions);
    let userId = (session?.user as any)?.id as string | undefined;

    if (userId) {
      const existing = await query<any[]>("SELECT id FROM User WHERE id = ?", [userId]);
      if (!existing || existing.length === 0) {
        userId = undefined;
      }
    }

    if (!userId) {
      const users = await query<any[]>("SELECT id FROM User LIMIT 1");
      if (users && users.length > 0) {
        userId = users[0].id;
      }
    }

    const evalId = `eval_${uploadId}`;

    if (userId) {
      // Deduct subscription credits
      const sub = await query<any[]>("SELECT * FROM Subscription WHERE userId = ?", [userId]);
      if (!sub || sub.length === 0) {
        await query(
          "INSERT INTO Subscription (id, userId, plan, credits, usedCredits) VALUES (?, ?, 'FREE', 9, 1)",
          [`sub_${randomUUID()}`, userId]
        );
      } else {
        await query(
          "UPDATE Subscription SET usedCredits = usedCredits + 1, credits = GREATEST(0, credits - 1) WHERE userId = ?",
          [userId]
        );
      }

      const fallbackExt = filePath?.split(".").pop() || inlineFile?.ext || "pdf";
      const originalFileName = body.fileName || `document.${fallbackExt}`;
      const strengths = result.strengths || result.strongAreas || [];
      const weaknesses = result.weaknesses || result.weakAreas || [];
      const recommendations = result.recommendations || result.aiSuggestions?.topicsToRevise || [];

      // Save into Evaluation table
      await query(
        `INSERT INTO Evaluation (
          id, userId, examType, subject, grade, totalMarks, obtainedMarks, percentage, 
          status, originalFileName, fileType, ocrText, aiResponse, marksBreakdown, 
          aiFeedback, strengths, weaknesses, recommendations
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'COMPLETED', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          evalId,
          userId,
          result.detectedExamType || examType || "Mixed",
          result.detectedSubject || subject || "Mathematics",
          result.detectedGrade || grade || "Grade 12",
          result.totalMarks || totalMarks || 100,
          result.obtainedMarks || 0,
          result.percentage || 0,
          originalFileName,
          actualFileType,
          ocrText,
          JSON.stringify(result),
          JSON.stringify(result.questionBreakdown || []),
          result.overallFeedback || "",
          JSON.stringify(strengths),
          JSON.stringify(weaknesses),
          JSON.stringify(recommendations),
        ]
      );

      // Save into SubjectMarks table
      const subjectMarksId = `sm_${randomUUID()}`;
      await query(
        `INSERT INTO SubjectMarks (
          id, evaluationId, subjectName, obtainedMarks, totalMarks, percentage, correctAnswers, totalQuestions
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
          obtainedMarks = VALUES(obtainedMarks),
          totalMarks = VALUES(totalMarks),
          percentage = VALUES(percentage),
          correctAnswers = VALUES(correctAnswers),
          totalQuestions = VALUES(totalQuestions)`,
        [
          subjectMarksId,
          evalId,
          result.detectedSubject || subject || "Mathematics",
          result.obtainedMarks || 0,
          result.totalMarks || totalMarks || 100,
          result.percentage || 0,
          result.correctCount || 0,
          (result.correctCount || 0) + (result.incorrectCount || 0) || 5,
        ]
      );
    }

    return NextResponse.json({
      success: true,
      evaluationId: evalId,
      result,
    });
  } catch (error: any) {
    console.error("Evaluation error:", error);

    // Provide a demo result if Gemini API key fails or matches placeholder
    if (
      error.message?.includes("API key") ||
      error.message?.includes("GOOGLE_GENERATIVE_AI_API_KEY") ||
      process.env.GOOGLE_GENERATIVE_AI_API_KEY === "placeholder"
    ) {
      return NextResponse.json({
        success: true,
        evaluationId: `eval_demo_${Date.now()}`,
        demo: true,
        result: getDemoResult(),
      });
    }

    return NextResponse.json(
      { error: "Evaluation failed: " + error.message },
      { status: 500 }
    );
  } finally {
    if (filePath) {
      unlink(filePath).catch(() => { });
    }
  }
}

function getDemoResult() {
  return {
    detectedSubject: "Mathematics",
    detectedCourse: "CBSE Class 12",
    detectedExamType: "Descriptive",
    detectedTopic: "Calculus",
    detectedChapters: ["Integrals", "Differential Equations"],
    detectedGrade: "Grade 12",
    detectedQuestionType: "Long answers",
    detectedLanguage: "English",
    totalMarks: 100,
    obtainedMarks: 82,
    percentage: 82,
    accuracy: 85,
    correctCount: 3,
    incorrectCount: 1,
    missingConcepts: [
      "Particular solution boundary values checking",
      "Arbitrary constants cancellation validation"
    ],
    weakAreas: [
      "Calculus integration techniques",
      "Differential equation steps"
    ],
    strongAreas: [
      "Algebraic manipulation",
      "Trigonometric substitutions"
    ],
    timeComplexity: "N/A",
    logicalMistakes: [
      "Divided by variables without verifying non-zero conditions in Q4"
    ],
    grammarMistakes: [
      "Spelled 'differential' as 'diferential' twice"
    ],
    presentationScore: 8,
    difficultyRating: "Medium",
    overallFeedback: "The student demonstrated a good understanding of core calculus concepts. They correctly solved the integration and trigonometric questions. However, they need to avoid computational errors in linear differential equation steps and pay closer attention to boundary values.",
    aiSuggestions: {
      didWell: [
        "Followed systematic and clean step-by-step mathematical logic",
        "Applied accurate trigonometric formulas and integrals"
      ],
      needsImprovement: [
        "Be careful with arithmetic signs when integrating by parts",
        "Explain final simplification steps clearly"
      ],
      topicsToRevise: [
        "Integration by Parts",
        "Linear Differential Equations"
      ],
      recommendedStudyStrategy: "Revise standard integrals of rational functions. Practice 10 linear differential equations of first order from CBSE Grade 12 past papers. Ensure checking boundary conditions when solving particular solutions.",
      estimatedPrepLevel: "Intermediate",
      confidenceLevel: 95
    },
    subjectMarks: [
      { topic: "Algebra", obtainedMarks: 18, totalMarks: 20, percentage: 90, feedback: "Excellent algebraic manipulation" },
      { topic: "Calculus", obtainedMarks: 15, totalMarks: 20, percentage: 75, feedback: "Good understanding, minor errors in integration" },
      { topic: "Geometry", obtainedMarks: 16, totalMarks: 20, percentage: 80, feedback: "Strong spatial reasoning" },
      { topic: "Statistics", obtainedMarks: 14, totalMarks: 20, percentage: 70, feedback: "Needs more practice on probability" },
      { topic: "Trigonometry", obtainedMarks: 19, totalMarks: 20, percentage: 95, feedback: "Outstanding performance" },
    ],
    questionBreakdown: [
      { questionNumber: "Q1", topic: "Linear Equations", obtainedMarks: 10, totalMarks: 10, status: "correct", feedback: "Perfect answer" },
      { questionNumber: "Q2", topic: "Integration", obtainedMarks: 7, totalMarks: 10, status: "partial", feedback: "Correct method but arithmetic error in step 3" },
      { questionNumber: "Q3", topic: "Trigonometry", obtainedMarks: 10, totalMarks: 10, status: "correct", feedback: "Excellent use of identities" },
    ],
    strengths: [
      "Strong algebraic foundation",
      "Excellent trigonometric knowledge",
      "Clear and systematic approach",
    ],
    weaknesses: [
      "Minor computational errors in calculus",
      "Statistics probability concepts need practice",
    ],
    recommendations: [
      "Practice integration problems daily for 20 minutes",
      "Review probability distributions - Binomial and Normal",
      "Take timed mock tests to reduce calculation errors",
      "Focus on NCERT examples for Statistics chapter",
    ],
  };
}

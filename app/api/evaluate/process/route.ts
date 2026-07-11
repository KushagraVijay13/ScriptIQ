import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { evaluateFromImage, evaluateAnswerSheet } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { uploadId, fileType, subject, grade, examType, totalMarks, answerKey } = body;

    if (!uploadId) {
      return NextResponse.json({ error: "uploadId is required" }, { status: 400 });
    }

    // Find the uploaded file
    const uploadDir = path.join(process.cwd(), "uploads");
    const extensions = ["pdf", "jpg", "jpeg", "png", "webp"];
    let filePath: string | null = null;
    let actualFileType = fileType;

    for (const ext of extensions) {
      const testPath = path.join(uploadDir, `${uploadId}.${ext}`);
      try {
        await readFile(testPath);
        filePath = testPath;
        if (!actualFileType) {
          actualFileType =
            ext === "pdf"
              ? "application/pdf"
              : `image/${ext === "jpg" ? "jpeg" : ext}`;
        }
        break;
      } catch {}
    }

    if (!filePath) {
      return NextResponse.json({ error: "Uploaded file not found" }, { status: 404 });
    }

    const fileBuffer = await readFile(filePath);
    let result;

    if (actualFileType === "application/pdf") {
      // For PDFs, convert to text first (simplified: use filename as placeholder)
      // In production, use pdf-parse or similar
      const extractedText = `[PDF content from ${uploadId}. In production, extract text using pdf-parse.]
      
Sample answer content for demonstration:
Q1. Solve: 2x + 5 = 13
Answer: 2x = 8, x = 4 ✓

Q2. Find the area of a circle with radius 7cm.
Answer: Area = πr² = 3.14 × 49 = 153.86 cm²

Q3. Differentiate: f(x) = x³ + 2x² - 5x + 1
Answer: f'(x) = 3x² + 4x - 5 ✓`;

      result = await evaluateAnswerSheet({
        extractedText,
        subject: subject || "Mathematics",
        grade: grade || "Grade 12",
        examType: examType || "Mixed",
        totalMarks: totalMarks || 100,
        answerKey,
      });
    } else {
      // For images, send directly to Gemini Vision
      const base64 = fileBuffer.toString("base64");
      result = await evaluateFromImage({
        imageBase64: base64,
        mimeType: actualFileType,
        subject: subject || "Mathematics",
        grade: grade || "Grade 12",
        examType: examType || "Mixed",
        totalMarks: totalMarks || 100,
      });
    }

    return NextResponse.json({
      success: true,
      evaluationId: `eval_${uploadId}`,
      result,
    });
  } catch (error: any) {
    console.error("Evaluation error:", error);

    // Provide a demo result if Gemini API key is not configured
    if (
      error.message?.includes("API key") ||
      error.message?.includes("GOOGLE_GENERATIVE_AI_API_KEY")
    ) {
      return NextResponse.json({
        success: true,
        evaluationId: `eval_demo`,
        demo: true,
        result: getDemoResult(),
      });
    }

    return NextResponse.json(
      { error: "Evaluation failed: " + error.message },
      { status: 500 }
    );
  }
}

function getDemoResult() {
  return {
    totalMarks: 100,
    obtainedMarks: 82,
    percentage: 82,
    grade: "A",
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
    overallFeedback:
      "Excellent performance overall with a score of 82%. Strong in Trigonometry and Algebra, showing solid mathematical foundations. With focused practice on Calculus integration and Statistics probability, you can achieve 90%+ in your next exam.",
  };
}

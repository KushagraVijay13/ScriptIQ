import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";

async function getGeminiModel(systemInstruction?: string) {
  let key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  try {
    const settings = await query<any[]>("SELECT value FROM SystemSetting WHERE `key` = 'gemini_api_key'");
    if (settings && settings.length > 0 && settings[0].value) {
      key = settings[0].value;
    }
  } catch (e) {}

  const genAI = new GoogleGenerativeAI(key || "");
  return genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction,
    safetySettings: [
      {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_NONE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        threshold: HarmBlockThreshold.BLOCK_NONE,
      },
    ],
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { evaluationId, message, history = [] } = body;

    if (!evaluationId || !message) {
      return NextResponse.json({ error: "evaluationId and message are required" }, { status: 400 });
    }

    let evaluation: any = null;
    let aiResponseData: any = {};
    let isDemo = false;

    if (evaluationId.startsWith("eval_demo")) {
      isDemo = true;
      evaluation = {
        subject: "Mathematics",
        grade: "Grade 12",
        examType: "Descriptive",
        totalMarks: 100,
        obtainedMarks: 82,
        percentage: 82,
        ocrText: "Sample equations and derivative answers.",
      };
    } else {
      const evals = await query<any[]>("SELECT * FROM Evaluation WHERE id = ?", [evaluationId]);
      if (!evals || evals.length === 0) {
        isDemo = true;
        evaluation = {
          subject: "Mathematics",
          grade: "Grade 12",
          examType: "Descriptive",
          totalMarks: 100,
          obtainedMarks: 82,
          percentage: 82,
          ocrText: "Sample equations and derivative answers.",
        };
      } else {
        evaluation = evals[0];
        try {
          aiResponseData = typeof evaluation.aiResponse === "string" 
            ? JSON.parse(evaluation.aiResponse) 
            : evaluation.aiResponse;
        } catch (e) {}
      }
    }

    const systemPrompt = `
You are ScriptIQ's Senior AI Evaluation Assistant.
You have access to the student's evaluated answer sheet and the generated AI evaluation report.

CONTEXT:
- Subject: ${evaluation.subject}
- Grade: ${evaluation.grade}
- Exam Type: ${evaluation.examType}
- Total Marks: ${evaluation.totalMarks}
- Obtained Marks: ${evaluation.obtainedMarks}
- Percentage: ${evaluation.percentage}%

DETAILED EVALUATION REPORT:
${JSON.stringify(aiResponseData || {}, null, 2)}

EXTRACTED ANSWER SHEET TEXT / OCR CONTENT:
---
${evaluation.ocrText || "Not available"}
---

Your role is to help the student understand their performance, explain specific questions and mistakes, and provide constructive suggestions to improve.
Be encouraging, educational, clear, and direct.
Answer user questions using the provided evaluation context. If the user asks general tutoring questions related to the subject, guide them using educational best practices. Keep responses structured and neat.
`;

    if (isDemo || !process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY === "placeholder") {
      const lower = message.toLowerCase();
      let reply = "I am ready to help you with your evaluation. How can I assist you?";
      if (lower.includes("where did i lose") || lower.includes("marks")) {
        reply = "You lost marks primarily in the **Calculus** section (Question 2), where you had a minor arithmetic computation error in Step 3 of the integration. You also lost marks on boundary condition checks in **Differential Equations**.";
      } else if (lower.includes("improve") || lower.includes("needs improvement")) {
        reply = "To improve, you should: \n1. Focus on standard integration formulas.\n2. Avoid computation sign errors when doing Integration by Parts.\n3. Verify domain constraints and boundary conditions in linear differential equations.";
      } else if (lower.includes("explain question")) {
        reply = "In Question 2, you attempted to integrate a rational function using substitution. Your choice of substitution was correct, and your first two steps were perfect. However, in Step 3, you made an arithmetic sign error while adding the constant term, leading to an incorrect final expression. That's why you received 7/10 marks.";
      } else if (lower.includes("correct answer") || lower.includes("give the correct")) {
        reply = "For Question 2, the integral should evaluate to: \n$$\\int \\frac{x}{x^2 + 1} dx = \\frac{1}{2} \\ln|x^2 + 1| + C$$.\nMake sure to verify that the factor of 1/2 is included correctly.";
      } else if (lower.includes("score 95%") || lower.includes("score 95")) {
        reply = "To score 95% or higher:\n1. Practice under exam timed conditions to minimize computational slips.\n2. Dedicate 20-30 minutes daily to calculus practice.\n3. Take 2 full-length mock exams and self-assess using our model answer key.";
      } else if (lower.includes("revision plan") || lower.includes("study plan")) {
        reply = "**Calculus Revision Plan:**\n- **Day 1-2**: Practice standard integrals using NCERT / class notes.\n- **Day 3**: Review Integration by Parts methods.\n- **Day 4-5**: Revise homogeneous linear differential equations and practice solving particular solutions.\n- **Day 6**: Complete a 1-hour practice worksheet on calculus.";
      } else if (lower.includes("practice questions") || lower.includes("generate practice")) {
        reply = "Here are 3 practice questions for you:\n\n1. *Integration*: Evaluate $\\int x^2 e^x dx$.\n2. *Differential Equations*: Solve the differential equation $\\frac{dy}{dx} + 2y = e^{-x}$ with initial condition $y(0) = 1$.\n3. *Trigonometry*: Prove that $\\cos(3x) = 4\\cos^3(x) - 3\\cos(x)$.";
      } else if (lower.includes("chapters") || lower.includes("what chapters")) {
        reply = "Based on your mistakes, you should focus on these two chapters:\n1. **Integrals** (specifically Integration by Parts and Rational Function integrals).\n2. **Differential Equations** (specifically solving first-order linear differential equations).";
      }
      return NextResponse.json({ success: true, reply });
    }

    const model = await getGeminiModel(systemPrompt);
    let geminiHistory = history.map((msg: any) => ({
      role: msg.sender === "user" ? "user" : "model",
      parts: [{ text: msg.text }],
    }));

    // Gemini API constraint: first message in history must be from user
    if (geminiHistory.length > 0 && geminiHistory[0].role === "model") {
      geminiHistory = geminiHistory.slice(1);
    }

    const chat = model.startChat({
      history: geminiHistory,
    });

    const chatResult = await chat.sendMessage(message);
    const replyText = chatResult.response.text();

    return NextResponse.json({
      success: true,
      reply: replyText,
    });
  } catch (error: any) {
    console.error("Chatbot API error:", error);
    return NextResponse.json(
      { error: "Chat processing failed: " + error.message },
      { status: 500 }
    );
  }
}

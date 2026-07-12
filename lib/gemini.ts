import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";

import { query } from "./db";

async function getGeminiModel() {
  let key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  try {
    const settings = await query<any[]>("SELECT value FROM SystemSetting WHERE `key` = 'gemini_api_key'");
    if (settings && settings.length > 0 && settings[0].value) {
      key = settings[0].value;
    }
  } catch (e) {
    // Fallback if settings table is not yet initialized or fails
  }

  const genAI = new GoogleGenerativeAI(key || "");
  return genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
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

export interface EvaluationResult {
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  grade: string;
  subjectMarks: {
    topic: string;
    obtainedMarks: number;
    totalMarks: number;
    percentage: number;
    feedback: string;
  }[];
  questionBreakdown: {
    questionNumber: string;
    topic: string;
    obtainedMarks: number;
    totalMarks: number;
    status: "correct" | "partial" | "incorrect";
    feedback: string;
  }[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  overallFeedback: string;
}

export async function evaluateAnswerSheet(params: {
  extractedText: string;
  subject: string;
  grade: string;
  examType: string;
  totalMarks: number;
  answerKey?: string;
}): Promise<EvaluationResult> {
  const prompt = `
You are an expert ${params.subject} examiner for ${params.grade} students.

Evaluate the following answer sheet and provide detailed, accurate marks.

EXAM DETAILS:
- Subject: ${params.subject}
- Grade/Level: ${params.grade}
- Exam Type: ${params.examType}
- Total Marks: ${params.totalMarks}
${params.answerKey ? `- Answer Key/Reference: ${params.answerKey}` : ""}

ANSWER SHEET CONTENT:
${params.extractedText}

Provide your evaluation in the following JSON format ONLY (no markdown, no explanation outside JSON):
{
  "totalMarks": ${params.totalMarks},
  "obtainedMarks": <number>,
  "percentage": <number>,
  "grade": "<A+|A|B+|B|C+|C|D|F>",
  "subjectMarks": [
    {
      "topic": "<topic name>",
      "obtainedMarks": <number>,
      "totalMarks": <number>,
      "percentage": <number>,
      "feedback": "<brief topic feedback>"
    }
  ],
  "questionBreakdown": [
    {
      "questionNumber": "Q1",
      "topic": "<topic>",
      "obtainedMarks": <number>,
      "totalMarks": <number>,
      "status": "<correct|partial|incorrect>",
      "feedback": "<specific feedback for this answer>"
    }
  ],
  "strengths": [
    "<strength 1>",
    "<strength 2>",
    "<strength 3>"
  ],
  "weaknesses": [
    "<weakness 1>",
    "<weakness 2>"
  ],
  "recommendations": [
    "<actionable recommendation 1>",
    "<actionable recommendation 2>",
    "<actionable recommendation 3>",
    "<actionable recommendation 4>"
  ],
  "overallFeedback": "<2-3 sentence comprehensive overall feedback>"
}

Be accurate, fair, and educationally constructive in your evaluation.
`;

  const model = await getGeminiModel();
  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();

  // Parse JSON response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse AI evaluation response");
  }

  const evaluation: EvaluationResult = JSON.parse(jsonMatch[0]);
  return evaluation;
}

export async function evaluateFromImage(params: {
  imageBase64: string;
  mimeType: string;
  subject: string;
  grade: string;
  examType: string;
  totalMarks: number;
}): Promise<EvaluationResult> {
  const prompt = `
You are an expert ${params.subject} examiner for ${params.grade} students.

Look at this answer sheet image and evaluate it thoroughly.

EXAM DETAILS:
- Subject: ${params.subject}
- Grade/Level: ${params.grade}  
- Exam Type: ${params.examType}
- Total Marks: ${params.totalMarks}

First read all the answers from the image, then evaluate them and provide results in this JSON format ONLY:
{
  "totalMarks": ${params.totalMarks},
  "obtainedMarks": <number>,
  "percentage": <number>,
  "grade": "<A+|A|B+|B|C+|C|D|F>",
  "subjectMarks": [
    {
      "topic": "<topic name>",
      "obtainedMarks": <number>,
      "totalMarks": <number>,
      "percentage": <number>,
      "feedback": "<brief topic feedback>"
    }
  ],
  "questionBreakdown": [
    {
      "questionNumber": "Q1",
      "topic": "<topic>",
      "obtainedMarks": <number>,
      "totalMarks": <number>,
      "status": "<correct|partial|incorrect>",
      "feedback": "<specific feedback>"
    }
  ],
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>"],
  "recommendations": ["<recommendation 1>", "<recommendation 2>", "<recommendation 3>"],
  "overallFeedback": "<comprehensive 2-3 sentence feedback>"
}
`;

  const model = await getGeminiModel();
  const result = await model.generateContent([
    {
      inlineData: {
        data: params.imageBase64,
        mimeType: params.mimeType as "image/jpeg" | "image/png" | "image/webp",
      },
    },
    prompt,
  ]);

  const response = await result.response;
  const text = response.text();

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse AI evaluation response");
  }

  return JSON.parse(jsonMatch[0]);
}

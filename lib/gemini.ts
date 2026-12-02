import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { query } from "./db";
import { getGrade } from "./utils";

let cachedDbGeminiKey: { value: string | undefined; fetchedAt: number } | null = null;
const GEMINI_KEY_CACHE_TTL_MS = 30_000;

export function invalidateGeminiKeyCache() {
  cachedDbGeminiKey = null;
}

/**
 * Resolves the Gemini API key from SystemSetting first (with short TTL cache), then environment variable.
 */
export async function getGeminiApiKey(): Promise<string | undefined> {
  const now = Date.now();
  let key = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();

  if (cachedDbGeminiKey && now - cachedDbGeminiKey.fetchedAt < GEMINI_KEY_CACHE_TTL_MS) {
    if (cachedDbGeminiKey.value) key = cachedDbGeminiKey.value;
  } else {
    try {
      const settings = await query<any[]>("SELECT value FROM SystemSetting WHERE `key` = 'gemini_api_key'");
      const dbVal = settings && settings.length > 0 && settings[0].value
        ? String(settings[0].value).trim()
        : undefined;
      cachedDbGeminiKey = { value: dbVal, fetchedAt: now };
      if (dbVal) key = dbVal;
    } catch {
      // Fallback if settings table is not yet initialized or fails
    }
  }

  if (!key || key === "placeholder") {
    return undefined;
  }
  return key;
}

const FALLBACK_MODELS = [
  "gemini-3-flash-preview",
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-flash-latest",
];

export const FAST_FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite-preview",
  "gemini-3-flash-preview",
  "gemini-flash-latest",
];

export const FAST_JSON_GENERATION_CONFIG = {
  responseMimeType: "application/json",
  thinkingConfig: { thinkingLevel: "minimal" },
};

function getCandidateModels(baseModels: string[] = FALLBACK_MODELS): string[] {
  const configured = process.env.GEMINI_MODEL?.trim();
  if (!configured) return baseModels;
  return [configured, ...baseModels.filter((m) => m !== configured)];
}

function resolveGenerationConfigForModel(
  modelName: string,
  generationConfig?: Record<string, any>
): Record<string, any> | undefined {
  if (!generationConfig) return undefined;
  const resolved: Record<string, any> = { ...generationConfig };
  if (resolved.thinkingConfig) {
    if (modelName.startsWith("gemini-3.8")) {
      resolved.thinkingConfig = { thinkingLevel: "low" };
    } else if (modelName.startsWith("gemini-3")) {
      resolved.thinkingConfig = { thinkingLevel: "minimal" };
    } else {
      delete resolved.thinkingConfig;
    }
  }
  return resolved;
}

export async function getGeminiModel(
  systemInstruction?: string,
  modelOverride?: string,
  generationConfig?: Record<string, any>
) {
  const key = await getGeminiApiKey();
  if (!key) {
    throw new Error("GOOGLE_GENERATIVE_AI_API_KEY is not configured");
  }

  const modelName = modelOverride || getCandidateModels()[0];
  const resolvedConfig = resolveGenerationConfigForModel(modelName, generationConfig);
  const genAI = new GoogleGenerativeAI(key);
  return genAI.getGenerativeModel({
    model: modelName,
    ...(systemInstruction ? { systemInstruction } : {}),
    ...(resolvedConfig ? { generationConfig: resolvedConfig } : {}),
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

function isRetryableGeminiError(error: any): boolean {
  const status = error?.status;
  const name = String(error?.name || "");
  const msg = String(error?.message || "");
  return (
    status === 503 ||
    status === 429 ||
    status === 404 ||
    name === "AbortError" ||
    msg.includes("503") ||
    msg.includes("high demand") ||
    msg.includes("429") ||
    msg.includes("404") ||
    msg.toLowerCase().includes("timeout") ||
    msg.toLowerCase().includes("aborted")
  );
}

export function parseGeminiJson<T = any>(rawText: string): T {
  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to locate JSON payload in Gemini response");
  }
  const raw = jsonMatch[0];
  try {
    return JSON.parse(raw) as T;
  } catch {
    const sanitized = raw
      .replace(/\\(?!(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))/g, "\\\\")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " ");
    return JSON.parse(sanitized) as T;
  }
}

export async function generateContentWithFallback(
  content: Parameters<ReturnType<GoogleGenerativeAI["getGenerativeModel"]>["generateContent"]>[0],
  systemInstruction?: string,
  generationConfig?: Record<string, any>,
  options?: { models?: string[]; timeoutMs?: number }
): Promise<string> {
  let lastError: any;
  const requestOptions = options?.timeoutMs ? { timeout: options.timeoutMs } : undefined;
  for (const modelName of getCandidateModels(options?.models)) {
    try {
      const model = await getGeminiModel(systemInstruction, modelName, generationConfig);
      const result = await model.generateContent(content, requestOptions);
      return result.response.text();
    } catch (err: any) {
      lastError = err;
      if (!isRetryableGeminiError(err)) {
        throw err;
      }
      console.warn(`Gemini model ${modelName} failed (${err.status || err.message}), trying fallback...`);
    }
  }
  throw lastError;
}

export async function sendChatWithFallback(
  history: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }>,
  message: string,
  systemInstruction?: string
): Promise<string> {
  let lastError: any;
  for (const modelName of getCandidateModels()) {
    try {
      const model = await getGeminiModel(systemInstruction, modelName);
      const chat = model.startChat({ history });
      const result = await chat.sendMessage(message);
      return result.response.text();
    } catch (err: any) {
      lastError = err;
      if (!isRetryableGeminiError(err)) {
        throw err;
      }
      console.warn(`Gemini chat model ${modelName} failed (${err.status || err.message}), trying fallback...`);
    }
  }
  throw lastError;
}

export interface EvaluationResult {
  detectedSubject: string;
  detectedGrade: string;
  detectedExamType: string;
  detectedCourse?: string;
  detectedChapter?: string;
  detectedChapters?: string[];
  detectedQuestionType?: string;
  detectedLanguage?: string;
  detectedTopic?: string;
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  grade: string;
  accuracy: number;
  correctCount: number;
  incorrectCount: number;
  missingConcepts: string[];
  weakAreas: string[];
  strongAreas: string[];
  timeComplexity?: string;
  logicalMistakes: string[];
  grammarMistakes: string[];
  presentationScore: number;
  difficultyRating: string;
  overallFeedback: string;
  aiSuggestions: {
    didWell: string[];
    needsImprovement: string[];
    topicsToRevise: string[];
    recommendedStudyStrategy: string;
    estimatedPrepLevel: string;
    confidenceLevel: number;
  };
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
}

function normalizeEvaluationResult(
  evaluation: EvaluationResult,
  requestedTotalMarks?: number
): EvaluationResult {
  const totalMarks =
    Number(evaluation.totalMarks) > 0
      ? Math.round(Number(evaluation.totalMarks))
      : requestedTotalMarks && requestedTotalMarks > 0
      ? Math.round(requestedTotalMarks)
      : 100;

  const breakdown = Array.isArray(evaluation.questionBreakdown)
    ? evaluation.questionBreakdown.map((q, idx) => {
        const qTotal = Math.max(1, Number(q.totalMarks) || 1);
        const qObtained = Math.min(qTotal, Math.max(0, Number(q.obtainedMarks) || 0));
        const status: "correct" | "partial" | "incorrect" =
          qObtained >= qTotal ? "correct" : qObtained <= 0 ? "incorrect" : "partial";
        return {
          ...q,
          questionNumber: q.questionNumber || `Q${idx + 1}`,
          totalMarks: qTotal,
          obtainedMarks: Math.round(qObtained * 10) / 10,
          status,
        };
      })
    : [];

  let obtainedMarks = Math.min(totalMarks, Math.max(0, Number(evaluation.obtainedMarks) || 0));
  if (breakdown.length > 0) {
    const breakdownTotal = breakdown.reduce((s, q) => s + q.totalMarks, 0);
    const breakdownObtained = breakdown.reduce((s, q) => s + q.obtainedMarks, 0);
    if (breakdownTotal === totalMarks) {
      obtainedMarks = Math.min(totalMarks, Math.round(breakdownObtained * 10) / 10);
    }
  } else {
    obtainedMarks = Math.round(obtainedMarks * 10) / 10;
  }

  const percentage = Math.min(100, Math.max(0, Math.round((obtainedMarks / totalMarks) * 100)));
  const subjectMarks = Array.isArray(evaluation.subjectMarks)
    ? evaluation.subjectMarks.map((s) => {
        const sTotal = Math.max(1, Number(s.totalMarks) || 1);
        const sObtained = Math.min(sTotal, Math.max(0, Number(s.obtainedMarks) || 0));
        return {
          ...s,
          totalMarks: sTotal,
          obtainedMarks: Math.round(sObtained * 10) / 10,
          percentage: Math.min(100, Math.max(0, Math.round((sObtained / sTotal) * 100))),
        };
      })
    : [];

  const correctCount =
    breakdown.length > 0
      ? breakdown.filter((q) => q.status === "correct").length
      : Math.max(0, Math.round(Number(evaluation.correctCount) || 0));
  const incorrectCount =
    breakdown.length > 0
      ? breakdown.filter((q) => q.status === "incorrect").length
      : Math.max(0, Math.round(Number(evaluation.incorrectCount) || 0));

  return {
    ...evaluation,
    totalMarks,
    obtainedMarks,
    percentage,
    grade: getGrade(percentage),
    accuracy: Math.min(100, Math.max(0, Math.round(Number(evaluation.accuracy) || percentage))),
    presentationScore: Math.min(10, Math.max(1, Math.round(Number(evaluation.presentationScore) || 7))),
    correctCount,
    incorrectCount,
    questionBreakdown: breakdown,
    subjectMarks,
    detectedChapter: evaluation.detectedChapters?.join(", ") || evaluation.detectedTopic,
    aiSuggestions: evaluation.aiSuggestions
      ? {
          ...evaluation.aiSuggestions,
          confidenceLevel: Math.min(
            100,
            Math.max(0, Math.round(Number(evaluation.aiSuggestions.confidenceLevel) || 85))
          ),
        }
      : evaluation.aiSuggestions,
  };
}

export async function evaluateAnswerSheet(params: {
  extractedText: string;
  subject?: string;
  grade?: string;
  examType?: string;
  totalMarks?: number;
  answerKey?: string;
}): Promise<EvaluationResult> {
  const prompt = `
You are an expert examiner. Evaluate the following student answer sheet.

Automatically detect all metadata about the uploaded answer sheet, including:
- Subject (e.g., Mathematics, Physics, Python, DBMS, B.Tech CSE, Grade 10 Science, JEE, NEET, UPSC, etc.)
- Course (e.g., CBSE Grade 12, B.Tech, MCA, etc.)
- Exam Type (e.g., MCQ, Descriptive, Mixed)
- Topic (major topics covered)
- Chapters (list of chapters covered)
- Grade/Class level (e.g., Grade 12, Undergraduate, B.Tech, UPSC, etc.)
- Question Type (e.g., Multiple Choice, Short Answer, Long Essay, Code)
- Language (e.g., English, Hindi, etc.)

Evaluate the content on the following parameters:
- Correct Answers & Wrong Answers count
- Missing Points & Conceptual Mistakes
- Grammar & spelling mistakes (where applicable)
- Presentation & formatting score (1 to 10 scale)
- Logical Flow & reasoning accuracy
- Accuracy % & Completeness
- Understanding & difficulty of questions handled
- Time complexity analysis (ONLY if the answers contain programming/coding solutions, else "N/A")

EXAM DETAILS (If provided by the user. If not provided or if "Auto-detect" is selected, detect them automatically from the text):
- Suggested Subject: ${params.subject || "Auto-detect"}
- Suggested Grade: ${params.grade || "Auto-detect"}
- Suggested Exam Type: ${params.examType || "Auto-detect"}
- Total Marks: ${params.totalMarks || 100}
${params.answerKey ? `- Answer Key/Reference: ${params.answerKey}` : ""}

ANSWER SHEET CONTENT:
---
${params.extractedText}
---

Provide your complete evaluation in the following JSON format ONLY (no markdown formatting, no text before or after the JSON):
{
  "detectedSubject": "<subject>",
  "detectedCourse": "<course>",
  "detectedExamType": "<exam type>",
  "detectedTopic": "<major topic>",
  "detectedChapters": ["<chapter 1>", "<chapter 2>"],
  "detectedGrade": "<grade/level>",
  "detectedQuestionType": "<question type>",
  "detectedLanguage": "<language>",
  "totalMarks": ${params.totalMarks || 100},
  "obtainedMarks": <number>,
  "percentage": <number>,
  "grade": "<A+|A|B+|B|C|D|F>",
  "accuracy": <number between 0 and 100 representing accuracy percentage>,
  "correctCount": <number>,
  "incorrectCount": <number>,
  "missingConcepts": ["<concept 1>", "<concept 2>"],
  "weakAreas": ["<area 1>", "<area 2>"],
  "strongAreas": ["<area 1>", "<area 2>"],
  "timeComplexity": "<Time complexity e.g., O(N) or N/A>",
  "logicalMistakes": ["<mistake 1>", "<mistake 2>"],
  "grammarMistakes": ["<mistake 1>", "<mistake 2>"],
  "presentationScore": <number between 1 and 10>,
  "difficultyRating": "<Easy|Medium|Hard>",
  "overallFeedback": "<detailed overall summary feedback>",
  "aiSuggestions": {
    "didWell": ["<strength/what they did well 1>", "<strength 2>"],
    "needsImprovement": ["<improvement area 1>", "<improvement area 2>"],
    "topicsToRevise": ["<topic to revise 1>", "<topic to revise 2>"],
    "recommendedStudyStrategy": "<concrete step-by-step study/revision strategy>",
    "estimatedPrepLevel": "<Beginner|Intermediate|Advanced>",
    "confidenceLevel": <number between 0 and 100 representing confidence in detection and evaluation>
  },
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
      "feedback": "<detailed feedback for this specific answer>"
    }
  ],
  "strengths": ["<strength 1>", "<strength 2>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>"],
  "recommendations": ["<recommendation 1>", "<recommendation 2>"]
}
`;

  const text = await generateContentWithFallback(prompt, undefined, FAST_JSON_GENERATION_CONFIG);
  const evaluation = parseGeminiJson<EvaluationResult>(text);
  return normalizeEvaluationResult(evaluation, params.totalMarks);
}

export async function evaluateFromImage(params: {
  imageBase64: string;
  mimeType: string;
  subject?: string;
  grade?: string;
  examType?: string;
  totalMarks?: number;
}): Promise<EvaluationResult> {
  const prompt = `
You are an expert examiner. Evaluate the following student answer sheet image.

Automatically detect all metadata about the uploaded answer sheet, including:
- Subject (e.g., Mathematics, Physics, Python, DBMS, B.Tech CSE, Grade 10 Science, JEE, NEET, UPSC, etc.)
- Course (e.g., CBSE Grade 12, B.Tech, MCA, etc.)
- Exam Type (e.g., MCQ, Descriptive, Mixed)
- Topic (major topics covered)
- Chapters (list of chapters covered)
- Grade/Class level (e.g., Grade 12, Undergraduate, B.Tech, UPSC, etc.)
- Question Type (e.g., Multiple Choice, Short Answer, Long Essay, Code)
- Language (e.g., English, Hindi, etc.)

Evaluate the content on the following parameters:
- Correct Answers & Wrong Answers count
- Missing Points & Conceptual Mistakes
- Grammar & spelling mistakes (where applicable)
- Presentation & formatting score (1 to 10 scale)
- Logical Flow & reasoning accuracy
- Accuracy % & Completeness
- Understanding & difficulty of questions handled
- Time complexity analysis (ONLY if the answers contain programming/coding solutions, else "N/A")

EXAM DETAILS (If provided by the user. If not provided or if "Auto-detect" is selected, detect them automatically from the image):
- Suggested Subject: ${params.subject || "Auto-detect"}
- Suggested Grade: ${params.grade || "Auto-detect"}
- Suggested Exam Type: ${params.examType || "Auto-detect"}
- Total Marks: ${params.totalMarks || 100}

First read all the answers from the image, then evaluate them and provide results in this JSON format ONLY (no markdown formatting, no text before or after the JSON):
{
  "detectedSubject": "<subject>",
  "detectedCourse": "<course>",
  "detectedExamType": "<exam type>",
  "detectedTopic": "<major topic>",
  "detectedChapters": ["<chapter 1>", "<chapter 2>"],
  "detectedGrade": "<grade/level>",
  "detectedQuestionType": "<question type>",
  "detectedLanguage": "<language>",
  "totalMarks": ${params.totalMarks || 100},
  "obtainedMarks": <number>,
  "percentage": <number>,
  "grade": "<A+|A|B+|B|C|D|F>",
  "accuracy": <number between 0 and 100 representing accuracy percentage>,
  "correctCount": <number>,
  "incorrectCount": <number>,
  "missingConcepts": ["<concept 1>", "<concept 2>"],
  "weakAreas": ["<area 1>", "<area 2>"],
  "strongAreas": ["<area 1>", "<area 2>"],
  "timeComplexity": "<Time complexity e.g., O(N) or N/A>",
  "logicalMistakes": ["<mistake 1>", "<mistake 2>"],
  "grammarMistakes": ["<mistake 1>", "<mistake 2>"],
  "presentationScore": <number between 1 and 10>,
  "difficultyRating": "<Easy|Medium|Hard>",
  "overallFeedback": "<detailed overall summary feedback>",
  "aiSuggestions": {
    "didWell": ["<strength/what they did well 1>", "<strength 2>"],
    "needsImprovement": ["<improvement area 1>", "<improvement area 2>"],
    "topicsToRevise": ["<topic to revise 1>", "<topic to revise 2>"],
    "recommendedStudyStrategy": "<concrete step-by-step study/revision strategy>",
    "estimatedPrepLevel": "<Beginner|Intermediate|Advanced>",
    "confidenceLevel": <number between 0 and 100 representing confidence in detection and evaluation>
  },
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
      "feedback": "<detailed feedback for this specific answer>"
    }
  ],
  "strengths": ["<strength 1>", "<strength 2>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>"],
  "recommendations": ["<recommendation 1>", "<recommendation 2>"]
}
`;

  const text = await generateContentWithFallback(
    [
      {
        inlineData: {
          data: params.imageBase64,
          mimeType: params.mimeType as any,
        },
      },
      prompt,
    ],
    undefined,
    FAST_JSON_GENERATION_CONFIG
  );

  const evaluation = parseGeminiJson<EvaluationResult>(text);
  return normalizeEvaluationResult(evaluation, params.totalMarks);
}

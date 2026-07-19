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

  const model = await getGeminiModel();
  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse AI evaluation response");
  }

  const evaluation: EvaluationResult = JSON.parse(jsonMatch[0]);
  
  // Set detectedChapter as a string for compatibility
  evaluation.detectedChapter = evaluation.detectedChapters?.join(", ") || evaluation.detectedTopic;
  
  return evaluation;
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

  const model = await getGeminiModel();
  const result = await model.generateContent([
    {
      inlineData: {
        data: params.imageBase64,
        mimeType: params.mimeType as any,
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

  const evaluation: EvaluationResult = JSON.parse(jsonMatch[0]);
  
  // Set detectedChapter as a string for compatibility
  evaluation.detectedChapter = evaluation.detectedChapters?.join(", ") || evaluation.detectedTopic;
  
  return evaluation;
}

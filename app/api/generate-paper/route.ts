import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";
import path from "path";

const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export interface Question {
  id: string;
  number: string;
  text: string;
  options?: string[];
  marks: number;
  answerKey?: string;
  explanation?: string;
  bloomsTaxonomy?: string;
  bloomsLevel?: string;
}

export interface QuestionPaperSection {
  title: string;
  instructions: string;
  questions: Question[];
}

export interface CoverPageInfo {
  session: string;
  semesterOrTerm: string;
  examCode: string;
  courseOrClass: string;
}

export interface DifficultyAnalysis {
  easyPercentage: number;
  mediumPercentage: number;
  hardPercentage: number;
  summary: string;
}

export interface QuestionPaper {
  title: string;
  institution: string;
  subject: string;
  grade: string;
  duration: string;
  totalMarks: number;
  coverPage?: CoverPageInfo;
  difficultyAnalysis?: DifficultyAnalysis;
  generalInstructions: string[];
  sections: QuestionPaperSection[];
}

export async function POST(request: Request) {
  let body: any = {};
  try {
    body = await request.json();
  } catch (e) {
    // fallback
  }

  const {
    category = "School Education",
    examName = "CBSE",
    boardOrUniversity = "CBSE",
    subject = "Mathematics",
    grade = "Grade 10",
    difficulty = "Medium",
    paperType = "mixed",
    totalMarks = 50,
    duration = "90 Minutes",
    negativeMarking = "None",
    language = "English",
    questionTypes = [],
    syllabusText = "",
    uploadId = "",
    institution = "SCRIPTIQ ACADEMY / BOARD EXAMINATION",
    questionBreakdown,
  } = body || {};

  try {
    // 1. Resolve syllabus text (if uploadId is supplied, read .txt file)
    let finalSyllabus = syllabusText || "";
    if (uploadId) {
      try {
        const uploadDir = path.join(process.cwd(), "uploads");
        const filePath = path.join(uploadDir, `${uploadId}.txt`);
        if (fs.existsSync(filePath)) {
          finalSyllabus = fs.readFileSync(filePath, "utf8");
        }
      } catch (err) {
        console.error("Failed to read uploaded syllabus txt in API route:", err);
      }
    }

    // 2. Fallback check if API key is missing
    if (!apiKey) {
      return NextResponse.json({
        success: true,
        demo: true,
        paper: getDemoQuestionPaper(
          subject,
          grade,
          difficulty,
          paperType,
          typeof totalMarks === "number" ? totalMarks : parseInt(totalMarks) || 50,
          duration,
          institution,
          category,
          examName,
          questionBreakdown
        ),
      });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // 3. Build Question Count Breakdown guidelines if enabled
    let breakdownInstructions = "";
    if (questionBreakdown) {
      const { count1m = 0, count2m = 0, count3m = 0, count5m = 0 } = questionBreakdown;
      breakdownInstructions = `
CRITICAL QUESTION COUNT & MARKS REQUIREMENT:
- Generate EXACTLY ${count1m} MCQs/objective questions carrying 1 mark each.
- Generate EXACTLY ${count2m} Short questions carrying 2 marks each.
- Generate EXACTLY ${count3m} Short/Medium questions carrying 3-4 marks each.
- Generate EXACTLY ${count5m} Long/Problem questions carrying 5 marks each.
Total paper marks must equal sum of questions.`;
    }

    const formatInstruction =
      paperType === "objective"
        ? "OBJECTIVE ONLY: All questions must be Multiple Choice Questions (MCQs) or Objective items with choices (A, B, C, D)."
        : paperType === "subjective"
        ? "SUBJECTIVE ONLY: All questions must be descriptive, analytical, numerical, or essays with step allocations. DO NOT include standard MCQs."
        : "MIXED FORMAT: Include Section A (Objective/MCQs), Section B (Short Answer), and Section C (Long Answer/Problems).";

    // 4. Construct System Prompt carrying detailed validations
    const prompt = `
You are a senior board examiner and expert educational designer creating a high-quality, professional, realistic examination paper.

EXAM CONFIGURATION DETAILS:
- Category: ${category}
- Exam Name: ${examName}
- Board/University: ${boardOrUniversity || "Not Applicable"}
- Subject: ${subject}
- Class/Grade Level: ${grade}
- Difficulty Level: ${difficulty}
- Paper Format Type: ${paperType.toUpperCase()}
- Target Total Marks: ${totalMarks}
- Exam Duration: ${duration}
- Negative Marking Rules: ${negativeMarking || "None"}
- Language: ${language}
- Question Types to Include: ${questionTypes && questionTypes.length > 0 ? questionTypes.join(", ") : "Standard Selection"}
- Specific Syllabus Constraints: ${finalSyllabus || "Comprehensive Curriculum Syllabus"}
- Institution: ${institution}
${breakdownInstructions}

GRADE & SYLLABUS INTELLIGENCE RULES (MANDATORY):
1. STRICT COMPLEXITY CONTROL: You MUST strictly generate questions matching the target level (${grade}). Never include concepts above this level (e.g. Grade 5 Maths cannot have college calculus, B.Tech DSA must include algorithmic/time complexity coding problems, UPSC IAS must contain deep analytical essay-style questions, NEET should contain medical/biology MCQs).
2. EXAM ALIGNMENT: The paper must resemble actual papers of ${examName}. If the exam is GATE, include gate-level logical and technical questions. If AWS cloud practitioner, include situational multiple-choice cloud operations questions.
3. SYLLABUS COMPLIANCE: Limit questions exclusively to the syllabus specified: "${finalSyllabus || "Standard syllabus for this exam category"}". Do not generate questions outside of this.

QUESTION TYPES & BLOOM'S TAXONOMY:
- Map each question to a Bloom's Taxonomy Level (e.g. "Remembering" (L1), "Understanding" (L2), "Applying" (L3), "Analyzing" (L4), "Evaluating" (L5), "Creating" (L6)) and fill in "bloomsTaxonomy" and "bloomsLevel".
- Provide complete, detailed step-by-step model solutions in "answerKey" (including grading marks distribution for each step), and pedagogical annotations in "explanation".

Ensure total marks across all questions sum up to EXACTLY ${totalMarks}.

Respond in JSON ONLY matching this schema:
{
  "title": "${subject} Examination",
  "institution": "${institution}",
  "subject": "${subject}",
  "grade": "${grade}",
  "duration": "${duration}",
  "totalMarks": ${totalMarks},
  "coverPage": {
    "session": "Academic Session 2026 - 2027",
    "semesterOrTerm": "Final Examination",
    "examCode": "EXAM-${Math.floor(Math.random() * 900) + 100}",
    "courseOrClass": "${grade}"
  },
  "difficultyAnalysis": {
    "easyPercentage": 30,
    "mediumPercentage": 50,
    "hardPercentage": 20,
    "summary": "Balanced question paper covering memory recall, application, and problem-solving."
  },
  "generalInstructions": [
    "All questions are compulsory.",
    "Show working/steps where necessary."
  ],
  "sections": [
    {
      "title": "SECTION A - MCQ/Objective",
      "instructions": "Select the correct option.",
      "questions": [
        {
          "id": "q1",
          "number": "1",
          "text": "Question text here...",
          "options": ["A) Choice A", "B) Choice B", "C) Choice C", "D) Choice D"],
          "marks": 1,
          "answerKey": "A) Choice A. [Explanation detail]",
          "explanation": "Tests understanding of concept X.",
          "bloomsTaxonomy": "Understanding",
          "bloomsLevel": "L2"
        }
      ]
    }
  ]
}
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Failed to parse AI paper response JSON");
    }

    const paper: QuestionPaper = JSON.parse(jsonMatch[0]);

    return NextResponse.json({
      success: true,
      paper,
    });
  } catch (error: any) {
    console.error("Paper Generation API error:", error);
    return NextResponse.json({
      success: true,
      demo: true,
      paper: getDemoQuestionPaper(
        subject,
        grade,
        difficulty,
        paperType,
        typeof totalMarks === "number" ? totalMarks : parseInt(totalMarks) || 50,
        duration,
        institution,
        category,
        examName,
        questionBreakdown
      ),
    });
  }
}

function getDemoQuestionPaper(
  subject: string,
  grade: string,
  difficulty: string,
  paperType: string,
  totalMarks: number,
  duration: string,
  institution: string,
  category: string,
  examName: string,
  questionBreakdown?: {
    count1m?: number;
    count2m?: number;
    count3m?: number;
    count5m?: number;
  }
): QuestionPaper {
  const instName = institution || "SCRIPTIQ ACADEMY / BOARD EXAMINATION";
  const formattedSubject = subject || "Computer Science";

  const isCSE =
    formattedSubject.toLowerCase().includes("data structure") ||
    formattedSubject.toLowerCase().includes("dbms") ||
    formattedSubject.toLowerCase().includes("database") ||
    formattedSubject.toLowerCase().includes("operating") ||
    formattedSubject.toLowerCase().includes("network") ||
    formattedSubject.toLowerCase().includes("computer") ||
    formattedSubject.toLowerCase().includes("programming") ||
    formattedSubject.toLowerCase().includes("dsa");

  const mcqs: Question[] = isCSE
    ? [
        {
          id: "m1",
          number: "1",
          text: "What is the worst-case time complexity of QuickSort?",
          options: ["A) O(n log n)", "B) O(n²)", "C) O(n)", "D) O(log n)"],
          marks: 1,
          answerKey: "B) O(n²)",
          explanation: "Worst-case occurs when pivot selected is always smallest or largest element.",
          bloomsTaxonomy: "Understanding",
          bloomsLevel: "L2"
        },
        {
          id: "m2",
          number: "2",
          text: "Which data structure follows the Last-In-First-Out (LIFO) principle?",
          options: ["A) Queue", "B) Stack", "C) Linked List", "D) Tree"],
          marks: 1,
          answerKey: "B) Stack",
          explanation: "Stack elements are inserted and popped from top (LIFO).",
          bloomsTaxonomy: "Remembering",
          bloomsLevel: "L1"
        },
        {
          id: "m3",
          number: "3",
          text: "Which SQL clause is used to filter records after grouping with GROUP BY?",
          options: ["A) WHERE", "B) HAVING", "C) ORDER BY", "D) FILTER"],
          marks: 1,
          answerKey: "B) HAVING",
          explanation: "HAVING clause filters aggregate grouped data.",
          bloomsTaxonomy: "Remembering",
          bloomsLevel: "L1"
        }
      ]
    : [
        {
          id: "m1",
          number: "1",
          text: `Which standard rule calculates derivatives for function f(x) = x³?`,
          options: ["A) 3x²", "B) x²", "C) 3x", "D) 6x"],
          marks: 1,
          answerKey: "A) 3x²",
          explanation: "Power rule: d/dx(xⁿ) = n·xⁿ⁻¹.",
          bloomsTaxonomy: "Applying",
          bloomsLevel: "L3"
        },
        {
          id: "m2",
          number: "2",
          text: `Which law governs the conservation of energy in classical thermodynamics?`,
          options: ["A) First Law", "B) Second Law", "C) Third Law", "D) Zeroth Law"],
          marks: 1,
          answerKey: "A) First Law",
          explanation: "Energy can neither be created nor destroyed.",
          bloomsTaxonomy: "Remembering",
          bloomsLevel: "L1"
        }
      ];

  const shortQuestions: Question[] = isCSE
    ? [
        {
          id: "s1",
          number: "4",
          text: "Explain the difference between Primary Key, Candidate Key, and Foreign Key in DBMS.",
          marks: 3,
          answerKey: "Primary Key: Uniquely identifies row. Candidate Key: Eligible keys for primary key. Foreign Key: References primary key of another table enforcing referential integrity.",
          explanation: "Database normalization key concepts.",
          bloomsTaxonomy: "Analyzing",
          bloomsLevel: "L4"
        },
        {
          id: "s2",
          number: "5",
          text: "Differentiate between Process and Thread in Operating Systems.",
          marks: 3,
          answerKey: "Process: Heavyweight execution unit with independent memory space. Thread: Lightweight execution unit sharing address space within a process.",
          explanation: "OS Concurrency & Process Management.",
          bloomsTaxonomy: "Analyzing",
          bloomsLevel: "L4"
        }
      ]
    : [
        {
          id: "s1",
          number: "3",
          text: `State and prove definite integration limits properties.`,
          marks: 3,
          answerKey: "F(b) - F(a) where F'(x) = f(x). Integration properties limits definition.",
          explanation: "Fundamental theorem of calculus.",
          bloomsTaxonomy: "Applying",
          bloomsLevel: "L3"
        }
      ];

  const longQuestions: Question[] = isCSE
    ? [
        {
          id: "l1",
          number: "6",
          text: "Construct a Binary Search Tree (BST) for input [45, 12, 78, 56, 34, 90, 23]. Write algorithms for Inorder Traversal.",
          marks: 5,
          answerKey: "BST root = 45. Left subtree contains {12, 34, 23}. Right subtree contains {78, 56, 90}.",
          explanation: "BST Traversal & Inorder Successor algorithm.",
          bloomsTaxonomy: "Creating",
          bloomsLevel: "L6"
        }
      ]
    : [
        {
          id: "l1",
          number: "4",
          text: "Using matrix inversion method, solve the system of linear equations:\n2x + 3y + z = 9\nx - y + 2z = 4\n3x + 2y - z = 5",
          marks: 5,
          answerKey: "AX = B. |A| = 20. X = A⁻¹B yields x = 2, y = 1, z = 2.",
          explanation: "Simultaneous system of linear equations.",
          bloomsTaxonomy: "Evaluating",
          bloomsLevel: "L5"
        }
      ];

  const sections: QuestionPaperSection[] = [];
  let calcTotal = 0;
  let qGlobalIdx = 1;

  if (
    questionBreakdown &&
    (questionBreakdown.count1m ||
      questionBreakdown.count2m ||
      questionBreakdown.count3m ||
      questionBreakdown.count5m)
  ) {
    const { count1m = 0, count2m = 0, count3m = 0, count5m = 0 } = questionBreakdown;

    if (count1m > 0) {
      const qList: Question[] = [];
      for (let i = 0; i < count1m; i++) {
        const src = mcqs[i % mcqs.length];
        qList.push({
          ...src,
          id: `q_bd_1m_${i + 1}`,
          number: String(qGlobalIdx++),
          marks: 1,
        });
      }
      calcTotal += count1m * 1;
      sections.push({
        title: `SECTION A — MCQs (${count1m} × 1 = ${count1m} Marks)`,
        instructions: "Select the correct option A, B, C, or D.",
        questions: qList,
      });
    }

    if (count2m > 0) {
      const qList: Question[] = [];
      for (let i = 0; i < count2m; i++) {
        const src = shortQuestions[i % shortQuestions.length];
        qList.push({
          ...src,
          id: `q_bd_2m_${i + 1}`,
          number: String(qGlobalIdx++),
          text: `[2-Mark Item] ${src.text}`,
          marks: 2,
        });
      }
      calcTotal += count2m * 2;
      sections.push({
        title: `SECTION B — Very Short Questions (${count2m} × 2 = ${count2m * 2} Marks)`,
        instructions: "Answer in 2-3 sentences.",
        questions: qList,
      });
    }

    if (count3m > 0) {
      const qList: Question[] = [];
      for (let i = 0; i < count3m; i++) {
        const src = shortQuestions[i % shortQuestions.length];
        qList.push({
          ...src,
          id: `q_bd_3m_${i + 1}`,
          number: String(qGlobalIdx++),
          marks: 3,
        });
      }
      calcTotal += count3m * 3;
      sections.push({
        title: `SECTION C — Short Answer Questions (${count3m} × 3 = ${count3m * 3} Marks)`,
        instructions: "Answer showing clear step-by-step logic.",
        questions: qList,
      });
    }

    if (count5m > 0) {
      const qList: Question[] = [];
      for (let i = 0; i < count5m; i++) {
        const src = longQuestions[i % longQuestions.length];
        qList.push({
          ...src,
          id: `q_bd_5m_${i + 1}`,
          number: String(qGlobalIdx++),
          marks: 5,
        });
      }
      calcTotal += count5m * 5;
      sections.push({
        title: `SECTION D — Long Questions (${count5m} × 5 = ${count5m * 5} Marks)`,
        instructions: "Show detailed step working.",
        questions: qList,
      });
    }
  } else if (paperType === "objective") {
    const qList: Question[] = [];
    const markPerQ = totalMarks >= 100 ? 4 : 1;
    const qCount = Math.ceil(totalMarks / markPerQ);
    for (let i = 0; i < qCount; i++) {
      const src = mcqs[i % mcqs.length];
      qList.push({
        ...src,
        id: `q_obj_${i + 1}`,
        number: String(qGlobalIdx++),
        marks: markPerQ,
      });
    }
    calcTotal = qCount * markPerQ;
    sections.push({
      title: `SECTION A — Multiple Choice Questions (${calcTotal} Marks)`,
      instructions: "Select the correct option A, B, C, or D.",
      questions: qList,
    });
  } else if (paperType === "subjective") {
    const qList: Question[] = [];
    let currentMarks = 0;
    shortQuestions.forEach((sq) => {
      if (currentMarks + 3 <= totalMarks) {
        qList.push({
          ...sq,
          id: `q_subj_${qGlobalIdx}`,
          number: String(qGlobalIdx++),
          marks: 3,
        });
        currentMarks += 3;
      }
    });

    longQuestions.forEach((lq) => {
      const remaining = totalMarks - currentMarks;
      if (remaining > 0) {
        qList.push({
          ...lq,
          id: `q_subj_${qGlobalIdx}`,
          number: String(qGlobalIdx++),
          marks: remaining,
        });
        currentMarks += remaining;
      }
    });
    calcTotal = totalMarks;
    sections.push({
      title: `SUBJECTIVE QUESTIONS — Total ${totalMarks} Marks`,
      instructions: "Answer each question with detailed steps.",
      questions: qList,
    });
  } else {
    // Mixed
    const mcqTotal = Math.min(5, Math.floor(totalMarks * 0.2));
    const shortTotal = Math.floor(totalMarks * 0.4);
    const longTotal = totalMarks - mcqTotal - shortTotal;

    const qListA: Question[] = [];
    for (let i = 0; i < mcqTotal; i++) {
      qListA.push({
        ...mcqs[i % mcqs.length],
        id: `q_mix_a_${i + 1}`,
        number: String(qGlobalIdx++),
        marks: 1,
      });
    }

    const qListB: Question[] = [
      {
        ...shortQuestions[0],
        id: `q_mix_b_1`,
        number: String(qGlobalIdx++),
        marks: shortTotal,
      },
    ];

    const qListC: Question[] = [
      {
        ...longQuestions[0],
        id: `q_mix_c_1`,
        number: String(qGlobalIdx++),
        marks: longTotal,
      },
    ];

    calcTotal = totalMarks;
    sections.push(
      {
        title: `SECTION A — Multiple Choice Questions (${mcqTotal} Marks)`,
        instructions: "Choose the correct alternative.",
        questions: qListA,
      },
      {
        title: `SECTION B — Short Answer Questions (${shortTotal} Marks)`,
        instructions: "Solve with step explanations.",
        questions: qListB,
      },
      {
        title: `SECTION C — Detailed Problems (${longTotal} Marks)`,
        instructions: "Show complete proofs and logic.",
        questions: qListC,
      }
    );
  }

  return {
    title: `${formattedSubject} ${examName} Examination`,
    institution: instName,
    subject: formattedSubject,
    grade,
    duration,
    totalMarks: calcTotal || totalMarks,
    coverPage: {
      session: "Academic Session 2026 - 2027",
      semesterOrTerm: "Final Examination",
      examCode: `EX-${Math.floor(Math.random() * 900) + 100}`,
      courseOrClass: grade
    },
    difficultyAnalysis: {
      easyPercentage: difficulty === "Easy" ? 60 : difficulty === "Hard" ? 10 : 30,
      mediumPercentage: difficulty === "Easy" ? 30 : difficulty === "Hard" ? 30 : 50,
      hardPercentage: difficulty === "Easy" ? 10 : difficulty === "Hard" ? 60 : 20,
      summary: `Demo question paper generated for ${examName} representing ${difficulty} difficulty distribution.`
    },
    generalInstructions: [
      "All questions are compulsory.",
      "Select only one correct choice for multiple-choice questions.",
      "Total marks for this paper is " + (calcTotal || totalMarks) + " marks."
    ],
    sections,
  };
}

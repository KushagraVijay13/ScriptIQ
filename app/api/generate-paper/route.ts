import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export interface QuestionPaperSection {
  title: string;
  instructions: string;
  questions: {
    id: string;
    number: string;
    text: string;
    options?: string[];
    marks: number;
    answerKey?: string;
    explanation?: string;
  }[];
}

export interface QuestionPaper {
  title: string;
  institution: string;
  subject: string;
  grade: string;
  duration: string;
  totalMarks: number;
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
    subject = "Data Structures & Algorithms (DSA)",
    grade = "Grade 12",
    difficulty = "Medium",
    paperType = "mixed",
    totalMarks = 50,
    duration = "90 Minutes",
    topics = "",
    institution = "SCRIPTIQ ACADEMY / BOARD EXAMINATION",
    questionBreakdown,
  } = body || {};

  try {
    // Check if API key is set
    if (!apiKey) {
      return NextResponse.json({
        success: true,
        demo: true,
        paper: getDemoQuestionPaper(
          subject,
          grade,
          difficulty,
          paperType,
          totalMarks,
          duration,
          institution,
          questionBreakdown
        ),
      });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    let breakdownInstructions = "";
    if (questionBreakdown) {
      const { count1m = 0, count2m = 0, count3m = 0, count5m = 0 } = questionBreakdown;
      breakdownInstructions = `
CRITICAL QUESTION COUNT & MARKS REQUIREMENT:
- Generate EXACTLY ${count1m} MCQs carrying 1 mark each.
- Generate EXACTLY ${count2m} Short questions carrying 2 marks each.
- Generate EXACTLY ${count3m} Short/Medium questions carrying 3-4 marks each.
- Generate EXACTLY ${count5m} Long/Problem questions carrying 5 marks each.
Total paper marks must equal sum of questions.`;
    }

    const formatInstruction =
      paperType === "objective"
        ? "OBJECTIVE ONLY: All questions must be Multiple Choice Questions (MCQs) with options A, B, C, D."
        : paperType === "subjective"
        ? "SUBJECTIVE ONLY: All questions must be Short Answer and Long Answer descriptive/numerical questions with step allocations. DO NOT include any MCQs."
        : "MIXED FORMAT: Include a combination of Section A (MCQs), Section B (Short Answer), and Section C (Long Answer).";

    const prompt = `
You are a senior board examiner creating a high-quality official examination paper for ${subject}, ${grade}.

EXAM CONFIGURATION:
- Subject: ${subject}
- Grade/Class: ${grade}
- Paper Format: ${paperType.toUpperCase()} (${formatInstruction})
- Difficulty Level: ${difficulty}
- Target Total Marks: ${totalMarks}
- Exam Duration: ${duration}
- Specific Topics/Focus: ${topics || "Comprehensive curriculum syllabus"}
- Institution Header: ${institution}
${breakdownInstructions}

Ensure total marks across all questions sum up to EXACTLY ${totalMarks}.

Respond in JSON ONLY matching this schema:
{
  "title": "${subject} Final Examination",
  "institution": "${institution}",
  "subject": "${subject}",
  "grade": "${grade}",
  "duration": "${duration}",
  "totalMarks": ${totalMarks},
  "generalInstructions": [
    "All questions are compulsory.",
    "Section A contains MCQs carrying 1 mark each.",
    "Section B contains Short Answer questions carrying 3-4 marks each.",
    "Section C contains Long Answer questions carrying 5-6 marks each.",
    "Use of calculators is strictly prohibited unless specified."
  ],
  "sections": [
    {
      "title": "SECTION A — Multiple Choice Questions",
      "instructions": "Select the correct option for each question.",
      "questions": [
        {
          "id": "q1",
          "number": "Q1",
          "text": "<Question text>",
          "options": ["A) <Option A>", "B) <Option B>", "C) <Option C>", "D) <Option D>"],
          "marks": 1,
          "answerKey": "<Correct Option & Brief step>",
          "explanation": "<Short explanation>"
        }
      ]
    },
    {
      "title": "SECTION B — Short Answer Questions",
      "instructions": "Answer each question concisely showing step-by-step working.",
      "questions": [
        {
          "id": "q_b1",
          "number": "Q...",
          "text": "<Question text>",
          "marks": 3,
          "answerKey": "<Step-by-step marking key>",
          "explanation": "<Explanation>"
        }
      ]
    },
    {
      "title": "SECTION C — Long Answer Questions",
      "instructions": "Solve with detailed steps and diagrams where required.",
      "questions": [
        {
          "id": "q_c1",
          "number": "Q...",
          "text": "<Detailed Problem text>",
          "marks": 5,
          "answerKey": "<Full solution>",
          "explanation": "<Explanation>"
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
  questionBreakdown?: {
    count1m?: number;
    count2m?: number;
    count3m?: number;
    count5m?: number;
  }
): QuestionPaper {
  const instName = institution || "SCRIPTIQ ACADEMY / BOARD EXAMINATION";
  const formattedSubject = subject || "Computer Science";

  // Generate subject-specific questions pool
  const isCSE =
    formattedSubject.includes("Data Structures") ||
    formattedSubject.includes("DBMS") ||
    formattedSubject.includes("Operating") ||
    formattedSubject.includes("Networks") ||
    formattedSubject.includes("Computer");

  const mcqs = isCSE
    ? [
        {
          text: "What is the worst-case time complexity of QuickSort?",
          options: ["A) O(n log n)", "B) O(n²)", "C) O(n)", "D) O(log n)"],
          answerKey: "B) O(n²)",
          explanation: "Worst-case occurs when pivot selected is always smallest or largest element.",
        },
        {
          text: "Which data structure follows the Last-In-First-Out (LIFO) principle?",
          options: ["A) Queue", "B) Stack", "C) Linked List", "D) Tree"],
          answerKey: "B) Stack",
          explanation: "Stack elements are inserted and popped from top (LIFO).",
        },
        {
          text: "Which SQL clause is used to filter records after grouping with GROUP BY?",
          options: ["A) WHERE", "B) HAVING", "C) ORDER BY", "D) FILTER"],
          answerKey: "B) HAVING",
          explanation: "HAVING clause filters aggregate grouped data.",
        },
        {
          text: "Which CPU scheduling algorithm gives minimum average waiting time for a set of processes?",
          options: ["A) FCFS", "B) SJF (Preemptive)", "C) Round Robin", "D) Priority Scheduling"],
          answerKey: "B) SJF (Preemptive)",
          explanation: "Shortest Remaining Time First (SRTF/SJF) is provably optimal for minimizing average waiting time.",
        },
        {
          text: "What layer of OSI model performs end-to-end reliability and flow control?",
          options: ["A) Network Layer", "B) Transport Layer", "C) Data Link Layer", "D) Session Layer"],
          answerKey: "B) Transport Layer",
          explanation: "TCP operates at Transport layer handling end-to-end reliability.",
        },
      ]
    : [
        {
          text: `Evaluate standard property derivative for ${formattedSubject} base function f(x) = x³.`,
          options: ["A) 3x²", "B) x²", "C) 3x", "D) 6x"],
          answerKey: "A) 3x²",
          explanation: "Power rule: d/dx(xⁿ) = n·xⁿ⁻¹.",
        },
        {
          text: `Which fundamental principle governs conservation of energy in ${formattedSubject}?`,
          options: ["A) 1st Law of Thermodynamics", "B) Ohm's Law", "C) Kepler's Law", "D) Newton's 3rd Law"],
          answerKey: "A) 1st Law of Thermodynamics",
          explanation: "Energy can neither be created nor destroyed.",
        },
        {
          text: "What is the result of log₁₀(100)?",
          options: ["A) 1", "B) 2", "C) 10", "D) 100"],
          answerKey: "B) 2",
          explanation: "10² = 100, hence log₁₀(100) = 2.",
        },
        {
          text: "Probability of rolling a sum of 7 with two fair 6-sided dice is:",
          options: ["A) 1/6", "B) 1/12", "C) 1/36", "D) 5/36"],
          answerKey: "A) 1/6",
          explanation: "Combinations (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) = 6/36 = 1/6.",
        },
        {
          text: "Identify the matrix transformation matrix corresponding to a 90° counter-clockwise rotation.",
          options: ["A) [[0,-1],[1,0]]", "B) [[1,0],[0,1]]", "C) [[0,1],[1,0]]", "D) [[-1,0],[0,-1]]"],
          answerKey: "A) [[0,-1],[1,0]]",
          explanation: "Standard rotation matrix R(90°).",
        },
      ];

  const shortQuestions = isCSE
    ? [
        {
          text: "Explain the difference between Primary Key, Candidate Key, and Foreign Key in DBMS.",
          marks: Math.max(3, Math.floor(totalMarks * 0.2)),
          answerKey: "Primary Key: Uniquely identifies row. Candidate Key: Eligible keys for primary key. Foreign Key: References primary key of another table enforcing referential integrity.",
          explanation: "Database normalization key concepts.",
        },
        {
          text: "Differentiate between Process and Thread in Operating Systems. Explain PCB structure.",
          marks: Math.max(4, Math.floor(totalMarks * 0.25)),
          answerKey: "Process: Heavyweight execution unit with independent memory space. Thread: Lightweight execution unit sharing address space within a process.",
          explanation: "OS Concurrency & Process Management.",
        },
      ]
    : [
        {
          text: `State and prove fundamental theorem of ${formattedSubject} for definite integrals.`,
          marks: Math.max(4, Math.floor(totalMarks * 0.25)),
          answerKey: "F(b) - F(a) where F'(x) = f(x). Show anti-derivative summation limit proof.",
          explanation: "Fundamental theorem of calculus.",
        },
        {
          text: "Solve the differential equation dy/dx + 2y = e^x with initial condition y(0) = 1.",
          marks: Math.max(4, Math.floor(totalMarks * 0.25)),
          answerKey: "I.F. = e^(2x). y e^(2x) = ∫ e^(3x) dx = (1/3)e^(3x) + C. y(0) = 1 ⇒ C = 2/3. Solution y = (1/3)e^x + (2/3)e^(-2x).",
          explanation: "First order linear ODE.",
        },
      ];

  const longQuestions = isCSE
    ? [
        {
          text: "Construct a Binary Search Tree (BST) for input [45, 12, 78, 56, 34, 90, 23]. Write algorithms for Inorder Traversal and Deletion of a node with two children.",
          marks: Math.max(5, Math.floor(totalMarks * 0.35)),
          answerKey: "BST root = 45. Left subtree contains {12, 34, 23}. Right subtree contains {78, 56, 90}. Deletion replaces node with inorder successor (minimum of right subtree).",
          explanation: "BST Traversal & Inorder Successor algorithm.",
        },
      ]
    : [
        {
          text: "Using matrix inversion method, solve the system of linear equations:\n2x + 3y + z = 9\nx - y + 2z = 4\n3x + 2y - z = 5",
          marks: Math.max(5, Math.floor(totalMarks * 0.35)),
          answerKey: "AX = B. |A| = 2(1-4) - 3(-1-6) + 1(2+3) = -6 + 21 + 5 = 20 ≠ 0. X = A⁻¹B yields x = 2, y = 1, z = 2.",
          explanation: "Simultaneous system of linear equations.",
        },
      ];

  const sections: QuestionPaperSection[] = [];

  if (
    questionBreakdown &&
    (questionBreakdown.count1m ||
      questionBreakdown.count2m ||
      questionBreakdown.count3m ||
      questionBreakdown.count5m)
  ) {
    const { count1m = 0, count2m = 0, count3m = 0, count5m = 0 } = questionBreakdown;
    let qGlobalIdx = 1;
    let calcTotal = 0;

    if (count1m > 0) {
      const qList = [];
      for (let i = 0; i < count1m; i++) {
        const src = mcqs[i % mcqs.length];
        qList.push({
          id: `q_bd_1m_${i + 1}`,
          number: `Q${qGlobalIdx++}`,
          text: src.text,
          options: src.options,
          marks: 1,
          answerKey: src.answerKey,
          explanation: src.explanation,
        });
      }
      calcTotal += count1m * 1;
      sections.push({
        title: `SECTION A — Multiple Choice Questions (${count1m} × 1 = ${count1m * 1} Marks)`,
        instructions: "Select the correct option A, B, C, or D for each question.",
        questions: qList,
      });
    }

    if (count2m > 0) {
      const qList = [];
      for (let i = 0; i < count2m; i++) {
        const src = shortQuestions[i % shortQuestions.length];
        qList.push({
          id: `q_bd_2m_${i + 1}`,
          number: `Q${qGlobalIdx++}`,
          text: `[2-Mark Question] ${src.text}`,
          marks: 2,
          answerKey: src.answerKey,
          explanation: src.explanation,
        });
      }
      calcTotal += count2m * 2;
      sections.push({
        title: `SECTION B — Very Short Answer Questions (${count2m} × 2 = ${count2m * 2} Marks)`,
        instructions: "Answer concisely in 2-3 sentences.",
        questions: qList,
      });
    }

    if (count3m > 0) {
      const qList = [];
      for (let i = 0; i < count3m; i++) {
        const src = shortQuestions[i % shortQuestions.length];
        qList.push({
          id: `q_bd_3m_${i + 1}`,
          number: `Q${qGlobalIdx++}`,
          text: `[3-Mark Question] ${src.text}`,
          marks: 3,
          answerKey: src.answerKey,
          explanation: src.explanation,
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
      const qList = [];
      for (let i = 0; i < count5m; i++) {
        const src = longQuestions[i % longQuestions.length];
        qList.push({
          id: `q_bd_5m_${i + 1}`,
          number: `Q${qGlobalIdx++}`,
          text: `[5-Mark Question] ${src.text}`,
          marks: 5,
          answerKey: src.answerKey,
          explanation: src.explanation,
        });
      }
      calcTotal += count5m * 5;
      sections.push({
        title: `SECTION D — Long Problem / Essay Questions (${count5m} × 5 = ${count5m * 5} Marks)`,
        instructions: "Show complete proofs, algorithms, or detailed step working.",
        questions: qList,
      });
    }

    if (sections.length > 0) {
      return {
        title: `${formattedSubject} Custom Breakdown Examination`,
        institution: instName,
        subject: formattedSubject,
        grade: grade || "Grade 12",
        duration: duration || "90 Minutes",
        totalMarks: calcTotal || totalMarks,
        generalInstructions: [
          "All questions are compulsory.",
          "Check section instructions for mark allocations.",
          `Paper consists of ${qGlobalIdx - 1} total questions summing to ${calcTotal || totalMarks} marks.`,
        ],
        sections,
      };
    }
  }

  if (paperType === "objective") {
    // 100% Objective MCQs
    const mcqMarksEach = 1;
    const numMcqs = totalMarks;
    const qList = [];
    for (let i = 0; i < numMcqs; i++) {
      const src = mcqs[i % mcqs.length];
      qList.push({
        id: `q_obj_${i + 1}`,
        number: `Q${i + 1}`,
        text: `[${formattedSubject}] ${src.text}`,
        options: src.options,
        marks: mcqMarksEach,
        answerKey: src.answerKey,
        explanation: src.explanation,
      });
    }

    sections.push({
      title: `SECTION A — Objective Type MCQs (${numMcqs} × 1 = ${totalMarks} Marks)`,
      instructions: "Select the correct option A, B, C, or D for each of the following questions.",
      questions: qList,
    });
  } else if (paperType === "subjective") {
    // 100% Subjective Questions
    const qList: any[] = [];
    let currentMarks = 0;
    let qIndex = 1;

    // Short answers
    shortQuestions.forEach((sq) => {
      if (currentMarks + sq.marks <= totalMarks) {
        qList.push({
          id: `q_sub_${qIndex}`,
          number: `Q${qIndex}`,
          text: sq.text,
          marks: sq.marks,
          answerKey: sq.answerKey,
          explanation: sq.explanation,
        });
        currentMarks += sq.marks;
        qIndex++;
      }
    });

    // Long answers for remaining marks
    longQuestions.forEach((lq) => {
      const remaining = totalMarks - currentMarks;
      if (remaining > 0) {
        qList.push({
          id: `q_sub_${qIndex}`,
          number: `Q${qIndex}`,
          text: lq.text,
          marks: remaining,
          answerKey: lq.answerKey,
          explanation: lq.explanation,
        });
        currentMarks += remaining;
        qIndex++;
      }
    });

    sections.push({
      title: `SUBJECTIVE EXAMINATION PAPER — Total ${totalMarks} Marks`,
      instructions: "Answer each question in detail showing step-by-step working.",
      questions: qList,
    });
  } else {
    // Mixed format (MCQ + Short + Long)
    const mcqTotal = Math.min(5, Math.floor(totalMarks * 0.2));
    const shortTotal = Math.floor(totalMarks * 0.4);
    const longTotal = totalMarks - mcqTotal - shortTotal;

    // Section A
    const sectionAQuestions = [];
    for (let i = 0; i < mcqTotal; i++) {
      const src = mcqs[i % mcqs.length];
      sectionAQuestions.push({
        id: `q_mix_a_${i + 1}`,
        number: `Q${i + 1}`,
        text: src.text,
        options: src.options,
        marks: 1,
        answerKey: src.answerKey,
        explanation: src.explanation,
      });
    }

    // Section B
    const sectionBQuestions = [
      {
        id: "q_mix_b_1",
        number: `Q${mcqTotal + 1}`,
        text: shortQuestions[0].text,
        marks: shortTotal,
        answerKey: shortQuestions[0].answerKey,
        explanation: shortQuestions[0].explanation,
      },
    ];

    // Section C
    const sectionCQuestions = [
      {
        id: "q_mix_c_1",
        number: `Q${mcqTotal + 2}`,
        text: longQuestions[0].text,
        marks: longTotal,
        answerKey: longQuestions[0].answerKey,
        explanation: longQuestions[0].explanation,
      },
    ];

    sections.push(
      {
        title: `SECTION A — Multiple Choice Questions (${mcqTotal} Marks)`,
        instructions: "Choose the correct alternative for each question.",
        questions: sectionAQuestions,
      },
      {
        title: `SECTION B — Short Answer Questions (${shortTotal} Marks)`,
        instructions: "Solve with step-by-step explanation.",
        questions: sectionBQuestions,
      },
      {
        title: `SECTION C — Detailed Problem Solving (${longTotal} Marks)`,
        instructions: "Show complete derivations and logical working.",
        questions: sectionCQuestions,
      }
    );
  }

  return {
    title: `${formattedSubject} ${paperType.toUpperCase()} Examination`,
    institution: instName,
    subject: formattedSubject,
    grade: grade || "Grade 12",
    duration: duration || "90 Minutes",
    totalMarks,
    generalInstructions: [
      "All questions are compulsory.",
      paperType === "objective"
        ? "Select the correct option (A, B, C, D) for each question."
        : paperType === "subjective"
        ? "Write step-by-step detailed explanations for each question."
        : "Section A contains MCQs, Section B contains Short Answers, and Section C contains Long Answers.",
      "Check that your paper totals EXACTLY " + totalMarks + " marks.",
    ],
    sections,
  };
}

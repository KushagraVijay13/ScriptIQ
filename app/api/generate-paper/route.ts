import { NextResponse } from "next/server";
import { getGeminiApiKey, generateContentWithFallback, FAST_JSON_GENERATION_CONFIG, FAST_FALLBACK_MODELS, parseGeminiJson } from "@/lib/gemini";
import mammoth from "mammoth";
import fs from "fs";
import os from "os";
import path from "path";

export const maxDuration = 60;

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
    inlineFile = null,
    institution = "SCRIPTIQ ACADEMY / BOARD EXAMINATION",
    questionBreakdown,
  } = body || {};

  const parsedTotalMarks =
    typeof totalMarks === "number" ? totalMarks : parseInt(String(totalMarks), 10) || 50;

  try {
    // 1. Resolve syllabus file if uploadId is supplied
    let finalSyllabus = syllabusText || "";
    let attachedSyllabusFile: { data: string; mimeType: string } | null = null;

    if (uploadId || inlineFile?.data) {
      try {
        const uploadDir = path.join(os.tmpdir(), "scriptiq-uploads");
        const candidates: Array<{ ext: string; mime: string }> = [
          { ext: "txt", mime: "text/plain" },
          { ext: "docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
          { ext: "pdf", mime: "application/pdf" },
          { ext: "png", mime: "image/png" },
          { ext: "jpg", mime: "image/jpeg" },
          { ext: "jpeg", mime: "image/jpeg" },
          { ext: "webp", mime: "image/webp" },
        ];

        let resolved = false;
        if (uploadId) {
          for (const item of candidates) {
            const filePath = path.join(uploadDir, `${uploadId}.${item.ext}`);
            if (!fs.existsSync(filePath)) continue;

            if (item.ext === "txt") {
              finalSyllabus = fs.readFileSync(filePath, "utf8");
            } else if (item.ext === "docx") {
              const buf = fs.readFileSync(filePath);
              const extracted = await mammoth.extractRawText({ buffer: buf });
              finalSyllabus = extracted.value;
            } else {
              const buf = fs.readFileSync(filePath);
              attachedSyllabusFile = { data: buf.toString("base64"), mimeType: item.mime };
            }
            resolved = true;
            break;
          }
        }

        if (!resolved && inlineFile?.data) {
          const buf = Buffer.from(inlineFile.data, "base64");
          if (inlineFile.mimeType === "text/plain" || inlineFile.ext === "txt") {
            finalSyllabus = buf.toString("utf8");
          } else if (
            inlineFile.mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
            inlineFile.ext === "docx"
          ) {
            const extracted = await mammoth.extractRawText({ buffer: buf });
            finalSyllabus = extracted.value;
          } else {
            attachedSyllabusFile = { data: inlineFile.data, mimeType: inlineFile.mimeType || "application/pdf" };
          }
        }
      } catch (err) {
        console.error("Failed to read uploaded syllabus file in API route:", err);
      }
    }

    // 2. Fallback check if API key is missing
    const apiKey = await getGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({
        success: true,
        demo: true,
        paper: getDemoQuestionPaper(
          subject,
          grade,
          difficulty,
          paperType,
          parsedTotalMarks,
          duration,
          institution,
          category,
          examName,
          questionBreakdown
        ),
      });
    }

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
- Paper Format Type: ${paperType.toUpperCase()} (${formatInstruction})
- Target Total Marks: ${parsedTotalMarks}
- Exam Duration: ${duration}
- Negative Marking Rules: ${negativeMarking || "None"}
- Language: ${language}
- Question Types to Include: ${questionTypes && questionTypes.length > 0 ? questionTypes.join(", ") : "Standard Selection"}
- Specific Syllabus Constraints: ${finalSyllabus || (attachedSyllabusFile ? "See attached syllabus document" : "Comprehensive Curriculum Syllabus")}
- Institution: ${institution}
${breakdownInstructions}

GRADE & SYLLABUS INTELLIGENCE RULES (MANDATORY):
1. STRICT COMPLEXITY CONTROL: You MUST strictly generate questions matching the target level (${grade}). Never include concepts above this level (e.g. Grade 5 Maths cannot have college calculus, B.Tech DSA must include algorithmic/time complexity coding problems, UPSC IAS must contain deep analytical essay-style questions, NEET should contain medical/biology MCQs).
2. EXAM ALIGNMENT: The paper must resemble actual papers of ${examName}. If the exam is GATE, include gate-level logical and technical questions. If AWS cloud practitioner, include situational multiple-choice cloud operations questions.
3. SYLLABUS COMPLIANCE: Limit questions exclusively to the syllabus specified: "${finalSyllabus || (attachedSyllabusFile ? "the attached syllabus document" : "Standard syllabus for this exam category")}". Do not generate questions outside of this.

QUESTION TYPES & BLOOM'S TAXONOMY:
- Map each question to a Bloom's Taxonomy Level (e.g. "Remembering" (L1), "Understanding" (L2), "Applying" (L3), "Analyzing" (L4), "Evaluating" (L5), "Creating" (L6)) and fill in "bloomsTaxonomy" and "bloomsLevel".
- Keep "answerKey" concise (final answer + key steps in 1 short line) and "explanation" to 1 short phrase.
- IMPORTANT JSON RULE: Never emit raw LaTeX backslash commands (never write \sigma, \pi, \frac, \times, \rightarrow, \_). Use Unicode math symbols instead (σ, π, ÷, ×, →, ≤, ≥, ≠, √, ², ³).
- CRITICAL ARITHMETIC CHECK: Before returning JSON, sum the "marks" of every question across all sections and verify the sum equals EXACTLY ${parsedTotalMarks}. Any section instruction stating "Each question carries X marks" MUST match the actual question marks in that section.
${!questionBreakdown ? "- Unless a custom breakdown is specified, structure the paper into 8–14 balanced questions whose marks sum to EXACTLY " + parsedTotalMarks + " (prefer higher-mark analytical questions rather than 30+ tiny questions)." : ""}

Ensure total marks across all questions sum up to EXACTLY ${parsedTotalMarks}.

Respond in JSON ONLY matching this schema:
{
  "title": "${subject} Examination",
  "institution": "${institution}",
  "subject": "${subject}",
  "grade": "${grade}",
  "duration": "${duration}",
  "totalMarks": ${parsedTotalMarks},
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

    const fastOptions = { models: FAST_FALLBACK_MODELS, timeoutMs: 18000 };
    const text = attachedSyllabusFile
      ? await generateContentWithFallback([{ inlineData: attachedSyllabusFile }, prompt], undefined, FAST_JSON_GENERATION_CONFIG, fastOptions)
      : await generateContentWithFallback(prompt, undefined, FAST_JSON_GENERATION_CONFIG, fastOptions);

    const paper = reconcileGeneratedPaper(
      parseGeminiJson<QuestionPaper>(text),
      parsedTotalMarks,
      { subject, grade, duration, institution }
    );

    return NextResponse.json({
      success: true,
      paper,
    });
  } catch (error: any) {
    console.error("Paper Generation API error:", error);
    return NextResponse.json({
      success: true,
      demo: true,
      paper: reconcileGeneratedPaper(
        getDemoQuestionPaper(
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
        parsedTotalMarks,
        { subject, grade, duration, institution }
      ),
    });
  }
}

const BLOOMS_LEVEL_MAP: Array<[RegExp, string, string]> = [
  [/remember/i, "Remembering", "L1"],
  [/understand/i, "Understanding", "L2"],
  [/apply/i, "Applying", "L3"],
  [/analy/i, "Analyzing", "L4"],
  [/evaluat/i, "Evaluating", "L5"],
  [/creat/i, "Creating", "L6"],
];

function reconcileGeneratedPaper(
  paper: QuestionPaper,
  targetTotalMarks: number,
  defaults: { subject: string; grade: string; duration: string; institution: string }
): QuestionPaper {
  const sections: QuestionPaperSection[] = (Array.isArray(paper.sections) ? paper.sections : [])
    .map((sec) => ({
      title: sec.title || "SECTION",
      instructions: sec.instructions || "Answer all questions.",
      questions: (Array.isArray(sec.questions) ? sec.questions : [])
        .filter((q) => q && typeof q.text === "string" && q.text.trim().length > 0)
        .map((q) => {
          let bloomsTaxonomy = q.bloomsTaxonomy;
          let bloomsLevel = q.bloomsLevel;
          if (bloomsTaxonomy) {
            const match = BLOOMS_LEVEL_MAP.find(([re]) => re.test(bloomsTaxonomy!));
            if (match) {
              bloomsTaxonomy = match[1];
              bloomsLevel = match[2];
            }
          }
          return {
            ...q,
            marks: Math.max(1, Math.round(Number(q.marks) || 1)),
            bloomsTaxonomy,
            bloomsLevel,
          };
        }),
    }))
    .filter((sec) => sec.questions.length > 0);

  // Reconcile total marks to equal targetTotalMarks exactly
  const allQuestions = sections.flatMap((sec) => sec.questions);
  if (allQuestions.length > 0) {
    let currentSum = allQuestions.reduce((sum, q) => sum + q.marks, 0);
    let diff = targetTotalMarks - currentSum;

    // Prefer non-MCQ questions first so 1-mark MCQs stay crisp
    const nonMcq = allQuestions.filter((q) => !q.options || q.options.length === 0).reverse();
    const adjustPool = nonMcq.length > 0 ? nonMcq : [...allQuestions].reverse();

    // Spread +1/-1 evenly across pool (up to reasonable per-question bounds)
    let guard = 0;
    while (diff !== 0 && guard < 500) {
      let changed = false;
      for (const q of adjustPool) {
        if (diff === 0) break;
        if (diff > 0) {
          q.marks += 1;
          diff -= 1;
          changed = true;
        } else if (diff < 0 && q.marks > 1) {
          q.marks -= 1;
          diff += 1;
          changed = true;
        }
      }
      if (!changed) break;
      guard++;
    }

    // If still negative (e.g., too many 1-mark MCQs), trim excess trailing questions
    if (diff < 0) {
      for (let s = sections.length - 1; s >= 0 && diff < 0; s--) {
        while (sections[s].questions.length > 1 && diff < 0) {
          const removed = sections[s].questions.pop()!;
          diff += removed.marks;
        }
      }
    }

    // Re-number sequentially across all sections
    let qNum = 1;
    for (const sec of sections) {
      for (const q of sec.questions) {
        q.number = String(qNum++);
        if (!q.id) q.id = `q${q.number}`;
      }

      // Keep section instructions & parenthesized mark totals consistent with actual marks
      const secTotal = sec.questions.reduce((s, q) => s + q.marks, 0);
      const firstMark = sec.questions[0].marks;
      const isUniform = sec.questions.every((q) => q.marks === firstMark);

      if (/\(\d+\s*Marks?\)/i.test(sec.title)) {
        sec.title = sec.title.replace(/\(\d+\s*Marks?\)/i, `(${secTotal} Marks)`);
      } else if (/TOTAL\s+\d+\s+MARKS?/i.test(sec.title)) {
        sec.title = sec.title.replace(/TOTAL\s+\d+\s+MARKS?/i, `TOTAL ${secTotal} MARKS`);
      }

      if (/each question carries\s+\d+\s+marks?/i.test(sec.instructions)) {
        sec.instructions = isUniform
          ? sec.instructions.replace(
              /each question carries\s+\d+\s+marks?/i,
              `Each question carries ${firstMark} ${firstMark === 1 ? "mark" : "marks"}`
            )
          : sec.instructions.replace(
              /each question carries\s+\d+\s+marks?\.?/i,
              "Marks for each question are indicated on the right."
            );
      }
    }
  }

  // Normalize difficultyAnalysis percentages to sum to 100
  let difficultyAnalysis = paper.difficultyAnalysis;
  if (difficultyAnalysis) {
    let easy = Math.max(0, Math.round(Number(difficultyAnalysis.easyPercentage) || 0));
    let medium = Math.max(0, Math.round(Number(difficultyAnalysis.mediumPercentage) || 0));
    let hard = Math.max(0, Math.round(Number(difficultyAnalysis.hardPercentage) || 0));
    const pctSum = easy + medium + hard;
    if (pctSum === 0) {
      easy = 30;
      medium = 50;
      hard = 20;
    } else if (pctSum !== 100) {
      easy = Math.round((easy / pctSum) * 100);
      medium = Math.round((medium / pctSum) * 100);
      hard = Math.max(0, 100 - easy - medium);
    }
    difficultyAnalysis = {
      ...difficultyAnalysis,
      easyPercentage: easy,
      mediumPercentage: medium,
      hardPercentage: hard,
    };
  }

  const finalMarksSum = sections.reduce(
    (sum, sec) => sum + sec.questions.reduce((qSum, q) => qSum + q.marks, 0),
    0
  );

  return {
    ...paper,
    title: paper.title || `${defaults.subject} Examination`,
    institution: paper.institution || defaults.institution,
    subject: paper.subject || defaults.subject,
    grade: paper.grade || defaults.grade,
    duration: paper.duration || defaults.duration,
    totalMarks: finalMarksSum || targetTotalMarks,
    difficultyAnalysis,
    generalInstructions: Array.isArray(paper.generalInstructions)
      ? paper.generalInstructions.map((inst) =>
          /total marks.*?\d+/i.test(inst)
            ? inst.replace(/\d+/, String(finalMarksSum || targetTotalMarks))
            : inst
        )
      : ["All questions are compulsory."],
    sections,
  };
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
          text: "Explain the difference between Primary Key, Candidate Key, and Foreign Key in DBMS with a schema example.",
          marks: 3,
          answerKey: "Primary Key uniquely identifies a tuple; Candidate Keys are minimal superkeys; Foreign Key enforces referential integrity across tables.",
          explanation: "Relational database key constraints.",
          bloomsTaxonomy: "Analyzing",
          bloomsLevel: "L4"
        },
        {
          id: "s2",
          number: "5",
          text: "Compare 2NF, 3NF, and BCNF. Identify when a relation in 3NF violates BCNF.",
          marks: 3,
          answerKey: "BCNF requires every determinant to be a candidate key; 3NF allows non-trivial prime-attribute dependencies.",
          explanation: "Schema decomposition & normalization.",
          bloomsTaxonomy: "Analyzing",
          bloomsLevel: "L4"
        },
        {
          id: "s3",
          number: "6",
          text: "Explain ACID properties of database transactions and how write-ahead logging preserves durability.",
          marks: 4,
          answerKey: "Atomicity, Consistency, Isolation, Durability; WAL flushes log records before dirty pages hit disk.",
          explanation: "Transaction recovery fundamentals.",
          bloomsTaxonomy: "Understanding",
          bloomsLevel: "L2"
        },
        {
          id: "s4",
          number: "7",
          text: "Differentiate between B-Tree and B+ Tree indexing in DBMS query execution.",
          marks: 4,
          answerKey: "B+ Trees store data pointers only in leaf nodes linked sequentially for fast range scans.",
          explanation: "Database storage & indexing.",
          bloomsTaxonomy: "Analyzing",
          bloomsLevel: "L4"
        }
      ]
    : [
        {
          id: "s1",
          number: "3",
          text: "State and prove definite integration limits properties.",
          marks: 3,
          answerKey: "F(b) - F(a) where F'(x) = f(x). Integration properties limits definition.",
          explanation: "Fundamental theorem of calculus.",
          bloomsTaxonomy: "Applying",
          bloomsLevel: "L3"
        },
        {
          id: "s2",
          number: "4",
          text: "Explain the geometric interpretation of the mean value theorem with a sketch.",
          marks: 3,
          answerKey: "There exists c in (a,b) where f'(c) equals the secant slope (f(b)-f(a))/(b-a).",
          explanation: "Differential calculus theorems.",
          bloomsTaxonomy: "Understanding",
          bloomsLevel: "L2"
        }
      ];

  const longQuestions: Question[] = isCSE
    ? [
        {
          id: "l1",
          number: "8",
          text: "Given relation R(A, B, C, D, E) with F = {A → BC, CD → E, B → D, E → A}, compute candidate keys and decompose into BCNF.",
          marks: 5,
          answerKey: "Candidate keys: A, E, BC, CD. Check each FD determinant against superkeys and decompose losslessly.",
          explanation: "Functional dependency closure & BCNF.",
          bloomsTaxonomy: "Applying",
          bloomsLevel: "L3"
        },
        {
          id: "l2",
          number: "9",
          text: "Explain conflict serializability and test the schedule S: r1(X); w1(X); r2(X); w2(Y); r1(Y); w1(Y) using a precedence graph.",
          marks: 5,
          answerKey: "Build directed edges on conflicting operations; cycle T1→T2→T1 proves schedule is not conflict-serializable.",
          explanation: "Concurrency control & serializability.",
          bloomsTaxonomy: "Evaluating",
          bloomsLevel: "L5"
        },
        {
          id: "l3",
          number: "10",
          text: "Design an ER diagram for a University Course Registration System showing cardinality ratios, participation constraints, and weak entities, then map it to relational tables.",
          marks: 5,
          answerKey: "Entities: Student, Course, Section (weak), Instructor; map N:M Enrollment with composite PK.",
          explanation: "ER modeling & relational translation.",
          bloomsTaxonomy: "Creating",
          bloomsLevel: "L6"
        },
        {
          id: "l4",
          number: "11",
          text: "Explain Two-Phase Locking (Strict 2PL) vs Timestamp Ordering protocols and analyze deadlock prevention with Wait-Die and Wound-Wait.",
          marks: 5,
          answerKey: "Strict 2PL holds exclusive locks until commit; Wait-Die (non-preemptive) vs Wound-Wait (preemptive).",
          explanation: "Lock-based concurrency & deadlock handling.",
          bloomsTaxonomy: "Analyzing",
          bloomsLevel: "L4"
        }
      ]
    : [
        {
          id: "l1",
          number: "5",
          text: "Using matrix inversion method, solve the system of linear equations:\n2x + 3y + z = 9\nx - y + 2z = 4\n3x + 2y - z = 5",
          marks: 5,
          answerKey: "AX = B. |A| = 20. X = A⁻¹B yields x = 2, y = 1, z = 2.",
          explanation: "Simultaneous system of linear equations.",
          bloomsTaxonomy: "Evaluating",
          bloomsLevel: "L5"
        },
        {
          id: "l2",
          number: "6",
          text: "Evaluate the definite integral ∫₀^π (x sin x) / (1 + cos² x) dx step by step.",
          marks: 5,
          answerKey: "Apply King's property f(a+b-x) to obtain 2I = π ∫ sin(x)/(1+cos²x) dx, yielding π²/4.",
          explanation: "Definite integral symmetry substitution.",
          bloomsTaxonomy: "Applying",
          bloomsLevel: "L3"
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
    const shortTarget = Math.max(0, Math.round(totalMarks * 0.4));
    const longTarget = Math.max(0, totalMarks - shortTarget);
    const shortQList: Question[] = [];
    const longQList: Question[] = [];

    let remShort = shortTarget;
    let sIdx = 0;
    while (remShort > 0) {
      const m = remShort >= 5 ? 3 : remShort;
      const src = shortQuestions[sIdx % shortQuestions.length];
      shortQList.push({
        ...src,
        id: `q_subj_s_${sIdx + 1}`,
        number: String(qGlobalIdx++),
        marks: m,
      });
      remShort -= m;
      sIdx++;
    }

    let remLong = longTarget;
    let lIdx = 0;
    while (remLong > 0) {
      const m = remLong > 10 ? 6 : remLong >= 8 ? 5 : remLong;
      const src = longQuestions[lIdx % longQuestions.length];
      longQList.push({
        ...src,
        id: `q_subj_l_${lIdx + 1}`,
        number: String(qGlobalIdx++),
        marks: m,
      });
      remLong -= m;
      lIdx++;
    }

    calcTotal = totalMarks;
    if (shortQList.length > 0) {
      sections.push({
        title: `SECTION A — Short Answer Questions (${shortTarget} Marks)`,
        instructions: "Answer concisely with clear definitions and steps.",
        questions: shortQList,
      });
    }
    if (longQList.length > 0) {
      sections.push({
        title: `SECTION B — Analytical & Long Questions (${longTarget} Marks)`,
        instructions: "Answer in detail showing complete working.",
        questions: longQList,
      });
    }
  } else {
    // Mixed
    const mcqTotal = Math.min(5, Math.floor(totalMarks * 0.2));
    const shortTotal = Math.floor(totalMarks * 0.4);
    const longTotal = Math.max(0, totalMarks - mcqTotal - shortTotal);

    const qListA: Question[] = [];
    for (let i = 0; i < mcqTotal; i++) {
      qListA.push({
        ...mcqs[i % mcqs.length],
        id: `q_mix_a_${i + 1}`,
        number: String(qGlobalIdx++),
        marks: 1,
      });
    }

    const qListB: Question[] = [];
    let remB = shortTotal;
    let bIdx = 0;
    while (remB > 0) {
      const m = remB >= 5 ? 3 : remB;
      const src = shortQuestions[bIdx % shortQuestions.length];
      qListB.push({
        ...src,
        id: `q_mix_b_${bIdx + 1}`,
        number: String(qGlobalIdx++),
        marks: m,
      });
      remB -= m;
      bIdx++;
    }

    const qListC: Question[] = [];
    let remC = longTotal;
    let cIdx = 0;
    while (remC > 0) {
      const m = remC > 10 ? 6 : remC >= 8 ? 5 : remC;
      const src = longQuestions[cIdx % longQuestions.length];
      qListC.push({
        ...src,
        id: `q_mix_c_${cIdx + 1}`,
        number: String(qGlobalIdx++),
        marks: m,
      });
      remC -= m;
      cIdx++;
    }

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

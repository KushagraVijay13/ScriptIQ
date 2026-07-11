/**
 * Answer Key exporter utility for ScriptIQ
 */

export interface QuestionData {
  id: string;
  number: string;
  text: string;
  options?: string[];
  marks: number;
  answerKey?: string;
  explanation?: string;
}

export interface SectionData {
  title: string;
  instructions: string;
  questions: QuestionData[];
}

export interface QuestionPaperData {
  title: string;
  institution: string;
  subject: string;
  grade: string;
  duration: string;
  totalMarks: number;
  generalInstructions: string[];
  sections: SectionData[];
}

/**
 * Downloads the Answer Key as a cleanly formatted text file / document
 */
export function downloadPaperAnswerKey(paper: QuestionPaperData) {
  const divider = "========================================================================\n";
  const subDivider = "------------------------------------------------------------------------\n";

  let content = "";
  content += `${divider}`;
  content += `                     ${paper.institution.toUpperCase()}\n`;
  content += `               OFFICIAL ANSWER KEY & MARKING SCHEME\n`;
  content += `               EXAMINATION: ${paper.title.toUpperCase()}\n`;
  content += `${divider}`;
  content += `SUBJECT: ${paper.subject} | CLASS: ${paper.grade} | TOTAL MARKS: ${paper.totalMarks} | TIME: ${paper.duration}\n`;
  content += `DATE OF GENERATION: ${new Date().toLocaleDateString("en-US", { dateStyle: "full" })}\n`;
  content += `${divider}\n`;

  let totalQuestionsCount = 0;

  paper.sections.forEach((sec, sIdx) => {
    content += `\n[ ${sec.title.toUpperCase()} ]\n`;
    content += `Instructions: ${sec.instructions}\n`;
    content += `${subDivider}`;

    sec.questions.forEach((q) => {
      totalQuestionsCount++;
      content += `\nQuestion ${q.number} [${q.marks} ${q.marks === 1 ? "Mark" : "Marks"}]\n`;
      content += `Q: ${q.text}\n`;

      if (q.options && q.options.length > 0) {
        content += `Options:\n`;
        q.options.forEach((opt) => {
          content += `   ${opt}\n`;
        });
      }

      content += `\n>>> CORRECT ANSWER & MARKING SCHEME:\n`;
      content += `${q.answerKey || "Model solution to be evaluated by teacher based on key concepts."}\n`;

      if (q.explanation) {
        content += `Solution Details / Explanation:\n${q.explanation}\n`;
      }
      content += `${subDivider}`;
    });
  });

  content += `\n${divider}`;
  content += `SUMMARY: Total Questions: ${totalQuestionsCount} | Total Marks: ${paper.totalMarks}\n`;
  content += `Generated via ScriptIQ Platform - Confidential Marking Guide\n`;
  content += `${divider}`;

  const fileName = `${paper.subject.replace(/[^a-zA-Z0-9]/g, "_")}_${paper.grade.replace(/\s+/g, "")}_Answer_Key.txt`;
  
  // Trigger file download
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Downloads Evaluation Model Answer Key & Breakdown
 */
export function downloadEvaluationAnswerKey(
  title: string,
  subject: string,
  grade: string,
  questions: Array<{ q: string; topic: string; marks: number; total: number; status: string }>
) {
  const divider = "========================================================================\n";
  const subDivider = "------------------------------------------------------------------------\n";

  let content = "";
  content += `${divider}`;
  content += `                       SCRIPTIQ PLATFORM\n`;
  content += `                EVALUATION ANSWER KEY & SOLUTION GUIDE\n`;
  content += `${divider}`;
  content += `EXAM: ${title} | SUBJECT: ${subject} | GRADE: ${grade}\n`;
  content += `GENERATED ON: ${new Date().toLocaleDateString("en-US", { dateStyle: "medium" })}\n`;
  content += `${divider}\n`;

  questions.forEach((q) => {
    content += `\n${q.q}: ${q.topic}\n`;
    content += `Score: ${q.marks} / ${q.total} Marks | Status: ${q.status.toUpperCase()}\n`;
    content += `Key Concept evaluated: Mastery in ${q.topic}\n`;
    content += `Model Solution & Answer Criteria:\n`;
    content += `- Step 1: Correct formula application & variable definition\n`;
    content += `- Step 2: Accurate algebraic manipulation and numerical calculation\n`;
    content += `- Step 3: Final answer stated with standard units & reasoning\n`;
    content += `${subDivider}`;
  });

  content += `\n${divider}`;
  content += `End of Evaluation Answer Key\n`;
  content += `${divider}`;

  const fileName = `${subject.replace(/[^a-zA-Z0-9]/g, "_")}_Evaluation_Answer_Key.txt`;
  
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

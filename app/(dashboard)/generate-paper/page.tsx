"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Printer,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  Layers,
  Key,
  Copy,
  Check,
  Upload,
  RotateCcw,
} from "lucide-react";
import { downloadPaperAnswerKey } from "@/lib/answer-key-exporter";
import { cn } from "@/lib/utils";
import { compressImageForUpload } from "@/lib/image-compress";

interface Question {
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

interface Section {
  title: string;
  instructions: string;
  questions: Question[];
}

interface CoverPageInfo {
  session: string;
  semesterOrTerm: string;
  examCode: string;
  courseOrClass: string;
}

interface DifficultyAnalysis {
  easyPercentage: number;
  mediumPercentage: number;
  hardPercentage: number;
  summary: string;
}

interface QuestionPaperData {
  title: string;
  institution: string;
  subject: string;
  grade: string;
  duration: string;
  totalMarks: number;
  coverPage?: CoverPageInfo;
  difficultyAnalysis?: DifficultyAnalysis;
  generalInstructions: string[];
  sections: Section[];
}

const categoriesMap: Record<string, { exams: string[]; subjects: string[]; hasGrade: boolean }> = {
  "School Education": {
    exams: ["CBSE", "ICSE", "State Boards", "IB", "IGCSE"],
    subjects: ["Mathematics", "Physics", "Chemistry", "Biology", "Science", "English", "Social Science", "History", "Geography", "Computer Science"],
    hasGrade: true,
  },
  "College / Higher Education": {
    exams: ["BCA", "B.Tech", "B.Sc", "B.Com", "BBA", "BA", "MCA", "MBA", "M.Tech", "M.Sc", "Diploma", "Polytechnic"],
    subjects: ["Database Management Systems (DBMS)", "Data Structures & Algorithms (DSA)", "Operating Systems (OS)", "Computer Networks (CN)", "Financial Accounting", "Business Administration", "Engineering Mechanics", "Discrete Mathematics"],
    hasGrade: false,
  },
  "Competitive Exams": {
    exams: [
      "UPSC Civil Services", "State PSC", "SSC CGL", "SSC CHSL", "SSC MTS", "SSC GD",
      "NDA", "CDS", "CAPF", "AFCAT", "Railway (RRB)", "Banking (IBPS/SBI)",
      "LIC AAO", "EPFO", "UGC NET", "CSIR NET", "GATE", "CAT", "MAT", "XAT",
      "CLAT", "AILET", "CUET", "NEET", "JEE Main", "JEE Advanced", "Olympiads",
    ],
    subjects: [
      "Biology", "Physics", "Chemistry", "Mathematics", "Quantitative Aptitude",
      "General Studies Paper 1", "General Studies Paper 2 (CSAT)", "Ethics, Integrity & Aptitude",
      "Verbal Ability & Reading Comprehension", "Logical Reasoning & Data Interpretation",
      "General Science", "History", "Polity & Governance", "Geography",
    ],
    hasGrade: false,
  },
  "International Exams": {
    exams: ["SAT", "ACT", "GRE", "GMAT", "IELTS", "TOEFL", "PTE"],
    subjects: ["Quantitative Reasoning", "Verbal Reasoning", "Analytical Writing", "Reading & Writing", "Mathematics", "Listening", "Speaking", "Writing"],
    hasGrade: false,
  },
  "Professional Certifications": {
    exams: [
      "AWS Cloud Practitioner", "AWS Solutions Architect", "Microsoft Azure Administrator",
      "Google Cloud Associate", "Cisco CCNA", "Cisco CCNP", "Red Hat Certified Administrator",
      "Oracle Database SQL", "Salesforce Associate", "CompTIA Security+", "PMP (Project Management)", "Scrum Master",
    ],
    subjects: ["Cloud Computing Fundamentals", "Network Infrastructure & Security", "Relational Database SQL", "Systems Administration", "Project Management Principles", "Agile & Scrum Practices"],
    hasGrade: false,
  },
  "Programming & Tech": {
    exams: [
      "Python Developer Certification", "Java Professional Exam", "C++ Certified Associate",
      "JavaScript Specialist", "SQL & Database Administration", "Frontend Development (React)",
      "Backend API Engineering", "Machine Learning Foundation", "Cyber Security Principles",
    ],
    subjects: ["Python Programming", "Java Programming", "C/C++ Concepts", "JavaScript/React", "SQL Queries", "Algorithms & Data Structures", "Operating Systems & Databases", "Machine Learning & Deep Learning"],
    hasGrade: false,
  },
};

const QUICK_PRESETS = [
  {
    id: "cbse-math",
    title: "CBSE Grade 10 Maths",
    meta: "50 Marks · 90m · Mixed",
    category: "School Education",
    examName: "CBSE",
    board: "CBSE",
    subject: "Mathematics",
    grade: "Grade 10",
    difficulty: "Medium",
    paperType: "mixed" as const,
    totalMarks: "50",
    duration: "90 Minutes",
    styles: ["MCQ", "Short Answer", "Long Answer"],
  },
  {
    id: "btech-dbms",
    title: "B.Tech DBMS Mid-Sem",
    meta: "40 Marks · 90m · Subjective",
    category: "College / Higher Education",
    examName: "B.Tech",
    board: "University Examination",
    subject: "Database Management Systems (DBMS)",
    grade: "Semester 4",
    difficulty: "Medium",
    paperType: "subjective" as const,
    totalMarks: "40",
    duration: "90 Minutes",
    styles: ["Short Answer", "Long Answer", "Numericals"],
  },
  {
    id: "jee-physics",
    title: "JEE Main Physics Drill",
    meta: "60 Marks · 60m · Objective",
    category: "Competitive Exams",
    examName: "JEE Main",
    board: "NTA",
    subject: "Physics",
    grade: "Target Batch",
    difficulty: "Hard",
    paperType: "objective" as const,
    totalMarks: "60",
    duration: "60 Minutes",
    styles: ["MCQ", "Numericals"],
  },
  {
    id: "aws-cloud",
    title: "AWS Cloud Practitioner",
    meta: "30 Marks · 45m · Objective",
    category: "Professional Certifications",
    examName: "AWS Cloud Practitioner",
    board: "AWS Training",
    subject: "Cloud Computing Fundamentals",
    grade: "Associate",
    difficulty: "Medium",
    paperType: "objective" as const,
    totalMarks: "30",
    duration: "45 Minutes",
    styles: ["MCQ"],
  },
];

const schoolGrades = [
  "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6",
  "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12",
];

const difficulties = ["Easy", "Medium", "Hard"];
const languages = ["English", "Hindi", "Spanish", "French", "German"];
const negativeMarkingOptions = ["None", "0.25 Marks", "0.33 Marks (1/3rd)", "0.50 Marks", "1 Mark"];
const questionStyleList = [
  "MCQ",
  "Fill in Blanks",
  "True/False",
  "Short Answer",
  "Long Answer",
  "Coding Questions",
  "Assertion & Reason",
  "Numericals",
];

export default function GeneratePaperPage() {
  const [category, setCategory] = useState("School Education");
  const [examName, setExamName] = useState("CBSE");
  const [boardOrUniversity, setBoardOrUniversity] = useState("CBSE");
  const [subject, setSubject] = useState("Mathematics");
  const [customSubject, setCustomSubject] = useState("");
  const [grade, setGrade] = useState("Grade 10");
  const [customGrade, setCustomGrade] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [paperType, setPaperType] = useState<"objective" | "subjective" | "mixed">("mixed");
  const [totalMarks, setTotalMarks] = useState("50");
  const [duration, setDuration] = useState("90 Minutes");
  const [negativeMarking, setNegativeMarking] = useState("None");
  const [language, setLanguage] = useState("English");
  const [selectedQuestionTypes, setSelectedQuestionTypes] = useState<string[]>([
    "MCQ", "Short Answer", "Long Answer",
  ]);
  const [institution, setInstitution] = useState("SCRIPTIQ ACADEMY / BOARD EXAMINATION");

  const [syllabusText, setSyllabusText] = useState("");
  const [uploadId, setUploadId] = useState("");
  const [inlineFile, setInlineFile] = useState<{ data: string; mimeType: string; ext: string } | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [enableCustomBreakdown, setEnableCustomBreakdown] = useState(false);
  const [count1m, setCount1m] = useState("5");
  const [count2m, setCount2m] = useState("5");
  const [count3m, setCount3m] = useState("3");
  const [count5m, setCount5m] = useState("2");

  const [generating, setGenerating] = useState(false);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [paper, setPaper] = useState<QuestionPaperData | null>(null);
  const [copied, setCopied] = useState(false);

  const finalSubject = customSubject.trim() || subject;
  const finalGrade = categoriesMap[category].hasGrade ? (customGrade.trim() || grade) : (customGrade.trim() || "Undergraduate / Professional");
  const effectiveMarks = enableCustomBreakdown
    ? (parseInt(count1m) || 0) * 1 + (parseInt(count2m) || 0) * 2 + (parseInt(count3m) || 0) * 3 + (parseInt(count5m) || 0) * 5
    : parseInt(totalMarks) || 50;

  const totalQuestionCount =
    (parseInt(count1m) || 0) +
    (parseInt(count2m) || 0) +
    (parseInt(count3m) || 0) +
    (parseInt(count5m) || 0);

  const applyPreset = (preset: (typeof QUICK_PRESETS)[number]) => {
    setCategory(preset.category);
    setExamName(preset.examName);
    setBoardOrUniversity(preset.board);
    setSubject(preset.subject);
    setCustomSubject("");
    if (categoriesMap[preset.category].hasGrade) {
      setGrade(preset.grade);
      setCustomGrade("");
    } else {
      setCustomGrade(preset.grade);
    }
    setDifficulty(preset.difficulty);
    setPaperType(preset.paperType);
    setTotalMarks(preset.totalMarks);
    setDuration(preset.duration);
    setSelectedQuestionTypes(preset.styles);
  };

  const getValidationWarnings = () => {
    const warnings: string[] = [];
    const lowerSub = finalSubject.toLowerCase();

    if (category === "School Education") {
      const numericGrade = parseInt(finalGrade.replace(/\D/g, ""));
      if (numericGrade && numericGrade <= 5) {
        if (examName === "UPSC Civil Services" || examName === "GATE" || examName === "JEE Advanced") {
          warnings.push(`${examName} is an advanced entrance exam and cannot be paired with ${finalGrade}.`);
        }
      }
    }

    if (examName === "NEET") {
      if (!lowerSub.includes("biolog") && !lowerSub.includes("physic") && !lowerSub.includes("chemist") && !lowerSub.includes("science")) {
        warnings.push("NEET typically evaluates Biology, Chemistry, or Physics.");
      }
    }

    if (examName === "JEE Main" || examName === "JEE Advanced") {
      if (!lowerSub.includes("math") && !lowerSub.includes("physic") && !lowerSub.includes("chemist") && !lowerSub.includes("science")) {
        warnings.push("JEE evaluates Physics, Chemistry, or Mathematics.");
      }
    }

    if (examName === "GATE" && lowerSub.includes("ethics")) {
      warnings.push("GATE syllabus does not include a general 'Ethics' subject.");
    }

    return warnings;
  };

  const validationWarnings = getValidationWarnings();

  const handleCategoryChange = (val: string) => {
    setCategory(val);
    const catData = categoriesMap[val];
    setExamName(catData.exams[0]);
    setSubject(catData.subjects[0]);
    setCustomSubject("");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type === "text/plain" || file.name.toLowerCase().endsWith(".txt")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSyllabusText((event.target?.result as string) || "");
      };
      reader.readAsText(file);
      setUploadId("");
      setInlineFile(null);
      setUploadedFileName(file.name);
      return;
    }

    setUploading(true);
    try {
      const uploadFile = await compressImageForUpload(file);
      const formData = new FormData();
      formData.append("file", uploadFile);
      const res = await fetch("/api/evaluate/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setUploadId(data.uploadId);
        setInlineFile(data.inlineFile || null);
        setUploadedFileName(uploadFile.name);
      } else {
        alert(data.error || "File upload failed.");
      }
    } catch (err: any) {
      console.error(err);
      alert(err?.message || "An error occurred during upload.");
    } finally {
      setUploading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/generate-paper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          examName,
          boardOrUniversity,
          subject: finalSubject,
          grade: finalGrade,
          difficulty,
          paperType,
          totalMarks: effectiveMarks,
          duration,
          negativeMarking,
          language,
          questionTypes: selectedQuestionTypes,
          syllabusText,
          uploadId,
          inlineFile,
          institution,
          questionBreakdown: enableCustomBreakdown
            ? {
                count1m: parseInt(count1m) || 0,
                count2m: parseInt(count2m) || 0,
                count3m: parseInt(count3m) || 0,
                count5m: parseInt(count5m) || 0,
              }
            : undefined,
        }),
      });
      const data = await res.json();
      if (data.paper) {
        setPaper(data.paper);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (!paper) return;
    let textContent = `========================================================================
                     ${paper.institution.toUpperCase()}
                       EXAMINATION QUESTION PAPER
                     EXAM: ${paper.title.toUpperCase()}
========================================================================
SUBJECT: ${paper.subject.toUpperCase()} | CLASS: ${paper.grade.toUpperCase()}
DURATION: ${paper.duration.toUpperCase()} | MAX MARKS: ${paper.totalMarks}
========================================================================\n\n`;

    if (paper.generalInstructions && paper.generalInstructions.length > 0) {
      textContent += `GENERAL INSTRUCTIONS:\n`;
      paper.generalInstructions.forEach((inst, i) => {
        textContent += `${i + 1}. ${inst}\n`;
      });
      textContent += `\n`;
    }

    paper.sections.forEach((sec) => {
      textContent += `------------------------------------------------------------------------\n`;
      textContent += `${sec.title.toUpperCase()}\n`;
      textContent += `Instructions: ${sec.instructions}\n`;
      textContent += `------------------------------------------------------------------------\n\n`;

      sec.questions.forEach((q) => {
        textContent += `Question ${q.number}. ${q.text}  [${q.marks} Marks]\n`;
        if (q.options && q.options.length > 0) {
          q.options.forEach((opt) => {
            textContent += `   ${opt}\n`;
          });
        }
        textContent += `\n`;
      });
    });

    navigator.clipboard.writeText(textContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleQuestionTypeToggle = (type: string) => {
    setSelectedQuestionTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto space-y-6 animate-fade-in">
      {/* Header Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading tracking-tight text-foreground">
            Exam Paper Studio
          </h1>
          <p className="text-muted-foreground text-base mt-1">
            Configure curriculum parameters on the left and review the formatted sheet on the right.
          </p>
        </div>

        {paper && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              onClick={() => setPaper(null)}
              className="gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Templates
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowAnswerKey(!showAnswerKey)}
              className="gap-2"
              id="toggle-answers-btn"
            >
              {showAnswerKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showAnswerKey ? "Hide Keys" : "Show Keys"}
            </Button>
            <Button
              variant="outline"
              onClick={() => downloadPaperAnswerKey(paper)}
              className="gap-2"
              id="download-answer-key-btn"
            >
              <Key className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Answer Key
            </Button>
            <Button
              variant="outline"
              onClick={handleCopyToClipboard}
              className="gap-2"
              id="copy-docx-btn"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Copy Text"}
            </Button>
            <Button onClick={handlePrint} className="gap-2" id="export-pdf-btn">
              <Printer className="h-4 w-4" />
              Print / PDF
            </Button>
          </div>
        )}
      </div>

      {/* Split Workbench */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Sticky Scrollable Specification Drawer */}
        <div className="lg:col-span-5 xl:col-span-4 no-print lg:sticky lg:top-20">
          <Card className="lg:max-h-[calc(100vh-6.25rem)] flex flex-col overflow-hidden shadow-card">
            <CardHeader className="py-4 px-5 border-b border-border flex flex-row items-center justify-between shrink-0 bg-secondary/30">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-primary" />
                <CardTitle className="text-base font-semibold">Paper Specification</CardTitle>
              </div>
              <span className="font-mono text-xs font-semibold text-primary tabular-nums bg-primary/10 px-2.5 py-1 rounded">
                {effectiveMarks} Marks
              </span>
            </CardHeader>

            <CardContent className="p-5 space-y-4 overflow-y-auto flex-1">
              {/* Row 1: Category & Exam */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5 min-w-0">
                  <Label htmlFor="category-select" className="text-xs text-muted-foreground">Category</Label>
                  <Select value={category} onValueChange={handleCategoryChange}>
                    <SelectTrigger id="category-select" className="h-10 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.keys(categoriesMap).map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <Label htmlFor="exam-select" className="text-xs text-muted-foreground">Exam / Track</Label>
                  <Select value={examName} onValueChange={setExamName}>
                    <SelectTrigger id="exam-select" className="h-10 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categoriesMap[category].exams.map((ex) => (
                        <SelectItem key={ex} value={ex}>{ex}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Row 2: Subject & Grade/Tier */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5 min-w-0">
                  <Label htmlFor="subject-select" className="text-xs text-muted-foreground">Subject</Label>
                  <Select value={subject} onValueChange={setSubject}>
                    <SelectTrigger id="subject-select" className="h-10 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categoriesMap[category].subjects.map((sub) => (
                        <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {categoriesMap[category].hasGrade ? (
                  <div className="space-y-1.5 min-w-0">
                    <Label htmlFor="grade-select" className="text-xs text-muted-foreground">Class / Grade</Label>
                    <Select value={grade} onValueChange={setGrade}>
                      <SelectTrigger id="grade-select" className="h-10 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {schoolGrades.map((g) => (
                          <SelectItem key={g} value={g}>{g}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <div className="space-y-1.5 min-w-0">
                    <Label htmlFor="custom-grade" className="text-xs text-muted-foreground">Level / Semester</Label>
                    <Input
                      id="custom-grade"
                      value={customGrade}
                      onChange={(e) => setCustomGrade(e.target.value)}
                      placeholder="e.g. Sem 4 / Target"
                      className="h-10 text-sm"
                    />
                  </div>
                )}
              </div>

              {/* Row 3: Custom Subject + Board */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5 min-w-0">
                  <Label className="text-xs text-muted-foreground">Custom Subject</Label>
                  <Input
                    placeholder="Optional override..."
                    value={customSubject}
                    onChange={(e) => setCustomSubject(e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <Label htmlFor="board-input" className="text-xs text-muted-foreground">Board / Authority</Label>
                  <Input
                    id="board-input"
                    value={boardOrUniversity}
                    onChange={(e) => setBoardOrUniversity(e.target.value)}
                    placeholder="e.g. CBSE"
                    className="h-9 text-sm"
                  />
                </div>
              </div>

              {/* Row 4: Institution Header */}
              <div className="space-y-1.5">
                <Label htmlFor="inst-input" className="text-xs text-muted-foreground">Institution Header</Label>
                <Input
                  id="inst-input"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="e.g. Delhi Public School"
                  className="h-9 text-sm"
                />
              </div>

              {validationWarnings.length > 0 && (
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs text-amber-700 dark:text-amber-300 flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    {validationWarnings.map((warn, i) => (
                      <p key={i}>{warn}</p>
                    ))}
                  </div>
                </div>
              )}

              {/* Row 5: Difficulty / Marks / Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="space-y-1.5 min-w-0">
                  <Label htmlFor="diff-select" className="text-xs text-muted-foreground">Difficulty</Label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger id="diff-select" className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {difficulties.map((d) => (
                        <SelectItem key={d} value={d}>{d}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="marks-input" className="text-xs text-muted-foreground">Total Marks</Label>
                  <Input
                    id="marks-input"
                    type="number"
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(e.target.value)}
                    disabled={enableCustomBreakdown}
                    className="h-9 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="duration-input" className="text-xs text-muted-foreground">Duration</Label>
                  <Input
                    id="duration-input"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>
              </div>

              {/* Row 6: Format + Negative Marking + Language */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5 min-w-0">
                  <Label htmlFor="neg-marking" className="text-xs text-muted-foreground">Negative Marking</Label>
                  <Select value={negativeMarking} onValueChange={setNegativeMarking}>
                    <SelectTrigger id="neg-marking" className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {negativeMarkingOptions.map((opt) => (
                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lang-select" className="text-xs text-muted-foreground">Language</Label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger id="lang-select" className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.map((l) => (
                        <SelectItem key={l} value={l}>{l}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Format segmented control */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Paper Format</Label>
                <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-border bg-secondary/50 p-1">
                  {[
                    { id: "objective", label: "Objective" },
                    { id: "subjective", label: "Subjective" },
                    { id: "mixed", label: "Mixed" },
                  ].map((type) => {
                    const active = paperType === type.id;
                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setPaperType(type.id as any)}
                        className={cn(
                          "py-2 px-2.5 rounded-md text-xs transition-colors",
                          active
                            ? "bg-card text-foreground shadow-xs border border-border font-semibold"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {type.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Compact Question Style Chips */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Question Types</Label>
                <div className="flex flex-wrap gap-1.5">
                  {questionStyleList.map((styleType) => {
                    const selected = selectedQuestionTypes.includes(styleType);
                    return (
                      <button
                        key={styleType}
                        type="button"
                        onClick={() => handleQuestionTypeToggle(styleType)}
                        className={cn(
                          "px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors",
                          selected
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-card text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {styleType}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Syllabus scope */}
              <div className="space-y-2 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-foreground">Syllabus Scope</Label>
                  {uploadedFileName && (
                    <Badge variant="success" className="text-xs font-mono py-0">
                      {uploadedFileName}
                    </Badge>
                  )}
                </div>
                <Textarea
                  value={syllabusText}
                  onChange={(e) => setSyllabusText(e.target.value)}
                  placeholder="Optional: paste chapters, modules, or exclusions..."
                  className="text-sm h-20 bg-card resize-none"
                />
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  accept=".txt,.pdf,.docx,.png,.jpg,.jpeg,.webp,.heic,.heif"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="w-full gap-2 text-xs h-9"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {uploadedFileName ? "Replace Syllabus File" : "Attach Syllabus (PDF / DOCX / TXT)"}
                </Button>
              </div>

              {/* Custom Mark Distribution */}
              <div className="pt-2 border-t border-border space-y-2.5">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-medium flex items-center gap-1.5 text-foreground">
                    <Layers className="h-3.5 w-3.5 text-primary" />
                    Custom Question Counts
                  </span>
                  <input
                    type="checkbox"
                    checked={enableCustomBreakdown}
                    onChange={(e) => setEnableCustomBreakdown(e.target.checked)}
                    className="h-4 w-4 rounded accent-primary cursor-pointer"
                  />
                </label>

                {enableCustomBreakdown && (
                  <div className="p-2.5 bg-secondary/40 rounded-lg space-y-2 border border-border">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div>
                        <Label htmlFor="cnt-1m" className="text-[10px] text-muted-foreground">1M</Label>
                        <Input id="cnt-1m" type="number" value={count1m} onChange={(e) => setCount1m(e.target.value)} className="h-7 text-xs font-mono px-2" />
                      </div>
                      <div>
                        <Label htmlFor="cnt-2m" className="text-[10px] text-muted-foreground">2M</Label>
                        <Input id="cnt-2m" type="number" value={count2m} onChange={(e) => setCount2m(e.target.value)} className="h-7 text-xs font-mono px-2" />
                      </div>
                      <div>
                        <Label htmlFor="cnt-3m" className="text-[10px] text-muted-foreground">3M</Label>
                        <Input id="cnt-3m" type="number" value={count3m} onChange={(e) => setCount3m(e.target.value)} className="h-7 text-xs font-mono px-2" />
                      </div>
                      <div>
                        <Label htmlFor="cnt-5m" className="text-[10px] text-muted-foreground">5M</Label>
                        <Input id="cnt-5m" type="number" value={count5m} onChange={(e) => setCount5m(e.target.value)} className="h-7 text-xs font-mono px-2" />
                      </div>
                    </div>
                    <p className="text-[11px] font-mono text-primary font-medium">
                      {totalQuestionCount} questions · {effectiveMarks} marks total
                    </p>
                  </div>
                )}
              </div>
            </CardContent>

            {/* Pinned Generate Bar */}
            <div className="p-3.5 border-t border-border bg-card shrink-0">
              <Button
                id="generate-paper-btn"
                className="w-full gap-2 h-10"
                onClick={handleGenerate}
                disabled={generating || validationWarnings.some((w) => w.startsWith("Error"))}
              >
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating Question Paper...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4" />
                    {paper ? "Regenerate Paper" : "Generate Exam Paper"}
                  </>
                )}
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Live Document Canvas */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          {!paper ? (
            <div className="space-y-4 no-print">
              {/* Quick-Fill Exam Presets */}
              <Card>
                <CardHeader className="py-3 px-4 border-b border-border flex flex-row items-center justify-between">
                  <CardTitle className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                    Quick-Start Exam Templates
                  </CardTitle>
                  <span className="text-[11px] text-muted-foreground">Click to load parameters</span>
                </CardHeader>
                <CardContent className="p-3 grid sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                  {QUICK_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={cn(
                        "text-left rounded-lg border p-3 transition-colors hover:border-primary/50 hover:bg-secondary/40",
                        examName === preset.examName && finalSubject === preset.subject
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card"
                      )}
                    >
                      <p className="text-xs font-semibold text-foreground truncate">{preset.title}</p>
                      <p className="text-[11px] font-mono text-muted-foreground mt-1">{preset.meta}</p>
                    </button>
                  ))}
                </CardContent>
              </Card>

              {/* Live Document Blueprint Preview (Zero Empty Space) */}
              <div className="bg-white text-slate-900 border border-border rounded-xl shadow-card p-4 sm:p-6 md:p-10 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-blue-700 font-semibold">
                      Live Paper Blueprint
                    </span>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Updates in real time from your specification panel
                    </p>
                  </div>
                  <Button size="sm" onClick={handleGenerate} disabled={generating} className="gap-1.5">
                    {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
                    {generating ? "Generating..." : "Assemble Full Paper"}
                  </Button>
                </div>

                <div className="border-b-2 border-slate-900 pb-4 text-center space-y-1">
                  <p className="text-[11px] font-mono font-semibold tracking-[0.16em] uppercase text-slate-500">
                    {institution || "INSTITUTION HEADER"}
                  </p>
                  <h2 className="text-2xl font-serif font-semibold text-slate-950">
                    {finalSubject} Examination
                  </h2>
                  <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 pt-2 text-xs font-mono text-slate-700 font-medium">
                    <span>EXAM: {examName}</span>
                    <span>LEVEL: {finalGrade}</span>
                    <span>FORMAT: {paperType.toUpperCase()}</span>
                    <span>MARKS: {effectiveMarks}</span>
                    <span>TIME: {duration}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  {[
                    {
                      sec: "Section A — Foundational & Objective",
                      hint: `${selectedQuestionTypes.includes("MCQ") ? "MCQs / Concept Checks" : "Short Concept Questions"} · ${difficulty} Tier`,
                    },
                    {
                      sec: "Section B — Applied & Analytical",
                      hint: "Structured working & intermediate problem solving",
                    },
                    {
                      sec: "Section C — Extended Problem Solving",
                      hint: "Multi-step reasoning with Bloom's L4–L5 depth",
                    },
                  ].map((s, idx) => (
                    <div key={s.sec} className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                        <span className="font-heading font-semibold text-slate-900">{s.sec}</span>
                        <span className="font-mono text-slate-500">{s.hint}</span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="h-2.5 rounded bg-slate-200/80 w-11/12" />
                        <div className="h-2.5 rounded bg-slate-200/60 w-3/4" />
                        {idx === 0 && (
                          <div className="grid grid-cols-2 gap-2 pt-1.5">
                            <div className="h-2 rounded bg-slate-200/70 w-4/5" />
                            <div className="h-2 rounded bg-slate-200/70 w-3/5" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {paper.difficultyAnalysis && (
                <Card className="no-print">
                  <CardHeader className="py-3 px-4 border-b border-border">
                    <CardTitle className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                      Difficulty &amp; Balance Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-3">
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { label: "Easy", val: paper.difficultyAnalysis.easyPercentage, bar: "bg-emerald-600", text: "text-emerald-700 dark:text-emerald-300" },
                        { label: "Medium", val: paper.difficultyAnalysis.mediumPercentage, bar: "bg-amber-600", text: "text-amber-700 dark:text-amber-300" },
                        { label: "Hard", val: paper.difficultyAnalysis.hardPercentage, bar: "bg-rose-600", text: "text-rose-700 dark:text-rose-300" },
                      ].map((d) => (
                        <div key={d.label} className="space-y-1">
                          <div className="flex justify-between text-xs font-medium">
                            <span className="text-muted-foreground">{d.label}</span>
                            <span className={`font-mono font-semibold tabular-nums ${d.text}`}>{d.val}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className={`h-full ${d.bar} rounded-full`} style={{ width: `${d.val}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <Separator />
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {paper.difficultyAnalysis.summary}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Printable A4 Question Paper */}
              <div className="printable-paper bg-white text-slate-900 border border-border rounded-xl shadow-card p-4 sm:p-8 md:p-11 space-y-7">
                <div className="border-b-2 border-slate-900 pb-5 space-y-4">
                  <div className="text-center space-y-1">
                    <p className="text-[11px] font-mono font-semibold tracking-[0.18em] uppercase text-slate-600">
                      {paper.institution}
                    </p>
                    {paper.coverPage && (
                      <p className="text-[11px] font-mono text-slate-500">
                        {paper.coverPage.session.toUpperCase()} · {paper.coverPage.semesterOrTerm.toUpperCase()}
                      </p>
                    )}
                    <h2 className="text-2xl sm:text-3xl font-serif font-semibold tracking-tight text-slate-950 pt-1">
                      {paper.title}
                    </h2>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3 p-3 border border-slate-300 rounded-md text-xs font-mono bg-slate-50/70">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="font-semibold text-slate-700 shrink-0">ROLL NO:</span>
                      <span className="inline-block flex-1 border-b border-slate-400 min-w-[80px]" />
                    </div>
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="font-semibold text-slate-700 shrink-0">NAME:</span>
                      <span className="inline-block flex-1 border-b border-slate-400 min-w-[80px]" />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono font-semibold pt-2 text-slate-800 border-t border-slate-300">
                    <span>SUBJECT: {paper.subject.toUpperCase()}</span>
                    {paper.coverPage?.examCode && <span>CODE: {paper.coverPage.examCode}</span>}
                    <span>LEVEL: {paper.grade.toUpperCase()}</span>
                    <span>MAX MARKS: {paper.totalMarks}</span>
                    <span>TIME: {paper.duration}</span>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-300 rounded-lg p-4 text-xs space-y-1.5 text-slate-800">
                  <p className="font-mono font-semibold uppercase tracking-wider text-slate-900 text-[11px]">
                    General Instructions
                  </p>
                  <ol className="list-decimal list-inside space-y-1 pl-1 leading-relaxed">
                    {paper.generalInstructions.map((inst, i) => (
                      <li key={i}>{inst}</li>
                    ))}
                  </ol>
                </div>

                <div className="space-y-8 pt-1">
                  {paper.sections.map((section, idx) => (
                    <div key={idx} className="space-y-4">
                      <div className="text-center border-y border-slate-400 bg-slate-100/80 py-2 px-3">
                        <h3 className="font-heading font-bold text-xs tracking-[0.12em] uppercase text-slate-900">
                          {section.title}
                        </h3>
                        <p className="text-xs italic text-slate-600 mt-0.5">{section.instructions}</p>
                      </div>

                      <div className="space-y-5">
                        {section.questions.map((q) => (
                          <div key={q.id} className="space-y-2 text-sm leading-relaxed">
                            <div className="flex justify-between items-start gap-4">
                              <div className="flex gap-2.5">
                                <span className="font-mono font-semibold text-slate-900 shrink-0">
                                  {q.number}.
                                </span>
                                <span className="whitespace-pre-line text-slate-900">
                                  {q.text}
                                </span>
                              </div>
                              <span className="font-mono text-xs font-semibold text-slate-800 whitespace-nowrap tabular-nums pt-0.5">
                                [{q.marks} {q.marks === 1 ? "Mark" : "Marks"}]
                              </span>
                            </div>

                            {q.options && q.options.length > 0 && (
                              <div className="grid sm:grid-cols-2 gap-2 pl-7 pt-1 text-xs text-slate-800">
                                {q.options.map((opt, oi) => (
                                  <div key={oi} className="font-mono">
                                    {opt}
                                  </div>
                                ))}
                              </div>
                            )}

                            {q.bloomsTaxonomy && (
                              <div className="pl-7 pt-0.5 no-print">
                                <span className="inline-flex items-center rounded border border-slate-300 bg-slate-50 px-2 py-0.5 text-[10px] font-mono text-slate-600">
                                  Bloom&apos;s: {q.bloomsTaxonomy} ({q.bloomsLevel || "L1"})
                                </span>
                              </div>
                            )}

                            {showAnswerKey && q.answerKey && (
                              <div className="ml-0 sm:ml-7 mt-2 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs space-y-1 text-emerald-950 no-print">
                                <p className="font-semibold text-emerald-800 flex items-center gap-1.5">
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                  Answer Key &amp; Rubric
                                </p>
                                <p className="font-mono whitespace-pre-line leading-relaxed">{q.answerKey}</p>
                                {q.explanation && (
                                  <p className="text-emerald-800/80 italic pt-0.5">{q.explanation}</p>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="text-center pt-6 border-t border-slate-300 text-[11px] text-slate-500 tracking-[0.2em] font-mono">
                  END OF QUESTION PAPER
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

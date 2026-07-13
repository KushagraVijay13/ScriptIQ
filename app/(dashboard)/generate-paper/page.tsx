"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Sparkles,
  Printer,
  Download,
  Eye,
  EyeOff,
  BookOpen,
  FileText,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Clock,
  Award,
  Sliders,
  Layers,
  Key,
  Copy,
  Check,
  Upload,
} from "lucide-react";
import { downloadPaperAnswerKey } from "@/lib/answer-key-exporter";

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
      "CLAT", "AILET", "CUET", "NEET", "JEE Main", "JEE Advanced", "Olympiads"
    ],
    subjects: [
      "Biology", "Physics", "Chemistry", "Mathematics", "Quantitative Aptitude",
      "General Studies Paper 1", "General Studies Paper 2 (CSAT)", "Ethics, Integrity & Aptitude",
      "Verbal Ability & Reading Comprehension", "Logical Reasoning & Data Interpretation",
      "General Science", "History", "Polity & Governance", "Geography"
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
      "Oracle Database SQL", "Salesforce Associate", "CompTIA Security+", "PMP (Project Management)", "Scrum Master"
    ],
    subjects: ["Cloud Computing Fundamentals", "Network Infrastructure & Security", "Relational Database SQL", "Systems Administration", "Project Management Principles", "Agile & Scrum Practices"],
    hasGrade: false,
  },
  "Programming & Tech": {
    exams: [
      "Python Developer Certification", "Java Professional Exam", "C++ Certified Associate",
      "JavaScript Specialist", "SQL & Database Administration", "Frontend Development (React)",
      "Backend API Engineering", "Machine Learning Foundation", "Cyber Security Principles"
    ],
    subjects: ["Python Programming", "Java Programming", "C/C++ Concepts", "JavaScript/React", "SQL Queries", "Algorithms & Data Structures", "Operating Systems & Databases", "Machine Learning & Deep Learning"],
    hasGrade: false,
  }
};

const schoolGrades = [
  "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6", "Grade 7", "Grade 8",
  "Grade 9", "Grade 10", "Grade 11", "Grade 12"
];

const difficulties = ["Easy", "Medium", "Hard"];
const languages = ["English", "Hindi", "Spanish", "French", "German"];
const negativeMarkingOptions = ["None", "0.25 Marks", "0.33 Marks (1/3rd)", "0.50 Marks", "1 Mark"];

export default function GeneratePaperPage() {
  // Primary Configuration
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
    "MCQ", "Short Answer", "Long Answer"
  ]);
  const [institution, setInstitution] = useState("SCRIPTIQ ACADEMY / BOARD EXAMINATION");

  // Syllabus configuration
  const [syllabusText, setSyllabusText] = useState("");
  const [uploadId, setUploadId] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Custom Breakdown
  const [enableCustomBreakdown, setEnableCustomBreakdown] = useState(false);
  const [count1m, setCount1m] = useState("5");
  const [count2m, setCount2m] = useState("5");
  const [count3m, setCount3m] = useState("3");
  const [count5m, setCount5m] = useState("2");

  // UI States
  const [generating, setGenerating] = useState(false);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [paper, setPaper] = useState<QuestionPaperData | null>(null);
  const [copied, setCopied] = useState(false);

  const finalSubject = customSubject.trim() || subject;
  const finalGrade = categoriesMap[category].hasGrade ? (customGrade.trim() || grade) : "Undergraduate / Professional";

  const breakdownTotalMarks =
    (parseInt(count1m) || 0) * 1 +
    (parseInt(count2m) || 0) * 2 +
    (parseInt(count3m) || 0) * 3 +
    (parseInt(count5m) || 0) * 5;

  const totalQuestionCount =
    (parseInt(count1m) || 0) +
    (parseInt(count2m) || 0) +
    (parseInt(count3m) || 0) +
    (parseInt(count5m) || 0);

  // Validation Check
  const getValidationWarnings = () => {
    const warnings: string[] = [];
    const lowerSub = finalSubject.toLowerCase();

    if (category === "School Education") {
      const numericGrade = parseInt(finalGrade.replace(/\D/g, ""));
      if (numericGrade && numericGrade <= 5) {
        if (examName === "UPSC Civil Services" || examName === "GATE" || examName === "JEE Advanced") {
          warnings.push(`Warning: ${examName} is an advanced entrance/certification exam and cannot be paired with elementary ${finalGrade}.`);
        }
      }
    }

    if (examName === "NEET") {
      if (!lowerSub.includes("biolog") && !lowerSub.includes("physic") && !lowerSub.includes("chemist") && !lowerSub.includes("science")) {
        warnings.push("Warning: NEET represents medical syllabus and typically evaluates Biology, Chemistry, or Physics.");
      }
    }

    if (examName === "JEE Main" || examName === "JEE Advanced") {
      if (!lowerSub.includes("math") && !lowerSub.includes("physic") && !lowerSub.includes("chemist") && !lowerSub.includes("science")) {
        warnings.push("Warning: JEE exam evaluates Physics, Chemistry, or Mathematics.");
      }
    }

    if (examName === "GATE" && lowerSub.includes("ethics")) {
      warnings.push("Warning: GATE syllabus is technically oriented and doesn't contain a general humanities 'Ethics' subject.");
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

    if (file.type === "text/plain") {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSyllabusText(event.target?.result as string || "");
      };
      reader.readAsText(file);
      setUploadedFileName(file.name);
      return;
    }

    // Backend uploader for PDF or images
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/evaluate/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setUploadId(data.uploadId);
        setUploadedFileName(file.name);
      } else {
        alert(data.error || "File upload failed.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred during upload.");
    } finally {
      setUploading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const parsedMarks = enableCustomBreakdown ? breakdownTotalMarks : parseInt(totalMarks) || 50;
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
          totalMarks: parsedMarks,
          duration,
          negativeMarking,
          language,
          questionTypes: selectedQuestionTypes,
          syllabusText,
          uploadId,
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
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Page Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="no-print">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-3xl font-bold font-heading text-slate-100">Advanced AI Paper Generator</h1>
              <Badge variant="outline" className="text-xs border-primary/40 text-primary">
                Multi-Level Engine v2.0
              </Badge>
            </div>
            <p className="text-slate-400 text-sm">
              Syllabus-aware and grade-intelligent exam design for schools, colleges, competitive, and professional certifications.
            </p>
          </div>

          {paper && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAnswerKey(!showAnswerKey)}
                className="gap-2 border-slate-700 text-slate-300 hover:bg-slate-800"
                id="toggle-answers-btn"
              >
                {showAnswerKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {showAnswerKey ? "Hide Answer Key" : "Show Answer Key"}
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadPaperAnswerKey(paper)}
                className="gap-2 border-green-500/40 text-green-400 hover:bg-green-950/30"
                id="download-answer-key-btn"
              >
                <Key className="h-4 w-4" />
                Download Answer Key
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyToClipboard}
                className="gap-2 border-slate-700 text-slate-300 hover:bg-slate-800"
                id="copy-docx-btn"
              >
                {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy DOCX Format"}
              </Button>

              <Button
                variant="gradient"
                size="sm"
                onClick={handlePrint}
                className="btn-glow gap-2"
                id="export-pdf-btn"
              >
                <Printer className="h-4 w-4" />
                Print / Save PDF
              </Button>
            </div>
          )}
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Side: Advanced Config Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-4 space-y-4 no-print"
        >
          <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-xl">
            <CardHeader className="pb-3 border-b border-slate-800">
              <CardTitle className="text-base flex items-center gap-2 text-slate-100">
                <Sliders className="h-4 w-4 text-primary" />
                Exam Configurations
              </CardTitle>
              <CardDescription className="text-slate-400">Tailor instructions, grade weights, and syllabus scope</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              
              {/* Category selector */}
              <div className="space-y-1.5">
                <Label htmlFor="category-select" className="text-xs font-semibold text-slate-300">Exam Category</Label>
                <Select value={category} onValueChange={handleCategoryChange}>
                  <SelectTrigger id="category-select" className="bg-slate-950 border-slate-800 text-slate-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
                    {Object.keys(categoriesMap).map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Exam Name selector */}
              <div className="space-y-1.5">
                <Label htmlFor="exam-select" className="text-xs font-semibold text-slate-300">Exam / Certification Name</Label>
                <Select value={examName} onValueChange={setExamName}>
                  <SelectTrigger id="exam-select" className="bg-slate-950 border-slate-800 text-slate-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
                    {categoriesMap[category].exams.map((ex) => (
                      <SelectItem key={ex} value={ex}>{ex}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Board / University */}
              {(category === "School Education" || category === "College / Higher Education") && (
                <div className="space-y-1.5">
                  <Label htmlFor="board-input" className="text-xs font-semibold text-slate-300">Board / University Name</Label>
                  <Input
                    id="board-input"
                    value={boardOrUniversity}
                    onChange={(e) => setBoardOrUniversity(e.target.value)}
                    placeholder="e.g. CBSE / Delhi University"
                    className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600 focus:ring-primary/40 focus:border-primary"
                  />
                </div>
              )}

              {/* Grade Selector (if school) */}
              {categoriesMap[category].hasGrade ? (
                <div className="space-y-1.5">
                  <Label htmlFor="grade-select" className="text-xs font-semibold text-slate-300">Class / Grade</Label>
                  <Select value={grade} onValueChange={setGrade}>
                    <SelectTrigger id="grade-select" className="bg-slate-950 border-slate-800 text-slate-100">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
                      {schoolGrades.map((g) => (
                        <SelectItem key={g} value={g}>{g}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label htmlFor="custom-grade" className="text-xs font-semibold text-slate-300">Education Tier / Year Description</Label>
                  <Input
                    id="custom-grade"
                    value={customGrade}
                    onChange={(e) => setCustomGrade(e.target.value)}
                    placeholder="e.g. B.Tech Year 3, Senior Exec"
                    className="bg-slate-950 border-slate-800 text-slate-100"
                  />
                </div>
              )}

              {/* Subject Select & Custom Input */}
              <div className="space-y-1.5">
                <Label htmlFor="subject-select" className="text-xs font-semibold text-slate-300">Subject Area</Label>
                <div className="space-y-2">
                  <Select value={subject} onValueChange={setSubject}>
                    <SelectTrigger id="subject-select" className="bg-slate-950 border-slate-800 text-slate-100">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
                      {categoriesMap[category].subjects.map((sub) => (
                        <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Or type custom subject..."
                    value={customSubject}
                    onChange={(e) => setCustomSubject(e.target.value)}
                    className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-650 h-9"
                  />
                </div>
              </div>

              {/* Institution */}
              <div className="space-y-1.5">
                <Label htmlFor="inst-input" className="text-xs font-semibold text-slate-300">Institution Header Title</Label>
                <Input
                  id="inst-input"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="e.g. Stanford University"
                  className="bg-slate-950 border-slate-800 text-slate-100 h-9"
                />
              </div>

              {/* Form Warnings Alert */}
              {validationWarnings.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-800/40 text-xs text-amber-300 space-y-1">
                  <p className="font-bold flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-400" /> Validation Warnings
                  </p>
                  <ul className="list-disc list-inside pl-1 space-y-0.5">
                    {validationWarnings.map((warn, i) => (
                      <li key={i}>{warn}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Difficulty & Marks & Duration */}
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1.5">
                  <Label htmlFor="diff-select" className="text-xs font-semibold text-slate-300">Difficulty</Label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger id="diff-select" className="bg-slate-950 border-slate-800 text-slate-100 h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
                      {difficulties.map((d) => (
                        <SelectItem key={d} value={d}>{d}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="marks-input" className="text-xs font-semibold text-slate-300">Total Marks</Label>
                  <Input
                    id="marks-input"
                    type="number"
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(e.target.value)}
                    className="bg-slate-950 border-slate-800 text-slate-100 h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="duration-input" className="text-xs font-semibold text-slate-300">Time Limit</Label>
                  <Input
                    id="duration-input"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="bg-slate-950 border-slate-800 text-slate-100 h-9"
                  />
                </div>
              </div>

              {/* Negative marking & Language */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <Label htmlFor="neg-marking" className="text-xs font-semibold text-slate-300">Negative Marking</Label>
                  <Select value={negativeMarking} onValueChange={setNegativeMarking}>
                    <SelectTrigger id="neg-marking" className="bg-slate-950 border-slate-800 text-slate-100 h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
                      {negativeMarkingOptions.map((opt) => (
                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lang-select" className="text-xs font-semibold text-slate-300">Language</Label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger id="lang-select" className="bg-slate-950 border-slate-800 text-slate-100 h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
                      {languages.map((l) => (
                        <SelectItem key={l} value={l}>{l}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Paper Format (Objective vs Subjective vs Mixed) */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-300">Question Format</Label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "objective", label: "Objective", desc: "MCQs Only" },
                    { id: "subjective", label: "Subjective", desc: "Theory" },
                    { id: "mixed", label: "Mixed", desc: "Combined" },
                  ].map((type) => {
                    const active = paperType === type.id;
                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setPaperType(type.id as any)}
                        className={`p-2 rounded-xl border text-left transition-all ${
                          active
                            ? "border-primary bg-primary/10 text-primary font-semibold shadow-sm"
                            : "border-slate-850 hover:border-slate-700 bg-slate-950 text-slate-400"
                        }`}
                      >
                        <p className="text-xs font-bold leading-tight">{type.label}</p>
                        <p className="text-[9px] opacity-75 mt-0.5">{type.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Question Types checklist selector */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-300">Question Styles to Include</Label>
                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl border border-slate-800 bg-slate-950 text-xs">
                  {["MCQ", "Fill in Blanks", "True/False", "Short Answer", "Long Answer", "Coding Questions", "Assertion & Reason", "Numericals"].map((styleType) => {
                    const selected = selectedQuestionTypes.includes(styleType);
                    return (
                      <label key={styleType} className="flex items-center gap-1.5 text-slate-400 cursor-pointer hover:text-slate-200">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => handleQuestionTypeToggle(styleType)}
                          className="h-3.5 w-3.5 rounded border-slate-850 text-primary focus:ring-primary accent-primary"
                        />
                        <span>{styleType}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Syllabus input & file uploader */}
              <div className="space-y-3 pt-3 border-t border-slate-800">
                <div>
                  <Label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                    Syllabus Scope Limits
                    {uploadedFileName && (
                      <Badge variant="success" className="text-[10px] py-0 px-2">
                        File Staged
                      </Badge>
                    )}
                  </Label>
                  <p className="text-[10px] text-slate-400 mt-0.5">Input chapters or upload a TXT/PDF file</p>
                </div>

                <Textarea
                  value={syllabusText}
                  onChange={(e) => setSyllabusText(e.target.value)}
                  placeholder="Paste syllabus text or describe target topics here..."
                  className="bg-slate-950 border-slate-800 text-slate-100 text-xs h-20 placeholder:text-slate-700 focus:ring-primary/40 focus:border-primary"
                />

                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                    accept=".txt,.pdf,.png,.jpg,.jpeg,.webp"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full gap-2 border-slate-800 text-slate-400 bg-slate-950/20 hover:bg-slate-800 hover:text-slate-200"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                  >
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {uploadedFileName ? `Re-upload File` : `Upload Syllabus File`}
                  </Button>
                </div>
                {uploadedFileName && (
                  <p className="text-[10px] text-slate-500 font-mono text-center truncate">
                    Loaded: {uploadedFileName}
                  </p>
                )}
              </div>

              {/* Custom Breakdown configuration */}
              <div className="pt-3 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-xs font-bold flex items-center gap-1.5 cursor-pointer text-slate-300">
                      <Layers className="h-3.5 w-3.5 text-primary" />
                      Detailed Marks Breakdown
                    </Label>
                    <p className="text-[10px] text-slate-400">Configure count per score level</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={enableCustomBreakdown}
                    onChange={(e) => setEnableCustomBreakdown(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-850 text-primary accent-primary cursor-pointer"
                  />
                </div>

                {enableCustomBreakdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-slate-950 rounded-xl space-y-3 border border-slate-850"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label htmlFor="cnt-1m" className="text-[10px] font-semibold text-slate-400">1-Mark Questions</Label>
                        <Input
                          id="cnt-1m"
                          type="number"
                          value={count1m}
                          onChange={(e) => setCount1m(e.target.value)}
                          className="h-8 text-xs bg-slate-900 border-slate-800 text-slate-100"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="cnt-2m" className="text-[10px] font-semibold text-slate-400">2-Mark Questions</Label>
                        <Input
                          id="cnt-2m"
                          type="number"
                          value={count2m}
                          onChange={(e) => setCount2m(e.target.value)}
                          className="h-8 text-xs bg-slate-900 border-slate-800 text-slate-100"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="cnt-3m" className="text-[10px] font-semibold text-slate-400">3-Mark Questions</Label>
                        <Input
                          id="cnt-3m"
                          type="number"
                          value={count3m}
                          onChange={(e) => setCount3m(e.target.value)}
                          className="h-8 text-xs bg-slate-900 border-slate-800 text-slate-100"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="cnt-5m" className="text-[10px] font-semibold text-slate-400">5-Mark Questions</Label>
                        <Input
                          id="cnt-5m"
                          type="number"
                          value={count5m}
                          onChange={(e) => setCount5m(e.target.value)}
                          className="h-8 text-xs bg-slate-900 border-slate-800 text-slate-100"
                        />
                      </div>
                    </div>
                    <div className="p-2 rounded bg-primary/10 flex items-center justify-between text-xs font-semibold text-primary">
                      <span>{totalQuestionCount} Questions</span>
                      <Badge variant="info" className="text-[10px] font-bold">{breakdownTotalMarks} Marks</Badge>
                    </div>
                  </motion.div>
                )}
              </div>

              <Button
                id="generate-paper-btn"
                variant="gradient"
                className="w-full btn-glow gap-2 mt-2 h-11"
                onClick={handleGenerate}
                disabled={generating || validationWarnings.some(w => w.startsWith("Error"))}
              >
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Assembling Exam Paper...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Exam Paper
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Side: Interactive Paper Viewer */}
        <div className="lg:col-span-8 space-y-4">
          {!paper ? (
            <Card className="text-center py-32 border-dashed border-slate-800 bg-slate-900/10 backdrop-blur no-print">
              <CardContent className="space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
                  <FileText className="h-8 w-8 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-xl font-bold font-heading text-slate-200">System Ready</h3>
                  <p className="text-sm text-slate-400 max-w-sm mx-auto mt-1">
                    Select your parameters on the left and trigger generation. Fallbacks are loaded if API key limits are reached.
                  </p>
                </div>
                <Button variant="outline" onClick={handleGenerate} className="gap-2 border-slate-800 hover:bg-slate-850">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Quick Generate Sample
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              
              {/* Difficulty & Bloom's Analytics card */}
              {paper.difficultyAnalysis && (
                <Card className="border-slate-800 bg-slate-900/20 backdrop-blur no-print">
                  <CardHeader className="py-3.5">
                    <CardTitle className="text-xs uppercase tracking-wider text-slate-400">Paper Difficulty & Syllabus Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-slate-400">
                          <span>Easy Questions</span>
                          <span className="text-green-400">{paper.difficultyAnalysis.easyPercentage}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-green-500 rounded-full" style={{ width: `${paper.difficultyAnalysis.easyPercentage}%` }} />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-slate-400">
                          <span>Medium Questions</span>
                          <span className="text-amber-400">{paper.difficultyAnalysis.mediumPercentage}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-500 rounded-full" style={{ width: `${paper.difficultyAnalysis.mediumPercentage}%` }} />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-slate-400">
                          <span>Hard Questions</span>
                          <span className="text-red-400">{paper.difficultyAnalysis.hardPercentage}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-red-500 rounded-full" style={{ width: `${paper.difficultyAnalysis.hardPercentage}%` }} />
                        </div>
                      </div>
                    </div>
                    <Separator className="bg-slate-800" />
                    <p className="text-xs text-slate-400 italic">
                      💡 {paper.difficultyAnalysis.summary}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Printable Question Paper Frame */}
              <motion.div
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                className="printable-paper bg-white text-slate-900 border border-slate-300 rounded-2xl shadow-xl p-8 md:p-12 space-y-8"
              >
                
                {/* 1. Official Cover Page / Header */}
                <div className="border-b-2 border-slate-900 pb-6 space-y-4">
                  <div className="text-center space-y-1">
                    <p className="text-xs font-black tracking-widest uppercase text-slate-500">
                      {paper.institution}
                    </p>
                    {paper.coverPage && (
                      <p className="text-[10px] font-bold text-slate-500 font-mono">
                        SESSION: {paper.coverPage.session.toUpperCase()} | {paper.coverPage.semesterOrTerm.toUpperCase()}
                      </p>
                    )}
                    <h2 className="text-2xl font-extrabold uppercase tracking-wide font-heading text-slate-900">
                      {paper.title}
                    </h2>
                  </div>

                  {/* Candidate Details (Real exam pattern) */}
                  <div className="grid grid-cols-2 gap-4 p-3 border border-slate-300 rounded-lg text-xs font-mono bg-slate-50">
                    <div>
                      <span className="font-bold text-slate-700">CANDIDATE ROLL NO:</span>
                      <span className="text-slate-400 ml-1">_________________________</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">CANDIDATE NAME:</span>
                      <span className="text-slate-400 ml-1">_________________________</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between text-xs font-bold pt-2.5 text-slate-800 border-t border-slate-300">
                    <span>SUBJECT: {paper.subject.toUpperCase()}</span>
                    {paper.coverPage?.examCode && <span>CODE: {paper.coverPage.examCode}</span>}
                    <span>CLASS: {paper.grade.toUpperCase()}</span>
                    <span>MAX MARKS: {paper.totalMarks}</span>
                    <span>DURATION: {paper.duration}</span>
                  </div>
                </div>

                {/* 2. Instructions */}
                <div className="bg-slate-50 border border-slate-300 rounded-xl p-4 text-xs space-y-1.5 text-slate-800">
                  <p className="font-bold uppercase tracking-wider text-slate-900">General Instructions:</p>
                  <ol className="list-decimal list-inside space-y-1 pl-1 font-medium">
                    {paper.generalInstructions.map((inst, i) => (
                      <li key={i}>{inst}</li>
                    ))}
                  </ol>
                </div>

                {/* 3. Sections & Questions list */}
                <div className="space-y-8 pt-2">
                  {paper.sections.map((section, idx) => (
                    <div key={idx} className="space-y-4">
                      
                      {/* Section Title Banner */}
                      <div className="text-center bg-slate-100 py-2.5 border-y border-slate-400">
                        <h3 className="font-extrabold text-sm tracking-wider font-heading text-slate-900">
                          {section.title}
                        </h3>
                        <p className="text-xs italic text-slate-600 font-semibold">{section.instructions}</p>
                      </div>

                      {/* Questions list */}
                      <div className="space-y-5">
                        {section.questions.map((q) => (
                          <div key={q.id} className="space-y-2 text-sm leading-relaxed">
                            <div className="flex justify-between items-start gap-4">
                              <div className="flex gap-2">
                                <span className="font-bold text-slate-900">{q.number}.</span>
                                <span className="whitespace-pre-line text-slate-900 font-medium">
                                  {q.text}
                                </span>
                              </div>
                              <span className="font-bold text-slate-900 whitespace-nowrap">
                                [{q.marks} {q.marks === 1 ? "Mark" : "Marks"}]
                              </span>
                            </div>

                            {/* MCQ Choices grid */}
                            {q.options && q.options.length > 0 && (
                              <div className="grid grid-cols-2 gap-2 pl-6 pt-1 text-xs">
                                {q.options.map((opt, oi) => (
                                  <div key={oi} className="text-slate-800 font-mono font-medium">
                                    {opt}
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Bloom's Taxonomy Indicator & Answer keys */}
                            <div className="flex flex-wrap items-center gap-2 pl-6 pt-1 no-print">
                              {q.bloomsTaxonomy && (
                                <Badge variant="outline" className="text-[10px] font-semibold border-slate-300 text-slate-500 py-0.5 bg-slate-50">
                                  Bloom: {q.bloomsTaxonomy} ({q.bloomsLevel || "L1"})
                                </Badge>
                              )}
                            </div>

                            {/* Answer key overlay */}
                            {showAnswerKey && q.answerKey && (
                              <AnimatePresence>
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  className="ml-6 mt-2 p-3.5 rounded-lg bg-green-50 border border-green-300 text-xs space-y-1 text-green-950 no-print"
                                >
                                  <p className="font-bold text-green-800 flex items-center gap-1">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-green-600" /> Answer Key & Steps Criteria:
                                  </p>
                                  <p className="font-mono whitespace-pre-line leading-relaxed">{q.answerKey}</p>
                                  {q.explanation && (
                                    <p className="text-green-700 italic pt-1">Pedagogical Note: {q.explanation}</p>
                                  )}
                                </motion.div>
                              </AnimatePresence>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Cover Page Footer */}
                <div className="text-center pt-8 border-t border-slate-350 text-xs text-slate-500 tracking-widest font-mono">
                  *** END OF QUESTION PAPER ***
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

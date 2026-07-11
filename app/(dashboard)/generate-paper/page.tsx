"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
  RotateCcw,
  Clock,
  Award,
  Sliders,
  Layers,
  Key,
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
}

interface Section {
  title: string;
  instructions: string;
  questions: Question[];
}

interface QuestionPaperData {
  title: string;
  institution: string;
  subject: string;
  grade: string;
  duration: string;
  totalMarks: number;
  generalInstructions: string[];
  sections: Section[];
}

const subjects = [
  // Computer Science & Engineering (CSE)
  "Data Structures & Algorithms (DSA)",
  "Database Management Systems (DBMS)",
  "Operating Systems (OS)",
  "Computer Networks (CN)",
  "Computer Organization & Architecture (COA)",
  "Software Engineering",
  "Object Oriented Programming (Java/C++)",
  "Theory of Computation (TOC)",
  "Compiler Design",
  "Artificial Intelligence & Machine Learning",
  "Cyber Security & Cryptography",
  "Web Development & Full Stack",
  "System Design",
  // School & General Science
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Computer Science (General)",
  // Commerce & Humanities
  "Economics",
  "History",
  "Geography",
  "Political Science",
];

const grades = [
  "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12", "Undergraduate"
];

const difficulties = ["Easy", "Medium", "Hard"];
const marksOptions = [25, 50, 75, 100];
const durations = ["60 Minutes", "90 Minutes", "120 Minutes", "180 Minutes"];

export default function GeneratePaperPage() {
  const [subject, setSubject] = useState("Data Structures & Algorithms (DSA)");
  const [grade, setGrade] = useState("Grade 12");
  const [difficulty, setDifficulty] = useState("Medium");
  const [paperType, setPaperType] = useState<"objective" | "subjective" | "mixed">("mixed");
  const [totalMarks, setTotalMarks] = useState("50");
  const [duration, setDuration] = useState("90 Minutes");
  const [topics, setTopics] = useState("");
  const [institution, setInstitution] = useState("SCRIPTIQ ACADEMY / BOARD EXAMINATION");

  // Custom Question Count & Marks Breakdown
  const [enableCustomBreakdown, setEnableCustomBreakdown] = useState(false);
  const [count1m, setCount1m] = useState("5");
  const [count2m, setCount2m] = useState("5");
  const [count3m, setCount3m] = useState("3");
  const [count5m, setCount5m] = useState("2");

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

  const [generating, setGenerating] = useState(false);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [paper, setPaper] = useState<QuestionPaperData | null>(null);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const parsedMarks = enableCustomBreakdown ? breakdownTotalMarks : parseInt(totalMarks) || 50;
      const res = await fetch("/api/generate-paper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          grade,
          difficulty,
          paperType,
          totalMarks: parsedMarks,
          duration,
          topics,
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

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Page Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="no-print">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-3xl font-bold font-heading">AI Question Paper Generator</h1>
              <Badge variant="info" className="text-xs">
                PDF Export
              </Badge>
            </div>
            <p className="text-muted-foreground">
              Instantly generate board-standard examination question papers with marking schemes
            </p>
          </div>

          {paper && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAnswerKey(!showAnswerKey)}
                className="gap-2"
                id="toggle-answers-btn"
              >
                {showAnswerKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {showAnswerKey ? "Hide Answer Key" : "Show Answer Key"}
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadPaperAnswerKey(paper)}
                className="gap-2 border-green-500/40 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/40"
                id="download-answer-key-btn"
              >
                <Key className="h-4 w-4" />
                Download Answer Key
              </Button>

              <Button
                variant="gradient"
                size="sm"
                onClick={handlePrint}
                className="btn-glow gap-2"
                id="export-pdf-btn"
              >
                <Download className="h-4 w-4" />
                Export / Print PDF
              </Button>
            </div>
          )}
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Configuration Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-4 space-y-4 no-print"
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Sliders className="h-4 w-4 text-primary" />
                Paper Configuration
              </CardTitle>
              <CardDescription>Configure exam syllabus and rules</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Institution */}
              <div className="space-y-1.5">
                <Label htmlFor="institution-input">School / Institution Name</Label>
                <Input
                  id="institution-input"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="e.g. Delhi Public School"
                />
              </div>

              {/* Subject */}
              <div className="space-y-1.5">
                <Label htmlFor="paper-subject">Subject</Label>
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger id="paper-subject">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Grade */}
              <div className="space-y-1.5">
                <Label htmlFor="paper-grade">Grade / Level</Label>
                <Select value={grade} onValueChange={setGrade}>
                  <SelectTrigger id="paper-grade">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {grades.map((g) => (
                      <SelectItem key={g} value={g}>{g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Paper Format (Objective vs Subjective vs Mixed) */}
              <div className="space-y-1.5">
                <Label>Paper Format / Type</Label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "objective", label: "Objective", desc: "MCQs Only" },
                    { id: "subjective", label: "Subjective", desc: "Descriptive" },
                    { id: "mixed", label: "Mixed", desc: "MCQ + Theory" },
                  ].map((type) => {
                    const active = paperType === type.id;
                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setPaperType(type.id as any)}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          active
                            ? "border-primary bg-primary/10 text-primary font-semibold shadow-sm"
                            : "border-border hover:border-primary/50 text-muted-foreground"
                        }`}
                      >
                        <p className="text-xs font-bold leading-tight">{type.label}</p>
                        <p className="text-[10px] opacity-75 mt-0.5">{type.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Difficulty & Marks */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="paper-difficulty">Difficulty</Label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger id="paper-difficulty">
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
                  <Label htmlFor="paper-marks">Total Marks</Label>
                  <Input
                    id="paper-marks"
                    type="number"
                    min="5"
                    max="200"
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(e.target.value)}
                    placeholder="e.g. 50"
                  />
                </div>
              </div>

              {/* Quick Marks Presets */}
              <div className="flex items-center gap-1.5 pt-0.5">
                <span className="text-xs text-muted-foreground font-medium">Quick Marks:</span>
                {[10, 25, 50, 75, 100].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setTotalMarks(m.toString());
                      setEnableCustomBreakdown(false);
                    }}
                    className={`px-2 py-0.5 rounded-md text-xs font-medium transition-colors ${
                      !enableCustomBreakdown && totalMarks === m.toString()
                        ? "bg-primary text-primary-foreground font-bold"
                        : "bg-muted text-muted-foreground hover:bg-accent"
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>

              {/* Custom Question Count & Marks Breakdown */}
              <div className="pt-3 border-t border-border space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                      <Layers className="h-3.5 w-3.5 text-primary" />
                      Custom Question Breakdown
                    </Label>
                    <p className="text-[11px] text-muted-foreground">
                      Set exact question count of each mark tier
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    id="enable-breakdown-checkbox"
                    checked={enableCustomBreakdown}
                    onChange={(e) => setEnableCustomBreakdown(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary accent-primary cursor-pointer"
                  />
                </div>

                {enableCustomBreakdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-muted/40 rounded-xl space-y-3 border border-border"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label htmlFor="cnt-1m" className="text-[11px] font-semibold text-muted-foreground">1-Mark MCQs</Label>
                        <Input
                          id="cnt-1m"
                          type="number"
                          min="0"
                          max="50"
                          value={count1m}
                          onChange={(e) => setCount1m(e.target.value)}
                          className="h-8 text-xs bg-background"
                          placeholder="e.g. 5"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="cnt-2m" className="text-[11px] font-semibold text-muted-foreground">2-Mark Questions</Label>
                        <Input
                          id="cnt-2m"
                          type="number"
                          min="0"
                          max="30"
                          value={count2m}
                          onChange={(e) => setCount2m(e.target.value)}
                          className="h-8 text-xs bg-background"
                          placeholder="e.g. 5"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="cnt-3m" className="text-[11px] font-semibold text-muted-foreground">3-Mark Questions</Label>
                        <Input
                          id="cnt-3m"
                          type="number"
                          min="0"
                          max="20"
                          value={count3m}
                          onChange={(e) => setCount3m(e.target.value)}
                          className="h-8 text-xs bg-background"
                          placeholder="e.g. 3"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="cnt-5m" className="text-[11px] font-semibold text-muted-foreground">5-Mark Questions</Label>
                        <Input
                          id="cnt-5m"
                          type="number"
                          min="0"
                          max="15"
                          value={count5m}
                          onChange={(e) => setCount5m(e.target.value)}
                          className="h-8 text-xs bg-background"
                          placeholder="e.g. 2"
                        />
                      </div>
                    </div>

                    <div className="p-2 bg-primary/10 rounded-lg flex items-center justify-between text-xs font-semibold text-primary">
                      <span>{totalQuestionCount} Total Questions</span>
                      <Badge variant="info" className="text-[10px] font-bold">{breakdownTotalMarks} Total Marks</Badge>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Duration */}
              <div className="space-y-1.5">
                <Label htmlFor="paper-duration">Exam Duration</Label>
                <Select value={duration} onValueChange={setDuration}>
                  <SelectTrigger id="paper-duration">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {durations.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Topics */}
              <div className="space-y-1.5">
                <Label htmlFor="paper-topics">Chapters / Topics (Optional)</Label>
                <Input
                  id="paper-topics"
                  placeholder="e.g. Integration, Matrices, Probability"
                  value={topics}
                  onChange={(e) => setTopics(e.target.value)}
                />
              </div>

              <Button
                id="generate-paper-btn"
                variant="gradient"
                className="w-full btn-glow gap-2 mt-2"
                size="lg"
                onClick={handleGenerate}
                disabled={generating}
              >
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating Paper...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Paper with AI
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Paper Preview / Document View */}
        <div className="lg:col-span-8">
          {!paper ? (
            <Card className="text-center py-20 border-dashed no-print">
              <CardContent className="space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
                  <FileText className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold font-heading">Ready to Generate Question Paper</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mx-auto mt-1">
                    Select your subject, grade, and marks, then click &ldquo;Generate Paper with AI&rdquo; to create a printable board exam.
                  </p>
                </div>
                <Button variant="outline" onClick={handleGenerate} className="gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Generate Sample Paper
                </Button>
              </CardContent>
            </Card>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="printable-paper bg-white text-slate-900 border border-slate-300 rounded-2xl shadow-xl p-8 md:p-12 space-y-6"
            >
              {/* Official Board Exam Header */}
              <div className="text-center border-b-2 border-slate-900 pb-6 space-y-2">
                <p className="text-xs font-bold tracking-widest uppercase text-slate-600">
                  {paper.institution}
                </p>
                <h2 className="text-2xl font-bold uppercase tracking-wide font-heading">
                  {paper.title}
                </h2>
                <div className="flex flex-wrap items-center justify-between text-sm font-semibold pt-2 text-slate-800 border-t border-slate-300">
                  <span>SUBJECT: {paper.subject.toUpperCase()}</span>
                  <span>CLASS: {paper.grade.toUpperCase()}</span>
                  <span>MAX MARKS: {paper.totalMarks}</span>
                  <span>TIME: {paper.duration}</span>
                </div>
              </div>

              {/* General Instructions */}
              <div className="bg-slate-50 border border-slate-300 rounded-xl p-4 text-xs space-y-1.5 text-slate-800">
                <p className="font-bold uppercase tracking-wider text-slate-900">General Instructions:</p>
                <ol className="list-decimal list-inside space-y-1 pl-1">
                  {paper.generalInstructions.map((inst, i) => (
                    <li key={i}>{inst}</li>
                  ))}
                </ol>
              </div>

              {/* Sections & Questions */}
              <div className="space-y-8 pt-2">
                {paper.sections.map((section, idx) => (
                  <div key={idx} className="space-y-4">
                    {/* Section Header */}
                    <div className="text-center bg-slate-100 py-2 border-y border-slate-400">
                      <h3 className="font-bold text-sm tracking-wider font-heading text-slate-900">
                        {section.title}
                      </h3>
                      <p className="text-xs italic text-slate-600">{section.instructions}</p>
                    </div>

                    {/* Questions */}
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

                          {/* MCQ Options */}
                          {q.options && q.options.length > 0 && (
                            <div className="grid grid-cols-2 gap-2 pl-6 pt-1 text-xs">
                              {q.options.map((opt, oi) => (
                                <div key={oi} className="text-slate-800 font-mono">
                                  {opt}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Answer Key Overlay */}
                          {showAnswerKey && q.answerKey && (
                            <AnimatePresence>
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                className="ml-6 mt-2 p-3 rounded-lg bg-green-50 border border-green-300 text-xs space-y-1 text-green-950 no-print"
                              >
                                <p className="font-bold text-green-800 flex items-center gap-1">
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Answer Key & Solution:
                                </p>
                                <p className="font-mono">{q.answerKey}</p>
                                {q.explanation && (
                                  <p className="text-green-700 italic">Note: {q.explanation}</p>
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

              {/* Printable Footer */}
              <div className="text-center pt-8 border-t border-slate-300 text-xs text-slate-500 tracking-widest font-mono">
                *** END OF QUESTION PAPER ***
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

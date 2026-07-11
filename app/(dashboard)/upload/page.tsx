"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Upload,
  FileText,
  ImageIcon,
  X,
  CheckCircle2,
  Loader2,
  Sparkles,
  AlertCircle,
  Brain,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useEvaluationStore, computeGrade } from "@/lib/evaluation-store";

type UploadStatus = "idle" | "uploading" | "ocr" | "evaluating" | "complete" | "error";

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
  "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10",
  "Grade 11", "Grade 12", "Undergraduate", "Postgraduate"
];

const examTypes = ["MCQ", "Descriptive", "Mixed"];

const statusSteps = [
  { status: "uploading", label: "Uploading file...", icon: Upload, progress: 25 },
  { status: "ocr", label: "Extracting text (OCR)...", icon: Eye, progress: 50 },
  { status: "evaluating", label: "AI evaluating answers...", icon: Brain, progress: 80 },
  { status: "complete", label: "Evaluation complete!", icon: CheckCircle2, progress: 100 },
];

export default function UploadPage() {
  const router = useRouter();
  const { addEvaluation } = useEvaluationStore();
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [examType, setExamType] = useState("");
  const [totalMarks, setTotalMarks] = useState("100");
  const [currentStep, setCurrentStep] = useState(0);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setStatus("idle");
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp"],
      "application/pdf": [".pdf"],
    },
    maxSize: 10 * 1024 * 1024,
    maxFiles: 1,
  });

  const handleEvaluate = async () => {
    if (!file || !subject || !examType) return;

    const startTime = Date.now();

    const steps = [
      { status: "uploading" as const, delay: 1200, progress: 30 },
      { status: "ocr" as const, delay: 2000, progress: 55 },
      { status: "evaluating" as const, delay: 3500, progress: 85 },
      { status: "complete" as const, delay: 1000, progress: 100 },
    ];

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      setStatus(step.status);
      setCurrentStep(i);
      setProgress(step.progress);
      await new Promise((r) => setTimeout(r, step.delay));
    }

    // Simulate a realistic obtained marks (75–98% of total)
    const total = parseInt(totalMarks, 10) || 100;
    const pct = Math.round(75 + Math.random() * 23);
    const obtained = Math.round((pct / 100) * total);
    const gradeLetter = computeGrade(pct);
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1) + "s";
    const evalId = `eval_${Date.now()}`;

    // Persist to the evaluation store
    addEvaluation({
      id: evalId,
      subject,
      examType,
      grade: grade || undefined,
      totalMarks: total,
      obtainedMarks: obtained,
      percentage: pct,
      gradeLetter,
      status: "COMPLETED",
      fileName: file.name,
      createdAt: new Date().toISOString(),
      processingTime: elapsed,
    });

    // Navigate to result
    setTimeout(() => router.push(`/evaluation/${evalId}`), 800);
  };

  const resetUpload = () => {
    setFile(null);
    setStatus("idle");
    setProgress(0);
    setCurrentStep(0);
  };

  const isProcessing = ["uploading", "ocr", "evaluating"].includes(status);
  const canEvaluate = file && subject && examType && !isProcessing && status !== "complete";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold font-heading">Upload Answer Sheet</h1>
        <p className="text-muted-foreground mt-1">
          Upload your answer sheet and get instant AI-powered evaluation
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Upload area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-3 space-y-6"
        >
          <Card>
            <CardHeader>
              <CardTitle>Upload Answer Sheet</CardTitle>
              <CardDescription>
                PDF, PNG, JPG, or JPEG · Max 10MB · Handwritten & typed supported
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AnimatePresence mode="wait">
                {!file ? (
                  <motion.div
                    key="dropzone"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <div
                      {...getRootProps()}
                      id="file-drop-zone"
                      className={cn(
                        "relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 overflow-hidden",
                        isDragActive
                          ? "border-primary bg-primary/8 scale-[1.01] shadow-lg shadow-primary/10"
                          : "border-border hover:border-primary/50 hover:bg-primary/3"
                      )}
                    >
                      <input {...getInputProps()} id="file-input" />

                      {/* Radar animation */}
                      <div className="relative w-24 h-24 mx-auto mb-6">
                        {/* Pulsing rings */}
                        {[1, 2, 3].map((i) => (
                          <span
                            key={i}
                            className="absolute inset-0 rounded-full border border-primary/30 animate-radar"
                            style={{ animationDelay: `${i * 0.6}s` }}
                          />
                        ))}
                        {/* Center icon */}
                        <div className={cn(
                          "absolute inset-0 flex items-center justify-center rounded-full border-2 transition-all duration-300 z-10",
                          isDragActive
                            ? "border-primary bg-primary text-white shadow-lg shadow-primary/30"
                            : "border-primary/40 bg-primary/10 text-primary"
                        )}>
                          <Upload className="h-8 w-8" />
                        </div>
                      </div>

                      <p className="text-xl font-bold mb-2">
                        {isDragActive ? "Release to upload!" : "Drop your answer sheet here"}
                      </p>
                      <p className="text-sm text-muted-foreground mb-5">
                        or{" "}
                        <span className="text-primary font-semibold underline underline-offset-2">browse files</span>
                      </p>
                      <div className="flex items-center justify-center gap-5 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5 bg-secondary rounded-full px-3 py-1">
                          <FileText className="h-3 w-3" /> PDF
                        </span>
                        <span className="flex items-center gap-1.5 bg-secondary rounded-full px-3 py-1">
                          <ImageIcon className="h-3 w-3" /> PNG / JPG
                        </span>
                        <span className="bg-secondary rounded-full px-3 py-1">Max 10MB</span>
                      </div>
                    </div>

                    {fileRejections.length > 0 && (
                      <div className="mt-3 flex items-center gap-2 text-sm text-destructive bg-destructive/8 rounded-lg px-4 py-2.5">
                        <AlertCircle className="h-4 w-4 flex-shrink-0" />
                        {fileRejections[0].errors[0].message}
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="file-preview"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    {/* File info */}
                    <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-xl border border-primary/20">
                      <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
                        {file.type.includes("pdf") ? (
                          <FileText className="h-6 w-6 text-white" />
                        ) : (
                          <ImageIcon className="h-6 w-6 text-white" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{file.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {(file.size / 1024 / 1024).toFixed(2)} MB ·{" "}
                          {file.type.includes("pdf") ? "PDF" : "Image"}
                        </p>
                      </div>
                      {status === "idle" && (
                        <button
                          onClick={resetUpload}
                          className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-accent transition-colors"
                          id="remove-file-btn"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    {/* Pipeline Processing Visualization */}
                    <AnimatePresence>
                      {isProcessing && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-5 pt-2"
                        >
                          {/* Progress bar */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground font-medium">
                                {statusSteps[currentStep]?.label}
                              </span>
                              <span className="font-bold text-primary">{progress}%</span>
                            </div>
                            <div className="h-2 bg-secondary rounded-full overflow-hidden">
                              <motion.div
                                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-teal-400"
                                style={{ width: `${progress}%` }}
                                transition={{ duration: 0.4 }}
                              />
                            </div>
                          </div>

                          {/* Pipeline nodes */}
                          <div className="relative">
                            {/* Connection line */}
                            <div className="absolute top-6 left-6 right-6 h-0.5 bg-border" />
                            <motion.div
                              className="absolute top-6 left-6 h-0.5 bg-gradient-to-r from-blue-500 to-teal-400"
                              style={{ right: `${100 - progress}%` }}
                              transition={{ duration: 0.4 }}
                            />

                            <div className="relative flex justify-between">
                              {statusSteps.map((step, i) => {
                                const isDone = i < currentStep;
                                const isActive = i === currentStep;
                                return (
                                  <div key={step.status} className="flex flex-col items-center gap-2 z-10">
                                    <div
                                      className={cn(
                                        "w-12 h-12 rounded-full border-2 flex items-center justify-center bg-card transition-all duration-500",
                                        isDone
                                          ? "border-green-500 bg-green-500/10 shadow-lg shadow-green-500/20"
                                          : isActive
                                          ? "border-primary bg-primary/10 shadow-lg shadow-primary/25"
                                          : "border-border"
                                      )}
                                    >
                                      {isDone ? (
                                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                                      ) : isActive ? (
                                        <step.icon className="h-5 w-5 text-primary animate-pulse" />
                                      ) : (
                                        <step.icon className="h-5 w-5 text-muted-foreground/40" />
                                      )}
                                    </div>
                                    <span
                                      className={cn(
                                        "text-[10px] font-medium text-center max-w-[60px] leading-tight",
                                        isDone ? "text-green-600" : isActive ? "text-primary" : "text-muted-foreground/50"
                                      )}
                                    >
                                      {step.label.replace("...", "")}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Complete state */}
                    {status === "complete" && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-6"
                      >
                        <div className="relative inline-flex">
                          <div className="absolute inset-0 bg-green-500/20 rounded-full blur-xl animate-glow-pulse" />
                          <div className="relative w-16 h-16 rounded-full bg-green-500/15 border-2 border-green-500 flex items-center justify-center mx-auto">
                            <CheckCircle2 className="h-8 w-8 text-green-500" />
                          </div>
                        </div>
                        <p className="font-bold text-lg text-green-600 mt-4">Evaluation Complete! 🎉</p>
                        <p className="text-sm text-muted-foreground mt-1">Redirecting to your results...</p>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>

        {/* Settings panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 space-y-4"
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Evaluation Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Exam type */}
              <div className="space-y-1.5">
                <Label htmlFor="exam-type-select">Exam Type *</Label>
                <Select onValueChange={setExamType} disabled={isProcessing}>
                  <SelectTrigger id="exam-type-select">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {examTypes.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Subject */}
              <div className="space-y-1.5">
                <Label htmlFor="subject-select">Subject *</Label>
                <Select onValueChange={setSubject} disabled={isProcessing}>
                  <SelectTrigger id="subject-select">
                    <SelectValue placeholder="Select subject" />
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
                <Label htmlFor="grade-select">Grade / Level</Label>
                <Select onValueChange={setGrade} disabled={isProcessing}>
                  <SelectTrigger id="grade-select">
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
                    {grades.map((g) => (
                      <SelectItem key={g} value={g}>{g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Total marks */}
              <div className="space-y-1.5">
                <Label htmlFor="total-marks-input">Total Marks</Label>
                <Input
                  id="total-marks-input"
                  type="number"
                  min="1"
                  max="1000"
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(e.target.value)}
                  disabled={isProcessing}
                />
              </div>

              {/* Evaluate button */}
              <Button
                id="start-evaluation-btn"
                variant="gradient"
                className="w-full btn-glow gap-2 mt-2"
                size="lg"
                onClick={handleEvaluate}
                disabled={!canEvaluate}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Evaluating...
                  </>
                ) : status === "complete" ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Complete!
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Start AI Evaluation
                  </>
                )}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Uses 1 credit · 9 credits remaining
              </p>
            </CardContent>
          </Card>

          {/* Tips card */}
          <Card className="border-brand-blue/20 bg-brand-blue/5">
            <CardContent className="p-4">
              <p className="text-sm font-semibold text-brand-blue mb-2">💡 Tips for best results</p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Ensure the image is clear and well-lit</li>
                <li>• Upload one answer sheet at a time</li>
                <li>• Include all pages in a single PDF</li>
                <li>• Handwritten text should be legible</li>
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

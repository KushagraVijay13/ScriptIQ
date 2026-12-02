"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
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
  AlertCircle,
  Brain,
  Eye,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useEvaluationStore, computeGrade } from "@/lib/evaluation-store";
import { compressImageForUpload } from "@/lib/image-compress";

type UploadStatus = "idle" | "uploading" | "ocr" | "evaluating" | "complete" | "error";

const subjects = [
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
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Computer Science (General)",
  "Economics",
  "History",
  "Geography",
  "Political Science",
];

const grades = [
  "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10",
  "Grade 11", "Grade 12", "Undergraduate", "Postgraduate",
];

const examTypes = ["MCQ", "Descriptive", "Mixed"];

const statusSteps = [
  { status: "uploading", label: "Uploading script", icon: Upload },
  { status: "ocr", label: "Extracting text", icon: Eye },
  { status: "evaluating", label: "Scoring rubric", icon: Brain },
  { status: "complete", label: "Ready", icon: CheckCircle2 },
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
      "image/*": [".png", ".jpg", ".jpeg", ".webp", ".heic", ".heif"],
      "image/heic": [".heic", ".heif"],
      "image/heif": [".heic", ".heif"],
      "application/pdf": [".pdf"],
    },
    maxSize: 10 * 1024 * 1024,
    maxFiles: 1,
  });

  const handleEvaluate = async () => {
    if (!file) return;

    const startTime = Date.now();
    try {
      setStatus("uploading");
      setCurrentStep(0);
      setProgress(25);

      const uploadFile = await compressImageForUpload(file);

      const formData = new FormData();
      formData.append("file", uploadFile);
      formData.append("subject", subject || "Auto-detect");
      formData.append("grade", grade || "Auto-detect");
      formData.append("examType", examType || "Auto-detect");
      formData.append("totalMarks", totalMarks);

      const uploadRes = await fetch("/api/evaluate/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        const err = await uploadRes.json();
        throw new Error(err.error || "Failed to upload file");
      }

      const uploadData = await uploadRes.json();
      const uploadId = uploadData.uploadId;
      const inlineFile = uploadData.inlineFile;

      setStatus("ocr");
      setCurrentStep(1);
      setProgress(55);

      setStatus("evaluating");
      setCurrentStep(2);
      setProgress(80);

      const processRes = await fetch("/api/evaluate/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uploadId,
          inlineFile,
          fileType: uploadFile.type,
          subject: subject || "Auto-detect",
          grade: grade || "Auto-detect",
          examType: examType || "Auto-detect",
          totalMarks: parseInt(totalMarks, 10) || 100,
          fileName: uploadFile.name,
        }),
      });

      if (!processRes.ok) {
        const err = await processRes.json();
        throw new Error(err.error || "Failed to process evaluation");
      }

      const processData = await processRes.json();
      const evalId = processData.evaluationId;
      const evalResult = processData.result;

      setStatus("complete");
      setCurrentStep(3);
      setProgress(100);

      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1) + "s";

      addEvaluation({
        id: evalId,
        subject: evalResult.detectedSubject || subject || "Auto-detect",
        examType: evalResult.detectedExamType || examType || "Auto-detect",
        grade: evalResult.detectedGrade || grade || undefined,
        totalMarks: evalResult.totalMarks || parseInt(totalMarks, 10) || 100,
        obtainedMarks: evalResult.obtainedMarks || 0,
        percentage: evalResult.percentage || 0,
        gradeLetter: evalResult.grade || computeGrade(evalResult.percentage || 0),
        status: "COMPLETED",
        fileName: file.name,
        createdAt: new Date().toISOString(),
        processingTime: elapsed,
      });

      setTimeout(() => router.push(`/evaluation/${evalId}`), 600);
    } catch (error: any) {
      console.error("Evaluation error:", error);
      setStatus("error");
      alert("Evaluation failed: " + error.message);
    }
  };

  const resetUpload = () => {
    setFile(null);
    setStatus("idle");
    setProgress(0);
    setCurrentStep(0);
  };

  const isProcessing = ["uploading", "ocr", "evaluating"].includes(status);
  const canEvaluate = file && !isProcessing && status !== "complete";

  return (
    <div className="w-full max-w-[1440px] mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold font-heading tracking-tight">
          Evaluate Answer Script
        </h1>
        <p className="text-muted-foreground mt-1 text-base">
          Upload a scanned answer sheet or PDF for rubric grading and step-by-step feedback.
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Answer Sheet File</CardTitle>
              <CardDescription>
                Supports PDF, PNG, JPG, JPEG, and WEBP up to 10 MB.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!file ? (
                <div>
                    <div
                      {...getRootProps()}
                      id="file-drop-zone"
                      className={cn(
                        "border border-dashed rounded-xl p-6 sm:p-10 text-center cursor-pointer transition-colors",
                        isDragActive
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50 hover:bg-secondary/35"
                      )}
                    >
                      <input {...getInputProps()} id="file-input" />
                      <div className="w-12 h-12 rounded-xl border border-border bg-secondary flex items-center justify-center mx-auto mb-4 text-primary">
                        <Upload className="h-5 w-5" />
                      </div>
                      <p className="text-base font-semibold text-foreground mb-1">
                        {isDragActive ? "Drop file to attach" : "Drop answer sheet here, or browse"}
                      </p>
                      <p className="text-xs text-muted-foreground mb-5">
                        Handwritten and typed scripts are automatically transcribed.
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono text-muted-foreground">
                      <span className="border border-border bg-card rounded-md px-2.5 py-1 inline-flex items-center gap-1.5">
                        <FileText className="h-3 w-3" /> PDF
                      </span>
                      <span className="border border-border bg-card rounded-md px-2.5 py-1 inline-flex items-center gap-1.5">
                        <ImageIcon className="h-3 w-3" /> PNG / JPG
                      </span>
                      <span className="border border-border bg-card rounded-md px-2.5 py-1">
                        MAX 10 MB
                      </span>
                    </div>
                  </div>

                  {fileRejections.length > 0 && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3.5 py-2.5">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{fileRejections[0].errors[0].message}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-center gap-3.5 p-4 bg-secondary/40 rounded-xl border border-border">
                    <div className="w-10 h-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                      {file.type.includes("pdf") ? (
                        <FileText className="h-5 w-5" />
                      ) : (
                        <ImageIcon className="h-5 w-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate text-foreground">{file.name}</p>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">
                        {(file.size / 1024 / 1024).toFixed(2)} MB ·{" "}
                        {file.type.includes("pdf") ? "PDF Document" : "Image File"}
                      </p>
                    </div>
                    {status === "idle" && (
                      <button
                        type="button"
                        onClick={resetUpload}
                        className="text-muted-foreground hover:text-foreground p-1.5 rounded-lg hover:bg-accent transition-colors"
                        id="remove-file-btn"
                        aria-label="Remove file"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {isProcessing && (
                    <div className="space-y-4 pt-1">
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground font-medium">
                            {statusSteps[currentStep]?.label}...
                          </span>
                          <span className="font-mono font-semibold text-primary tabular-nums">
                            {progress}%
                          </span>
                        </div>
                        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                        {statusSteps.map((step, i) => {
                          const isDone = i < currentStep;
                          const isActive = i === currentStep;
                          return (
                            <div
                              key={step.status}
                              className={cn(
                                "rounded-lg border p-2.5 text-center transition-colors",
                                isDone
                                  ? "border-emerald-500/30 bg-emerald-500/10"
                                  : isActive
                                    ? "border-primary/40 bg-primary/5"
                                    : "border-border bg-card"
                              )}
                            >
                              <step.icon
                                className={cn(
                                  "h-4 w-4 mx-auto mb-1",
                                  isDone
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : isActive
                                      ? "text-primary"
                                      : "text-muted-foreground/50"
                                )}
                              />
                              <p className="text-[11px] font-medium text-foreground truncate">
                                {step.label}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {status === "complete" && (
                    <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-6 text-center">
                      <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400 mx-auto mb-2" />
                      <p className="font-semibold text-sm text-foreground">
                        Evaluation complete
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Opening scorecard report...
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-4 border-b border-border">
              <CardTitle className="text-base">Rubric Parameters</CardTitle>
              <CardDescription>Leave fields blank to auto-detect from script</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5 min-w-0">
                  <Label htmlFor="exam-type-select" className="text-xs">Exam Type</Label>
                  <Select onValueChange={(val) => setExamType(val === "auto" ? "" : val)} disabled={isProcessing} defaultValue="auto">
                    <SelectTrigger id="exam-type-select" className="h-9 text-xs">
                      <SelectValue placeholder="Auto-detect" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto-detect</SelectItem>
                      {examTypes.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="grade-select" className="text-xs">Grade / Tier</Label>
                  <Select onValueChange={(val) => setGrade(val === "auto" ? "" : val)} disabled={isProcessing} defaultValue="auto">
                    <SelectTrigger id="grade-select" className="h-9 text-xs">
                      <SelectValue placeholder="Auto-detect" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto-detect</SelectItem>
                      {grades.map((g) => (
                        <SelectItem key={g} value={g}>{g}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="subject-select" className="text-xs">Subject</Label>
                <Select onValueChange={(val) => setSubject(val === "auto" ? "" : val)} disabled={isProcessing} defaultValue="auto">
                  <SelectTrigger id="subject-select" className="h-9 text-xs">
                    <SelectValue placeholder="Auto-detect" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto-detect from script</SelectItem>
                    {subjects.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="total-marks-input" className="text-xs">Maximum Marks</Label>
                <Input
                  id="total-marks-input"
                  type="number"
                  min="1"
                  max="1000"
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(e.target.value)}
                  disabled={isProcessing}
                  className="h-9 text-xs font-mono"
                />
              </div>

              <Button
                id="start-evaluation-btn"
                className="w-full gap-2 mt-2"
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
                    Complete
                  </>
                ) : (
                  <>
                    Run Evaluation
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 space-y-2">
              <p className="text-xs font-mono uppercase tracking-wider font-semibold text-foreground">
                Scan Guidelines
              </p>
              <ul className="text-xs text-muted-foreground space-y-1.5 leading-relaxed">
                <li>Use bright, even lighting without harsh shadows.</li>
                <li>Combine multi-page answers into a single PDF when possible.</li>
                <li>Keep question numbers clearly visible on the left margin.</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

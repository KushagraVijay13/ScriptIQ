"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, FileCheck2, FileText, BookOpen, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

const CAPABILITIES = [
  { label: "Handwritten & PDF OCR", icon: FileCheck2 },
  { label: "Step-Mark Rubrics", icon: CheckCircle2 },
  { label: "Exam Paper Authoring", icon: FileText },
  { label: "Bloom's & Topic Analytics", icon: BarChart3 },
];

const RUBRIC_ITEMS = [
  {
    q: "Q1 · Quadratic Discriminant",
    note: "Correct roots & factored verification shown.",
    marks: "4 / 4",
    status: "full",
  },
  {
    q: "Q2 · Definite Integral Limits",
    note: "Antiderivative accurate; missing upper-bound substitution.",
    marks: "3.5 / 5",
    status: "partial",
  },
  {
    q: "Q3 · Conditional Probability",
    note: "Bayes formulation and numerical simplification verified.",
    marks: "5 / 5",
    status: "full",
  },
];

const PAPER_SECTIONS = [
  { sec: "Section A", desc: "5 Objective MCQs · Bloom L1–L2", marks: "5 Marks" },
  { sec: "Section B", desc: "4 Analytical Short Answers · Bloom L3–L4", marks: "16 Marks" },
  { sec: "Section C", desc: "3 Long Problem Solving · Bloom L4–L5", marks: "29 Marks" },
];

export function Hero() {
  const [previewTab, setPreviewTab] = useState<"evaluation" | "paper">("evaluation");

  return (
    <section className="relative pt-28 pb-20 lg:pt-32 lg:pb-24 overflow-hidden">

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              Examination Evaluation &amp; Paper Studio
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.08] font-heading text-foreground">
                Grade answer scripts with{" "}
                <span className="font-serif italic font-normal text-primary">
                  examiner precision.
                </span>
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
                Upload handwritten or typed answer sheets for step-by-step rubric grading, or compose print-ready question papers with balanced Bloom&apos;s taxonomy and complete answer keys in seconds.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link href="/signup">
                <Button size="lg" className="gap-2 px-6">
                  Start evaluating free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="px-6">
                  Sign in to workspace
                </Button>
              </Link>
            </div>

            {/* Capability Strip */}
            <div className="grid grid-cols-2 gap-3 pt-2 max-w-lg">
              {CAPABILITIES.map((cap) => (
                <div
                  key={cap.label}
                  className="flex items-center gap-2.5 text-xs font-medium text-muted-foreground"
                >
                  <div className="w-7 h-7 rounded-md border border-border bg-card flex items-center justify-center text-primary shrink-0">
                    <cap.icon className="h-3.5 w-3.5" />
                  </div>
                  <span>{cap.label}</span>
                </div>
              ))}
            </div>

            {/* Institutional Trust Line */}
            <div className="pt-4 border-t border-border flex flex-wrap items-center gap-x-8 gap-y-2 text-xs text-muted-foreground">
              <div>
                <span className="font-mono font-semibold text-foreground tabular-nums">50,000+</span>{" "}
                scripts evaluated
              </div>
              <div>
                <span className="font-mono font-semibold text-foreground tabular-nums">500+</span>{" "}
                schools &amp; coaching centers
              </div>
              <div>
                <span className="font-mono font-semibold text-foreground tabular-nums">99.2%</span>{" "}
                rubric agreement
              </div>
            </div>
          </div>

          {/* Right Authentic Workspace Inspection Card */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-border bg-card shadow-elevated overflow-hidden">
              {/* Inspector Header */}
              <div className="px-5 py-3.5 border-b border-border bg-secondary/40 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span className="font-mono text-xs font-medium text-foreground">
                    CBSE · Mathematics · Grade 10
                  </span>
                </div>

                <div className="inline-flex rounded-lg border border-border bg-card p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewTab("evaluation")}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-medium transition-colors",
                      previewTab === "evaluation"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Script Rubric
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab("paper")}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-medium transition-colors",
                      previewTab === "paper"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Paper Studio
                  </button>
                </div>
              </div>

              {previewTab === "evaluation" ? (
                <div className="p-5 sm:p-6 space-y-5">
                  {/* Scorecard Summary */}
                  <div className="flex items-center justify-between gap-4 pb-5 border-b border-border">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                        Evaluated Script #0418
                      </p>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-3xl font-bold font-heading tabular-nums text-foreground">
                          87.5
                        </span>
                        <span className="text-sm text-muted-foreground font-mono">/ 100</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        Grade A · Distinction
                      </span>
                      <p className="text-[11px] text-muted-foreground mt-1.5 font-mono">
                        18 / 20 steps verified
                      </p>
                    </div>
                  </div>

                  {/* Step-Mark Breakdown Rows */}
                  <div className="space-y-3">
                    {RUBRIC_ITEMS.map((item) => (
                      <div
                        key={item.q}
                        className="rounded-lg border border-border bg-background/60 p-3.5 flex items-start justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <p className="text-xs font-semibold text-foreground">{item.q}</p>
                          <p className="text-xs text-muted-foreground leading-relaxed">{item.note}</p>
                        </div>
                        <span
                          className={cn(
                            "font-mono text-xs font-semibold px-2 py-1 rounded-md border shrink-0 tabular-nums",
                            item.status === "full"
                              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                              : "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                          )}
                        >
                          {item.marks}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Examiner Summary Note */}
                  <div className="rounded-lg border border-primary/15 bg-primary/5 px-4 py-3 text-xs text-foreground flex items-center justify-between gap-3">
                    <span>
                      <strong className="font-semibold">Examiner Focus:</strong> Review definite integral boundary substitutions before final submission.
                    </span>
                    <span className="font-mono text-[11px] text-primary shrink-0">Ready</span>
                  </div>
                </div>
              ) : (
                <div className="p-5 sm:p-6 space-y-5">
                  <div className="border-b border-border pb-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                        Generated Examination Blueprint
                      </p>
                      <h3 className="font-serif text-xl font-medium text-foreground mt-1">
                        Secondary School Mathematics — Set B
                      </h3>
                    </div>
                    <span className="font-mono text-xs border border-border rounded-md px-2.5 py-1 bg-secondary text-secondary-foreground tabular-nums">
                      50 Marks · 90m
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {PAPER_SECTIONS.map((row) => (
                      <div
                        key={row.sec}
                        className="rounded-lg border border-border bg-background/60 px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs font-semibold text-foreground">{row.sec}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{row.desc}</p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                          {row.marks}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-lg border border-border bg-secondary/50 px-4 py-3 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      Includes marking scheme, step keys &amp; print-formatted layout
                    </span>
                    <span className="font-mono font-medium text-foreground">PDF / Print</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

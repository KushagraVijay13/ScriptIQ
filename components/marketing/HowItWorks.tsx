"use client";

import { Upload, ScanText, FileBarChart2 } from "lucide-react";

const steps = [
  {
    step: "01",
    icon: Upload,
    title: "Upload Script or Syllabus",
    description:
      "Drop a PDF, scanned photo, or handwritten answer sheet up to 10 MB, and specify subject, grade level, and maximum marks.",
  },
  {
    step: "02",
    icon: ScanText,
    title: "OCR & Rubric Evaluation",
    description:
      "Handwriting and equations are parsed cleanly and checked against standard subject rubrics for concept accuracy and working steps.",
  },
  {
    step: "03",
    icon: FileBarChart2,
    title: "Review Marks & Insights",
    description:
      "Inspect question-by-question marks, missed concepts, trend charts, and ask follow-up questions in the interactive script review view.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-24 bg-secondary/25 backdrop-blur-[2px] border-y border-border">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-xl">
            <p className="text-xs font-mono uppercase tracking-widest text-primary font-semibold mb-3">
              Workflow
            </p>
            <h2 className="section-title">
              From scanned script to verified scorecard in three steps.
            </h2>
          </div>
          <p className="text-sm text-muted-foreground max-w-sm">
            Designed to fit existing classroom, coaching, and self-study examination workflows without setup friction.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-border bg-card p-6 sm:p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
                  <span className="font-mono text-xs font-semibold tracking-wider text-primary">
                    STEP {item.step}
                  </span>
                  <div className="w-9 h-9 rounded-lg border border-border bg-secondary flex items-center justify-center text-foreground">
                    <item.icon className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold font-heading text-foreground mb-2.5">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

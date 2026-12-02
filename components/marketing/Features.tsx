"use client";

import {
  FileCheck2,
  Upload,
  BarChart3,
  Clock,
  ShieldCheck,
  Award,
  FileText,
  BookOpen,
  MessageSquare,
} from "lucide-react";

const features = [
  {
    icon: FileCheck2,
    title: "Step-by-Step Rubric Grading",
    description:
      "Evaluates handwritten and typed scripts line by line, awarding partial marks for valid intermediate steps and flagging missing concepts.",
    tag: "99.2% rubric match",
  },
  {
    icon: FileText,
    title: "Exam Paper Authoring Studio",
    description:
      "Generate balanced board, university, or competitive question papers with Bloom's taxonomy mapping, custom mark splits, and full answer keys.",
    tag: "Print-ready",
  },
  {
    icon: BarChart3,
    title: "Topic & Mastery Analytics",
    description:
      "Track performance trends across subjects, detect weak chapters early, and inspect score distributions with clean visual telemetry.",
  },
  {
    icon: Upload,
    title: "PDF, Image & DOCX Support",
    description:
      "Upload multi-page PDFs, scanned notebook photos, or DOCX syllabi up to 10 MB with reliable handwriting recognition.",
  },
  {
    icon: Award,
    title: "Downloadable Evaluation Reports",
    description:
      "Export structured scorecards, question-wise answer keys, and printable revision summaries for students and faculty.",
  },
  {
    icon: MessageSquare,
    title: "Contextual Script Assistant",
    description:
      "Ask follow-up questions directly on any graded script to understand why marks were deducted or how to write a full-credit answer.",
  },
  {
    icon: Clock,
    title: "Consistent Turnaround",
    description:
      "Review full scripts and generate custom papers in seconds rather than spending hours manually checking stacks of sheets.",
  },
  {
    icon: BookOpen,
    title: "Board & Competitive Alignment",
    description:
      "Calibrated presets for CBSE, ICSE, Undergraduate Engineering, UPSC, GATE, JEE, NEET, and professional certifications.",
  },
  {
    icon: ShieldCheck,
    title: "Private Academic Workspace",
    description:
      "Encrypted transport and isolated storage ensure student scripts, rubrics, and score histories stay strictly confidential.",
  },
];

export function Features() {
  return (
    <section className="py-24 border-t border-border" id="features">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-mono uppercase tracking-widest text-primary font-semibold mb-3">
            Capabilities
          </p>
          <h2 className="section-title">
            Built for serious evaluation, not novelty demos.
          </h2>
          <p className="section-subtitle">
            Every tool in ScriptIQ mirrors how examiners actually draft papers, verify intermediate working, and track mastery over a term.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-xl border border-border bg-card p-6 transition-colors duration-150 hover:border-primary/40 flex flex-col"
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <div className="w-10 h-10 rounded-lg border border-border bg-secondary/70 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors">
                  <feature.icon className="h-4.5 w-4.5" />
                </div>
                {feature.tag && (
                  <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded-md border border-border bg-secondary text-secondary-foreground">
                    {feature.tag}
                  </span>
                )}
              </div>

              <h3 className="font-heading font-semibold text-base text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

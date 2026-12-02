"use client";

import { CheckCircle2, FileText, BarChart3, ScanText } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { StudioBackdrop } from "@/components/StudioBackdrop";

const features = [
  { icon: ScanText, text: "Handwritten & PDF OCR with step-level rubric grading" },
  { icon: FileText, text: "Exam Paper Studio with Bloom's taxonomy & answer keys" },
  { icon: BarChart3, text: "Subject mastery trends and weak-topic diagnostics" },
  { icon: CheckCircle2, text: "Downloadable evaluation reports & revision guidance" },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground grid lg:grid-cols-2">
      {/* Left Archival Ink Panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-slate-950 text-white border-r border-slate-800 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative z-10">
          <BrandLogo href="/" inverted subtitle="Academic Assessment Studio" />
        </div>

        <div className="relative z-10 space-y-8 max-w-lg">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs font-mono text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Rubric Grading &amp; Paper Authoring
            </span>
            <blockquote className="space-y-5">
              <p className="text-3xl font-serif leading-snug text-white">
                &ldquo;Assessment that reads like a thoughtful senior examiner —{" "}
                <span className="italic text-blue-300">clear, fair, and immediate.</span>&rdquo;
              </p>
              <footer className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg border border-slate-700 bg-slate-900 flex items-center justify-center text-slate-200 font-mono font-semibold text-xs">
                  SK
                </div>
                <div>
                  <p className="font-medium text-white text-sm">Sanjay Kumar</p>
                  <p className="text-slate-400 text-xs">Head of Academics, DPS Noida</p>
                </div>
              </footer>
            </blockquote>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-800/90">
            {features.map((f) => (
              <div key={f.text} className="flex items-center gap-3 text-slate-300">
                <div className="w-7 h-7 rounded-md bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                  <f.icon className="h-3.5 w-3.5 text-blue-400" />
                </div>
                <span className="text-sm">{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-6 pt-6 border-t border-slate-800">
          {[
            { value: "50K+", label: "Scripts Graded" },
            { value: "99.2%", label: "Rubric Alignment" },
            { value: "~5.0s", label: "Paper Synthesis" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-xl font-bold font-heading tabular-nums text-white">{stat.value}</p>
              <p className="text-slate-400 text-xs mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="relative flex items-center justify-center p-6 sm:p-10 bg-background overflow-hidden">
        <StudioBackdrop variant="auth" />
        <div className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-card/95 backdrop-blur-md p-6 sm:p-8 shadow-elevated">
          <div className="mb-7 lg:hidden">
            <BrandLogo href="/" />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

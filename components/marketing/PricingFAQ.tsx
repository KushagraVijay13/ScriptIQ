"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    q: "Can I try ScriptIQ for free?",
    a: "Yes. The Free plan gives you 10 evaluations per month with no credit card required. Sign up and start uploading right away.",
  },
  {
    q: "What file types are supported?",
    a: "We support PDF, PNG, JPG, JPEG, and WEBP answer sheets up to 10 MB, plus TXT, PDF, image, and DOCX syllabus inputs in the Paper Studio.",
  },
  {
    q: "How accurate is the automated grading?",
    a: "Structured answer evaluation achieves 90%+ rubric agreement. For descriptive responses, every deduction includes explicit reasoning so teachers and students can verify each mark.",
  },
  {
    q: "Can I cancel or downgrade my plan at any time?",
    a: "Yes. There are no long-term lock-ins, and you can switch or cancel plans directly from your settings page.",
  },
  {
    q: "What is the difference between monthly and annual billing?",
    a: "Annual billing lowers the monthly rate by up to 33% and keeps your quota active across the full academic term.",
  },
  {
    q: "Does the Institution plan support multiple teachers?",
    a: "Yes. Institution accounts include multi-teacher sub-accounts, class-level analytics, bulk reporting, and custom branding.",
  },
  {
    q: "Is student data kept private?",
    a: "All uploads are transmitted over encrypted connections and isolated to your account workspace.",
  },
];

export default function PricingFAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="py-20 bg-secondary/20 border-t border-border text-foreground">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="mb-10">
          <p className="text-xs font-mono uppercase tracking-widest text-primary font-semibold mb-2">
            FAQ
          </p>
          <h2 className="text-2xl md:text-3xl font-bold font-heading">
            Frequently asked questions
          </h2>
        </div>

        <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
          {faqs.map((faq, i) => (
            <div key={faq.q}>
              <button
                id={`faq-${i}`}
                type="button"
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-4 text-left gap-4 hover:bg-secondary/40 transition-colors"
                aria-expanded={open === i}
              >
                <span className="font-medium text-sm md:text-base text-foreground">{faq.q}</span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-muted-foreground shrink-0 transition-transform duration-200",
                    open === i && "rotate-180"
                  )}
                />
              </button>
              {open === i && (
                <div className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

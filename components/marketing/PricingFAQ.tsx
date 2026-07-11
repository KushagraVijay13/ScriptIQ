"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "Can I try ScriptIQ for free?",
    a: "Yes! The Free plan gives you 10 evaluations per month with no credit card required. Just sign up and start uploading.",
  },
  {
    q: "What file types are supported?",
    a: "We support PDF, PNG, JPG, and JPEG files up to 10 MB. Both handwritten and typed answer sheets work well.",
  },
  {
    q: "How accurate is the AI grading?",
    a: "Our AI (powered by Gemini 2.5 Flash) achieves 90%+ accuracy on structured answer sheets. For descriptive answers, it provides a detailed reasoning trace so you can review and adjust if needed.",
  },
  {
    q: "Can I cancel or downgrade my plan at any time?",
    a: "Absolutely. There are no long-term contracts. You can cancel or switch plans from your account settings at any time.",
  },
  {
    q: "What is the difference between monthly and annual billing?",
    a: "Annual billing saves you up to 33% compared to the monthly rate. The discount is applied automatically at checkout.",
  },
  {
    q: "Does the Institution plan support multiple teachers?",
    a: "Yes. Institution accounts support unlimited teacher sub-accounts, class-level analytics, bulk reporting, and custom branding. Contact our sales team for a tailored quote.",
  },
  {
    q: "Is my data secure?",
    a: "All files are encrypted in transit and at rest. We never share your data with third parties, and evaluation files are automatically deleted after 30 days unless you save them.",
  },
  {
    q: "Do unused evaluations roll over?",
    a: "Unused evaluations on monthly plans do not roll over. Annual plan users get a larger monthly quota instead.",
  },
];

export default function PricingFAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="py-20 bg-background text-foreground">
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold font-heading mb-3">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
          <p className="text-muted-foreground">
            Everything you need to know about ScriptIQ pricing and features.
          </p>
        </div>

        {/* FAQ items */}
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-border bg-card overflow-hidden"
            >
              <button
                id={`faq-${i}`}
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-5 text-left gap-4 hover:bg-accent/50 transition-colors"
                aria-expanded={open === i}
              >
                <span className="font-semibold text-sm md:text-base">{faq.q}</span>
                <motion.div
                  animate={{ rotate: open === i ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex-shrink-0"
                >
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </motion.div>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    key="content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <p className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* Contact footer */}
        <p className="text-center text-sm text-muted-foreground mt-10">
          Still have questions?{" "}
          <a
            href="mailto:support@scriptiq.ai"
            className="text-primary font-semibold hover:underline underline-offset-2"
          >
            Contact our support team →
          </a>
        </p>
      </div>
    </section>
  );
}

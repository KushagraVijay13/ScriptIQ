"use client";

import { motion } from "framer-motion";
import { Upload, Cpu, BarChart3, ArrowRight } from "lucide-react";

const steps = [
  {
    step: "01",
    icon: Upload,
    title: "Upload Answer Sheet",
    description:
      "Drag and drop your answer sheet in PDF, PNG, or JPG format. We support handwritten, typed, and scanned documents up to 10MB.",
    color: "from-brand-blue to-blue-400",
    bg: "bg-blue-50",
    iconColor: "text-brand-blue",
  },
  {
    step: "02",
    icon: Cpu,
    title: "AI Evaluates Instantly",
    description:
      "Our AI reads your answers using advanced OCR, then Gemini 2.5 Flash evaluates each answer with subject-specific knowledge.",
    color: "from-brand-teal to-teal-400",
    bg: "bg-teal-50",
    iconColor: "text-brand-teal",
  },
  {
    step: "03",
    icon: BarChart3,
    title: "Get Detailed Results",
    description:
      "Receive a comprehensive report with marks breakdown, grade, strengths, weaknesses, and AI-powered study recommendations.",
    color: "from-purple-600 to-purple-400",
    bg: "bg-purple-50",
    iconColor: "text-purple-600",
  },
];

export function HowItWorks() {
  return (
    <section className="py-24 bg-gradient-to-br from-slate-50 to-blue-50/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="section-title"
          >
            How It <span className="gradient-text">Works</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="section-subtitle mx-auto text-center"
          >
            Three simple steps to get accurate AI-powered evaluation results
          </motion.p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-16 left-1/3 right-1/3 h-0.5 bg-gradient-to-r from-brand-blue via-brand-teal to-purple-600 opacity-30" />

          {steps.map((step, index) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
              className="relative text-center group"
            >
              {/* Step number + icon */}
              <div className="relative mx-auto w-24 h-24 mb-6">
                <div
                  className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg group-hover:scale-105 group-hover:shadow-xl transition-all duration-300`}
                >
                  <step.icon className="h-10 w-10 text-white" />
                </div>
                <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-card text-card-foreground border-2 border-border shadow flex items-center justify-center text-xs font-bold">
                  {step.step}
                </div>
              </div>

              <h3 className="text-xl font-bold font-heading mb-3">{step.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">
                {step.description}
              </p>

              {/* Arrow between steps */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-12 -right-4 z-10">
                  <ArrowRight className="h-6 w-6 text-muted-foreground/40" />
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Time stat */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-16 text-center"
        >
          <div className="inline-flex items-center gap-4 bg-card text-card-foreground rounded-2xl px-8 py-4 border border-border shadow-sm">
            <div className="text-center">
              <p className="text-3xl font-bold gradient-text font-heading">2.4s</p>
              <p className="text-sm text-muted-foreground">Average Processing</p>
            </div>
            <div className="w-px h-12 bg-border" />
            <div className="text-center">
              <p className="text-3xl font-bold gradient-text font-heading">99.2%</p>
              <p className="text-sm text-muted-foreground">AI Accuracy</p>
            </div>
            <div className="w-px h-12 bg-border" />
            <div className="text-center">
              <p className="text-3xl font-bold gradient-text font-heading">24/7</p>
              <p className="text-sm text-muted-foreground">Always Available</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

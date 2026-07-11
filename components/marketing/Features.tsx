"use client";

import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import { useRef, MouseEvent } from "react";
import {
  Brain, Upload, BarChart3, Clock, Shield, Award,
  Sparkles, BookOpen, GraduationCap, ArrowRight,
} from "lucide-react";

/* ── Glow hover card ── */
function GlowCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const handleMouseMove = ({ clientX, clientY }: MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(clientX - rect.left);
    mouseY.set(clientY - rect.top);
  };

  const background = useMotionTemplate`radial-gradient(200px circle at ${mouseX}px ${mouseY}px, rgba(37,99,235,0.10), transparent 80%)`;

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={`group relative overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-primary/30 hover:shadow-xl ${className}`}
    >
      <motion.div
        className="pointer-events-none absolute inset-0 z-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

const features = [
  {
    icon: Brain,
    title: "AI-Powered Evaluation",
    description:
      "Gemini 2.5 Flash analyzes handwritten and typed answers with human-level accuracy, providing detailed subject-wise marks breakdown instantly.",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    accent: "from-blue-500/20 to-blue-500/0",
    size: "large",
    stat: "99.2% accuracy",
    statColor: "text-blue-400",
  },
  {
    icon: BarChart3,
    title: "Deep Analytics",
    description:
      "Visual insights with trend charts, radar graphs and subject-wise breakdowns. Track your growth over time.",
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    accent: "from-purple-500/15 to-purple-500/0",
    size: "medium",
  },
  {
    icon: Clock,
    title: "Save 90% Time",
    description:
      "Reduce evaluation from hours to seconds. Focus on teaching while AI handles accurate grading.",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    accent: "from-amber-500/15 to-amber-500/0",
    size: "small",
    stat: "2.4s avg",
    statColor: "text-amber-400",
  },
  {
    icon: Upload,
    title: "Instant Upload",
    description:
      "PDF, PNG, JPG formats supported. Our OCR extracts text from even messy handwriting.",
    color: "text-teal-500",
    bg: "bg-teal-500/10",
    accent: "from-teal-500/15 to-teal-500/0",
    size: "small",
  },
  {
    icon: Award,
    title: "Detailed Reports",
    description:
      "Comprehensive PDF reports with marks breakdown, grade calculation, strengths analysis, and personalized improvement areas.",
    color: "text-rose-500",
    bg: "bg-rose-500/10",
    accent: "from-rose-500/15 to-rose-500/0",
    size: "large",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description:
      "Enterprise-grade encryption. Your data stays completely private.",
    color: "text-green-500",
    bg: "bg-green-500/10",
    accent: "from-green-500/15 to-green-500/0",
    size: "small",
  },
  {
    icon: Sparkles,
    title: "AI Recommendations",
    description:
      "Personalized study tips powered by AI, pinpointing exactly what to improve.",
    color: "text-indigo-500",
    bg: "bg-indigo-500/10",
    accent: "from-indigo-500/15 to-indigo-500/0",
    size: "small",
  },
  {
    icon: BookOpen,
    title: "20+ Subjects",
    description:
      "Mathematics, Physics, CS, DBMS, DSA, History, English, and more.",
    color: "text-cyan-500",
    bg: "bg-cyan-500/10",
    accent: "from-cyan-500/15 to-cyan-500/0",
    size: "small",
  },
  {
    icon: GraduationCap,
    title: "All Grade Levels",
    description:
      "Grade 6 through Postgraduate — adapted criteria for every level.",
    color: "text-orange-500",
    bg: "bg-orange-500/10",
    accent: "from-orange-500/15 to-orange-500/0",
    size: "small",
  },
];

/* ── Feature card inner content ── */
function FeatureContent({
  feature,
  large = false,
}: {
  feature: (typeof features)[0];
  large?: boolean;
}) {
  return (
    <div className={`p-6 ${large ? "md:p-8" : ""} flex flex-col h-full`}>
      {/* Gradient shimmer in bg */}
      <div className={`absolute inset-0 bg-gradient-to-br ${feature.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl`} />

      <div className={`flex items-start ${large ? "justify-between" : ""} mb-5`}>
        <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300 flex-shrink-0`}>
          <feature.icon className={`h-6 w-6 ${feature.color}`} />
        </div>
        {feature.stat && (
          <div className={`text-right ${large ? "block" : "hidden"}`}>
            <p className={`text-2xl font-bold font-heading ${feature.statColor}`}>{feature.stat}</p>
          </div>
        )}
      </div>

      <h3 className={`font-bold font-heading mb-2 ${large ? "text-2xl" : "text-lg"}`}>
        {feature.title}
      </h3>
      <p className={`text-muted-foreground leading-relaxed ${large ? "text-base max-w-sm" : "text-sm"}`}>
        {feature.description}
      </p>

      {large && (
        <div className="mt-auto pt-6">
          <div className={`inline-flex items-center gap-1.5 text-sm font-semibold ${feature.color} group-hover:gap-3 transition-all`}>
            Learn more <ArrowRight className="h-4 w-4" />
          </div>
        </div>
      )}
    </div>
  );
}

export function Features() {
  return (
    <section className="py-28 bg-background relative overflow-hidden">
      {/* Subtle mesh */}
      <div className="absolute inset-0 mesh-bg opacity-60 pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-semibold mb-4 border border-primary/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Everything You Need
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="section-title"
          >
            Powerful Features for{" "}
            <span className="gradient-text">Smart Evaluation</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="section-subtitle mx-auto text-center"
          >
            From upload to insight — ScriptIQ handles everything with cutting-edge
            AI precision and stunning analytics.
          </motion.p>
        </div>

        {/* BENTO GRID */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-auto"
        >
          {/* Row 1: large card + 2 small */}
          <motion.div
            variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } }}
            className="lg:col-span-2 lg:row-span-2"
          >
            <GlowCard className="h-full min-h-[300px]">
              <FeatureContent feature={features[0]} large />
            </GlowCard>
          </motion.div>

          <motion.div
            variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } }}
          >
            <GlowCard className="h-full">
              <FeatureContent feature={features[2]} />
            </GlowCard>
          </motion.div>

          <motion.div
            variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } }}
          >
            <GlowCard className="h-full">
              <FeatureContent feature={features[3]} />
            </GlowCard>
          </motion.div>

          {/* Row 2 continues from large card */}
          {/* Row 3 */}
          <motion.div
            variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } }}
            className="lg:col-span-2"
          >
            <GlowCard className="h-full">
              <FeatureContent feature={features[4]} large />
            </GlowCard>
          </motion.div>

          <motion.div
            variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } }}
          >
            <GlowCard>
              <FeatureContent feature={features[5]} />
            </GlowCard>
          </motion.div>

          {/* Row 4: analytics card + 3 small */}
          <motion.div
            variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } }}
          >
            <GlowCard>
              <FeatureContent feature={features[1]} />
            </GlowCard>
          </motion.div>

          <motion.div
            variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } }}
          >
            <GlowCard>
              <FeatureContent feature={features[6]} />
            </GlowCard>
          </motion.div>

          <motion.div
            variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } }}
          >
            <GlowCard>
              <FeatureContent feature={features[7]} />
            </GlowCard>
          </motion.div>

          <motion.div
            variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } }}
          >
            <GlowCard>
              <FeatureContent feature={features[8]} />
            </GlowCard>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

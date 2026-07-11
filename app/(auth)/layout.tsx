"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, CheckCircle2, Zap, BarChart3, Brain } from "lucide-react";

const features = [
  { icon: Brain, text: "AI evaluation in under 3 seconds" },
  { icon: BarChart3, text: "Deep analytics & performance trends" },
  { icon: CheckCircle2, text: "99.2% grading accuracy" },
  { icon: Zap, text: "PDF, PNG, JPG answer sheets" },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground grid lg:grid-cols-2">
      {/* ── Left: Premium Dark Panel ── */}
      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden aurora-bg">
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 dot-pattern opacity-20" />
        {/* Radial fade */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#06080f_100%)]" />

        {/* Animated orbs */}
        <motion.div
          className="absolute top-1/4 -left-20 w-72 h-72 bg-blue-500/15 rounded-full blur-3xl"
          animate={{ x: [0, 20, 0], y: [0, -15, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-1/4 right-0 w-64 h-64 bg-teal-500/12 rounded-full blur-3xl"
          animate={{ x: [0, -25, 0], y: [0, 20, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
        <motion.div
          className="absolute top-2/3 left-1/3 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl"
          animate={{ x: [0, 15, -10, 0], y: [0, -20, 10, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />

        {/* Content */}
        <div className="relative z-10">
          {/* Logo */}
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="font-heading font-bold text-xl text-white group-hover:text-white/90 transition-colors">
              ScriptIQ
            </span>
          </Link>
        </div>

        {/* Center: Quote + Features */}
        <div className="relative z-10 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-xs text-white/70 font-medium mb-5 border border-white/10">
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
              AI-Powered · Real-time Evaluation
            </div>
            <blockquote className="text-white">
              <p className="text-2xl font-bold font-heading leading-tight mb-5">
                &ldquo;AI that evaluates like your best teacher,
                <span className="gradient-text-subtle"> available 24/7.</span>&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-teal-400 flex items-center justify-center text-white font-bold text-sm shadow-md">
                  SK
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">Sanjay Kumar</p>
                  <p className="text-white/50 text-xs">Head of Academics, DPS Noida</p>
                </div>
              </div>
            </blockquote>
          </motion.div>

          {/* Feature list */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-3"
          >
            {features.map((f, i) => (
              <motion.div
                key={f.text}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="flex items-center gap-3 text-white/70 hover:text-white/90 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center flex-shrink-0">
                  <f.icon className="h-3.5 w-3.5 text-blue-300" />
                </div>
                <span className="text-sm">{f.text}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Bottom: Stats */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="grid grid-cols-3 gap-3 relative z-10"
        >
          {[
            { value: "50K+", label: "Students" },
            { value: "99.2%", label: "Accuracy" },
            { value: "2.4s", label: "Avg Speed" },
          ].map((stat) => (
            <div key={stat.label} className="glass-dark border border-white/8 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-white font-heading">{stat.value}</p>
              <p className="text-white/50 text-xs mt-0.5">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* ── Right: Form Panel ── */}
      <div className="flex items-center justify-center p-8 bg-background relative">
        {/* Subtle mesh bg */}
        <div className="absolute inset-0 mesh-bg opacity-50 pointer-events-none" />
        <div className="relative w-full max-w-md">
          {/* Mobile logo */}
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="font-heading font-bold text-xl">ScriptIQ</span>
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}

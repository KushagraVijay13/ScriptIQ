"use client";

import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, CheckCircle2, Zap, Brain, BarChart3, Upload, Shield } from "lucide-react";

/* ── Typewriter cycling text ── */
const CYCLE_WORDS = ["Answer Sheets", "Exam Papers", "Student Work", "Practice Tests"];
function TypewriterCycle() {
  const [wordIdx, setWordIdx] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [deleting, setDeleting] = useState(false);
  const word = CYCLE_WORDS[wordIdx];

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (!deleting && displayed.length < word.length) {
      timeout = setTimeout(() => setDisplayed(word.slice(0, displayed.length + 1)), 75);
    } else if (!deleting && displayed.length === word.length) {
      timeout = setTimeout(() => setDeleting(true), 1800);
    } else if (deleting && displayed.length > 0) {
      timeout = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 40);
    } else if (deleting && displayed.length === 0) {
      setDeleting(false);
      setWordIdx((i) => (i + 1) % CYCLE_WORDS.length);
    }
    return () => clearTimeout(timeout);
  }, [displayed, deleting, word]);

  return (
    <span className="gradient-text">
      {displayed}
      <span className="animate-blink text-blue-500 ml-0.5">|</span>
    </span>
  );
}

/* ── Animated orb particle ── */
function Orb({ x, y, size, color, delay }: { x: string; y: string; size: number; color: string; delay: number }) {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{ left: x, top: y, width: size, height: size, background: color, filter: "blur(40px)" }}
      animate={{ x: [0, 30, -20, 0], y: [0, -25, 15, 0], scale: [1, 1.15, 0.9, 1] }}
      transition={{ duration: 10 + delay, repeat: Infinity, ease: "easeInOut", delay }}
    />
  );
}

/* ── Live AI scan demo card ── */
function LiveDemoCard() {
  const [scanPhase, setScanPhase] = useState<"scanning" | "processing" | "done">("scanning");
  const [score, setScore] = useState(0);
  const [bars, setBars] = useState([0, 0, 0, 0]);

  useEffect(() => {
    // Cycle through phases
    const cycle = () => {
      setScanPhase("scanning");
      setScore(0);
      setBars([0, 0, 0, 0]);

      setTimeout(() => setScanPhase("processing"), 2800);
      setTimeout(() => {
        setScanPhase("done");
        // Animate bars
        const targets = [92, 78, 85, 65];
        targets.forEach((target, i) => {
          let current = 0;
          const interval = setInterval(() => {
            current += 3;
            if (current >= target) { current = target; clearInterval(interval); }
            setBars((prev) => { const next = [...prev]; next[i] = current; return next; });
          }, 20);
        });
        // Animate score
        let s = 0;
        const scoreInterval = setInterval(() => {
          s += 2;
          if (s >= 87) { s = 87; clearInterval(scoreInterval); }
          setScore(s);
        }, 25);
      }, 5000);
    };

    cycle();
    const repeat = setInterval(cycle, 9000);
    return () => clearInterval(repeat);
  }, []);

  const subjects = [
    { name: "Algebra", color: "bg-blue-500" },
    { name: "Calculus", color: "bg-teal-500" },
    { name: "Statistics", color: "bg-purple-500" },
    { name: "Geometry", color: "bg-amber-500" },
  ];

  return (
    <div className="relative w-full max-w-lg mx-auto">
      {/* Glow aura behind card */}
      <div className="absolute -inset-6 bg-gradient-to-br from-blue-500/20 via-teal-500/10 to-purple-500/15 rounded-3xl blur-2xl animate-glow-pulse" />

      {/* Main card */}
      <div className="relative glass-dark rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
        {/* Card header bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/8 bg-white/3">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/70" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
              <div className="w-3 h-3 rounded-full bg-green-500/70" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-white/50 text-xs font-mono">
            <div className={`w-1.5 h-1.5 rounded-full ${
              scanPhase === "done" ? "bg-green-400" : "bg-blue-400 animate-pulse"
            }`} />
            {scanPhase === "scanning" ? "AI Scanning..." : scanPhase === "processing" ? "Evaluating..." : "Complete ✓"}
          </div>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {/* Answer sheet preview with scan line */}
          <div className={`relative rounded-xl bg-white/5 border border-white/8 p-4 overflow-hidden ${
            scanPhase === "scanning" ? "scan-line" : ""
          }`}>
            <p className="text-white/30 text-xs font-mono mb-2">ANSWER SHEET — Mathematics · Grade 12</p>
            <div className="space-y-2">
              {["Q1: x² + 5x + 6 = (x+2)(x+3)  ✓", "Q2: ∫2x dx = x² + C  ✓", "Q3: P(A∩B) = P(A)·P(B|A)  ✓"].map((line, i) => (
                <motion.div
                  key={i}
                  className="text-xs font-mono text-white/50"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: scanPhase !== "scanning" ? 0.7 : [0.3, 0.6, 0.3] }}
                  transition={scanPhase === "scanning" ? { duration: 1.5, repeat: Infinity, delay: i * 0.4 } : { delay: i * 0.1 }}
                >
                  {line}
                </motion.div>
              ))}
            </div>

            {/* Scanning indicator */}
            {scanPhase === "scanning" && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
                <div className="flex items-center gap-2 bg-blue-500/20 border border-blue-500/40 rounded-full px-4 py-2">
                  <Brain className="h-3.5 w-3.5 text-blue-400 animate-pulse" />
                  <span className="text-blue-300 text-xs font-mono">Gemini AI Reading...</span>
                </div>
              </div>
            )}
          </div>

          {/* Score display */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/50 text-xs">Overall Score</p>
              <p className="text-3xl font-bold font-heading text-white mt-0.5">
                {score}<span className="text-white/40 text-lg">/100</span>
              </p>
            </div>

            {/* Circular score ring */}
            <div className="relative w-16 h-16">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
                <motion.circle
                  cx="32" cy="32" r="26" fill="none"
                  stroke="url(#scoreGrad)" strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 26}`}
                  animate={{ strokeDashoffset: `${2 * Math.PI * 26 * (1 - score / 100)}` }}
                  transition={{ duration: 0.5 }}
                />
                <defs>
                  <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#14B8A6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-white">{score > 0 ? `${score}%` : "–"}</span>
              </div>
            </div>
          </div>

          {/* Subject bars */}
          <div className="space-y-2">
            {subjects.map((sub, i) => (
              <div key={sub.name}>
                <div className="flex justify-between text-xs text-white/50 mb-1">
                  <span>{sub.name}</span>
                  <span>{bars[i]}%</span>
                </div>
                <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${sub.color}`}
                    style={{ width: `${bars[i]}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* AI insight */}
          <motion.div
            animate={{ opacity: scanPhase === "done" ? 1 : 0.3 }}
            className="p-3 rounded-xl bg-gradient-to-r from-blue-500/10 to-teal-500/10 border border-blue-500/20"
          >
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="h-3.5 w-3.5 text-blue-400" />
              <span className="text-xs font-semibold text-blue-300">AI Feedback</span>
              {scanPhase === "done" && <span className="ml-auto text-green-400 text-xs">● Ready</span>}
            </div>
            <p className="text-xs text-white/50">Strong algebra skills. Focus on geometry theorem proofs.</p>
          </motion.div>
        </div>
      </div>

      {/* Floating badges */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-4 -right-4 glass-dark border border-white/10 rounded-xl px-3 py-2 shadow-2xl"
      >
        <div className="flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-yellow-400" />
          <span className="text-xs font-semibold text-white">2.4s avg speed</span>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        className="absolute -bottom-4 -left-4 glass-dark border border-white/10 rounded-xl px-3 py-2 shadow-2xl"
      >
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-3.5 w-3.5 text-green-400" />
          <span className="text-xs font-semibold text-white">99.2% accuracy</span>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Tech stack floating badges ── */
const TECH_TAGS = [
  { label: "Gemini 2.5 Flash", icon: Brain, color: "text-blue-400" },
  { label: "OCR Engine", icon: Shield, color: "text-teal-400" },
  { label: "Next.js 14", icon: Zap, color: "text-purple-400" },
  { label: "Deep Analytics", icon: BarChart3, color: "text-amber-400" },
  { label: "PDF Support", icon: Upload, color: "text-rose-400" },
];

/* ── Main Hero export ── */
export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden pt-16">
      {/* Aurora / Mesh background */}
      <div className="absolute inset-0 aurora-bg" />
      <div className="absolute inset-0 dot-pattern opacity-30" />

      {/* Animated orbs */}
      <Orb x="5%" y="20%" size={400} color="rgba(37,99,235,0.12)" delay={0} />
      <Orb x="60%" y="10%" size={350} color="rgba(20,184,166,0.10)" delay={2} />
      <Orb x="75%" y="60%" size={300} color="rgba(139,92,246,0.10)" delay={4} />
      <Orb x="20%" y="70%" size={280} color="rgba(37,99,235,0.08)" delay={1.5} />

      {/* Grid overlay */}
      <div className="absolute inset-0 grid-pattern opacity-40" />

      {/* Radial fade at edges */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#06080f_100%)]" />

      <div className="container mx-auto px-4 py-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* ── LEFT: Text Content ── */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-8"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-blue-500/15 text-blue-300 rounded-full px-4 py-1.5 text-sm font-semibold border border-blue-500/25 backdrop-blur-sm"
            >
              <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
              Powered by Google Gemini 2.5 Flash
            </motion.div>

            {/* Headline */}
            <div className="space-y-3">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.7 }}
                className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight font-heading text-white"
              >
                Evaluate
              </motion.h1>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.7 }}
                className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight font-heading min-h-[1.15em]"
              >
                <TypewriterCycle />
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.7 }}
                className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight font-heading text-white"
              >
                10× Faster
              </motion.h1>
            </div>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-lg md:text-xl text-white/60 max-w-lg leading-relaxed"
            >
              Upload answer sheets and get instant, accurate AI evaluation with detailed
              marks breakdown, subject analytics, and personalized recommendations —
              in under <span className="text-white/90 font-semibold">3 seconds</span>.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="flex flex-wrap gap-4"
            >
              <Link href="/signup">
                <Button
                  size="xl"
                  variant="gradient"
                  className="btn-glow group h-14 px-8 text-base font-bold rounded-xl"
                >
                  Start Free — No Card Needed
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  size="xl"
                  variant="outline"
                  className="h-14 px-8 text-base font-bold rounded-xl border-white/20 text-white hover:bg-white/10 hover:border-white/40 bg-white/5 backdrop-blur-sm"
                >
                  View Demo
                </Button>
              </Link>
            </motion.div>

            {/* Tech stack tags */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="flex flex-wrap gap-2"
            >
              {TECH_TAGS.map((tag, i) => (
                <motion.div
                  key={tag.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.9 + i * 0.07 }}
                  className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-full px-3 py-1.5 text-xs text-white/60 hover:border-white/25 hover:text-white/80 transition-all cursor-default backdrop-blur-sm"
                >
                  <tag.icon className={`h-3 w-3 ${tag.color}`} />
                  {tag.label}
                </motion.div>
              ))}
            </motion.div>

            {/* Social proof */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 }}
              className="flex items-center gap-4 pt-2"
            >
              <div className="flex -space-x-3">
                {["AJ", "SK", "PM", "RD", "KS"].map((initials, i) => (
                  <div
                    key={initials}
                    className="w-9 h-9 rounded-full border-2 border-[#06080f] flex items-center justify-center text-[10px] font-bold text-white shadow"
                    style={{ background: `hsl(${200 + i * 30}, 70%, 50%)` }}
                  >
                    {initials}
                  </div>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map(s => (
                    <span key={s} className="text-amber-400 text-sm">★</span>
                  ))}
                  <span className="text-white/80 text-sm font-bold ml-1">4.9</span>
                </div>
                <p className="text-white/40 text-xs">Trusted by <span className="text-white/70 font-semibold">50,000+</span> students</p>
              </div>
            </motion.div>
          </motion.div>

          {/* ── RIGHT: Live Demo ── */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.4, ease: "easeOut" }}
            className="relative"
          >
            <LiveDemoCard />
          </motion.div>
        </div>
      </div>

      {/* Bottom fade to page bg */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
    </section>
  );
}

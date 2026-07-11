"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

const stats = [
  { value: 50000, suffix: "+", label: "Students Evaluated", color: "from-blue-400 to-blue-600", sub: "Across 40+ countries" },
  { value: 500, suffix: "+", label: "Institutions Trust Us", color: "from-teal-400 to-teal-600", sub: "Schools & universities" },
  { value: 99.2, suffix: "%", label: "AI Accuracy Rate", color: "from-purple-400 to-purple-600", decimals: 1, sub: "vs. human graders" },
  { value: 2.4, suffix: "s", label: "Average Processing", color: "from-amber-400 to-amber-600", decimals: 1, sub: "Per full answer sheet" },
];

function AnimatedCounter({
  value, suffix, decimals = 0, color,
}: { value: number; suffix: string; decimals?: number; color: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const duration = 2000;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) { setCount(value); clearInterval(timer); }
      else setCount(current);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [inView, value]);

  return (
    <span
      ref={ref}
      className={`text-5xl md:text-6xl font-bold font-heading bg-gradient-to-br ${color} bg-clip-text text-transparent`}
    >
      {count.toFixed(decimals)}{suffix}
    </span>
  );
}

export function Stats() {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Dark gradient background */}
      <div className="absolute inset-0 bg-[#070b14]" />
      <div className="absolute inset-0" style={{
        background: `
          radial-gradient(ellipse 70% 60% at 30% 50%, rgba(37,99,235,0.12) 0%, transparent 60%),
          radial-gradient(ellipse 60% 50% at 80% 30%, rgba(20,184,166,0.10) 0%, transparent 60%)
        `
      }} />
      <div className="absolute inset-0 dot-pattern opacity-15" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-14">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 bg-white/8 border border-white/12 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm text-white/60 font-medium mb-5"
          >
            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
            Proven at Scale
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold font-heading text-white"
          >
            Trusted by Thousands
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-white/50 mt-3 max-w-2xl mx-auto text-center text-lg"
          >
            Join the growing community of students and institutions using ScriptIQ
          </motion.p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group relative"
            >
              {/* Card */}
              <div className="glass-dark border border-white/8 rounded-2xl p-7 text-center hover:border-white/15 transition-all duration-300 hover:-translate-y-1">
                {/* Glow blob */}
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-500`} />
                
                <AnimatedCounter value={stat.value} suffix={stat.suffix} decimals={stat.decimals} color={stat.color} />
                <p className="text-white/70 mt-2 font-semibold text-sm">{stat.label}</p>
                <p className="text-white/35 mt-1 text-xs">{stat.sub}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

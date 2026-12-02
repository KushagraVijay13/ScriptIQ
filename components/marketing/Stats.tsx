"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

const stats = [
  { value: 50000, suffix: "+", label: "Scripts Evaluated", sub: "Across school & university exams" },
  { value: 500, suffix: "+", label: "Academic Institutions", sub: "Schools, colleges & coaching centers" },
  { value: 99.2, suffix: "%", label: "Rubric Alignment", decimals: 1, sub: "Step-marking accuracy benchmark" },
  { value: 5.0, suffix: "s", label: "Paper Generation", decimals: 1, sub: "Average full-paper synthesis" },
];

function AnimatedCounter({
  value,
  suffix,
  decimals = 0,
}: {
  value: number;
  suffix: string;
  decimals?: number;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const duration = 1200;
    const steps = 40;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(current);
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [inView, value]);

  return (
    <span ref={ref} className="text-4xl md:text-5xl font-bold font-heading tracking-tight tabular-nums text-white">
      {decimals > 0 ? count.toFixed(decimals) : Math.round(count).toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

export function Stats() {
  return (
    <section className="py-20 bg-slate-950 text-white border-y border-slate-800">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-blue-400 font-semibold mb-2">
              Benchmarks
            </p>
            <h2 className="text-3xl md:text-4xl font-bold font-heading tracking-tight">
              Built for throughput and marking consistency.
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-md">
            Measurable reliability across board exam preparation, semester assessments, and competitive mock tests.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="border-t border-slate-800 pt-6"
            >
              <AnimatedCounter value={stat.value} suffix={stat.suffix} decimals={stat.decimals} />
              <p className="text-slate-200 mt-2.5 font-medium text-sm">{stat.label}</p>
              <p className="text-slate-400 mt-1 text-xs leading-relaxed">{stat.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

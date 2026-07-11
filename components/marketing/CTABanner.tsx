"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Zap, Shield, Star } from "lucide-react";

export function CTABanner() {
  return (
    <section className="py-28 relative overflow-hidden">
      {/* Aurora dark background */}
      <div className="absolute inset-0 bg-[#060a12]" />
      <div className="absolute inset-0" style={{
        background: `
          radial-gradient(ellipse 80% 60% at 20% 60%, rgba(37,99,235,0.25) 0%, transparent 60%),
          radial-gradient(ellipse 60% 70% at 80% 30%, rgba(20,184,166,0.20) 0%, transparent 60%),
          radial-gradient(ellipse 50% 40% at 50% 90%, rgba(139,92,246,0.15) 0%, transparent 60%)
        `
      }} />
      <div className="absolute inset-0 dot-pattern opacity-20" />

      {/* Animated orbs */}
      <motion.div
        className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"
        animate={{ y: [0, 30, 0], x: [0, -20, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-0 right-1/4 w-80 h-80 bg-teal-600/10 rounded-full blur-3xl pointer-events-none"
        animate={{ y: [0, -25, 0], x: [0, 20, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center"
        >
          {/* Top badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-5 py-2 text-sm font-semibold mb-8 border border-white/15 text-white"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-300" />
            Start Free — No Credit Card Required
          </motion.div>

          {/* Headline */}
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold font-heading mb-6 text-white leading-tight"
          >
            Ready to Evaluate{" "}
            <span className="gradient-text">Smarter?</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="text-xl text-white/55 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Join <span className="text-white/80 font-semibold">50,000+ students</span> and{" "}
            <span className="text-white/80 font-semibold">500+ institutions</span> using ScriptIQ.
            Start with <span className="text-blue-300 font-semibold">10 free evaluations</span> today.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-4 mb-12"
          >
            <Link href="/signup">
              <Button
                size="xl"
                className="bg-white text-blue-700 hover:bg-white/92 font-bold h-14 px-10 text-base rounded-xl shadow-xl shadow-blue-500/20 group hover:-translate-y-0.5 transition-all"
              >
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="xl"
                variant="outline"
                className="border-white/25 text-white hover:bg-white/10 hover:border-white/40 h-14 px-10 text-base rounded-xl bg-white/5 backdrop-blur-sm font-bold"
              >
                Sign In
              </Button>
            </Link>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-6 mb-10"
          >
            {[
              { icon: Zap, text: "Results in 2.4 seconds" },
              { icon: Shield, text: "Bank-level encryption" },
              { icon: Star, text: "4.9/5 rating" },
            ].map((badge) => (
              <div key={badge.text} className="flex items-center gap-2 text-white/50 text-sm">
                <badge.icon className="h-4 w-4 text-blue-300/70" />
                {badge.text}
              </div>
            ))}
          </motion.div>

          {/* Fine print */}
          <p className="text-sm text-white/30">
            No credit card required · 10 free evaluations · Cancel anytime
          </p>
        </motion.div>
      </div>
    </section>
  );
}

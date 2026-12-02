"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function CTABanner() {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-950 text-white px-6 py-12 sm:px-12 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-mono uppercase tracking-widest text-blue-400 font-semibold">
              Get Started
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold font-heading tracking-tight">
              Bring examiner-grade clarity to every test and script.
            </h2>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              Start with 10 free evaluations per month and full access to the Exam Paper Studio — no credit card required.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/signup">
              <Button size="lg" className="bg-white text-slate-950 hover:bg-slate-100 gap-2 font-semibold">
                Create free account
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="lg"
                variant="outline"
                className="border-slate-700 bg-transparent text-white hover:bg-slate-900 hover:text-white"
              >
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

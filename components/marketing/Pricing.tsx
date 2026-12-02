"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const plans = [
  {
    id: "free",
    name: "Free",
    price: { monthly: 0, annual: 0 },
    description: "For students getting started with self-evaluation.",
    buttonVariant: "outline" as const,
    popular: false,
    features: [
      "10 evaluations per month",
      "PDF & image upload",
      "Basic marks breakdown",
      "Subject analytics",
      "7-day report history",
      "Email support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: { monthly: 299, annual: 199 },
    description: "For serious learners and individual teachers.",
    buttonVariant: "default" as const,
    popular: true,
    features: [
      "100 evaluations per month",
      "PDF, image & DOCX upload",
      "Step-by-step rubric feedback",
      "Full analytics dashboard",
      "Custom question paper studio",
      "Downloadable answer keys",
      "30-day report history",
      "Priority email support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: { monthly: 799, annual: 599 },
    description: "Unlimited evaluation and batch tools for power users.",
    buttonVariant: "outline" as const,
    popular: false,
    features: [
      "Unlimited evaluations",
      "All Pro features included",
      "Study plan & topic predictions",
      "Batch upload (up to 50 sheets)",
      "API access",
      "Unlimited report history",
      "24/7 priority support",
    ],
  },
  {
    id: "institution",
    name: "Institution",
    price: { monthly: -1, annual: -1 },
    description: "Tailored deployment for schools and coaching centers.",
    buttonVariant: "outline" as const,
    popular: false,
    features: [
      "Unlimited institutional volume",
      "Multi-teacher accounts",
      "Student & batch management",
      "Class-level analytics",
      "Custom branding & LMS hooks",
      "Dedicated account manager",
      "SLA guarantee",
    ],
  },
];

export function Pricing() {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");

  return (
    <section className="py-24 text-foreground" id="pricing">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="text-xs font-mono uppercase tracking-widest text-primary font-semibold mb-3">
              Pricing
            </p>
            <h2 className="section-title">Transparent plans for every scale.</h2>
            <p className="section-subtitle">
              Start free with 10 evaluations per month and upgrade when your workload grows.
            </p>
          </div>

          <div className="inline-flex items-center rounded-lg border border-border bg-card p-1 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={cn(
                "px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors",
                billing === "monthly"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling("annual")}
              className={cn(
                "px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-2",
                billing === "annual"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>Annual</span>
              <span
                className={cn(
                  "font-mono text-[10px] px-1.5 py-0.5 rounded",
                  billing === "annual"
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                )}
              >
                Save 33%
              </span>
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "relative rounded-xl border bg-card text-card-foreground p-6 flex flex-col",
                plan.popular ? "border-primary ring-1 ring-primary/20 shadow-card" : "border-border"
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="text-base font-bold font-heading">{plan.name}</h3>
                {plan.popular && (
                  <span className="font-mono text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                    Recommended
                  </span>
                )}
              </div>

              <p className="text-xs text-muted-foreground mb-5 min-h-[32px] leading-relaxed">
                {plan.description}
              </p>

              <div className="flex items-baseline gap-1 mb-6 pb-5 border-b border-border">
                {plan.price.monthly === -1 ? (
                  <span className="text-2xl font-bold font-heading text-foreground">Custom</span>
                ) : (
                  <>
                    <span className="text-sm text-muted-foreground font-mono">₹</span>
                    <span className="text-3xl font-bold font-heading tabular-nums">
                      {billing === "monthly" ? plan.price.monthly : plan.price.annual}
                    </span>
                    {plan.price.monthly > 0 && (
                      <span className="text-xs text-muted-foreground">/mo</span>
                    )}
                  </>
                )}
              </div>

              <Link href={plan.id === "institution" ? "/contact" : "/signup"} className="mb-6">
                <Button variant={plan.buttonVariant} className="w-full" size="sm">
                  {plan.id === "institution"
                    ? "Contact Sales"
                    : plan.price.monthly === 0
                    ? "Start Free"
                    : "Choose " + plan.name}
                </Button>
              </Link>

              <ul className="space-y-2.5 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-xs text-muted-foreground">
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span className="text-foreground/90">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

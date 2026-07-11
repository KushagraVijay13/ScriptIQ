"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Check, Zap, Crown, Building2 } from "lucide-react";

const plans = [
  {
    id: "free",
    name: "Free",
    icon: Zap,
    price: { monthly: 0, annual: 0 },
    description: "Perfect for students getting started",
    color: "border-border",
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
    limitations: ["No AI detailed feedback", "No custom answer keys"],
  },
  {
    id: "pro",
    name: "Pro",
    icon: Crown,
    price: { monthly: 299, annual: 199 },
    description: "For serious students and teachers",
    color: "border-primary",
    buttonVariant: "gradient" as const,
    popular: true,
    features: [
      "100 evaluations per month",
      "PDF & image upload",
      "Advanced marks breakdown",
      "Full analytics dashboard",
      "AI detailed feedback",
      "Custom answer keys",
      "PDF report download",
      "30-day report history",
      "Priority email support",
    ],
    limitations: [],
  },
  {
    id: "premium",
    name: "Premium",
    icon: Crown,
    price: { monthly: 799, annual: 599 },
    description: "Unlimited for power users",
    color: "border-brand-teal",
    buttonVariant: "teal" as const,
    popular: false,
    features: [
      "Unlimited evaluations",
      "All Pro features",
      "AI performance predictions",
      "Study plan generation",
      "Batch upload (50 sheets)",
      "API access",
      "Unlimited history",
      "24/7 priority support",
    ],
    limitations: [],
  },
  {
    id: "institution",
    name: "Institution",
    icon: Building2,
    price: { monthly: -1, annual: -1 },
    description: "Custom pricing for schools & institutes",
    color: "border-purple-500",
    buttonVariant: "outline" as const,
    popular: false,
    features: [
      "Unlimited evaluations",
      "Multi-teacher accounts",
      "Student management",
      "Class-level analytics",
      "Bulk student reports",
      "Custom branding",
      "LMS integration",
      "Dedicated account manager",
      "SLA guarantee",
    ],
    limitations: [],
  },
];

export function Pricing() {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");

  return (
    <section className="py-24 bg-background text-foreground" id="pricing">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="section-title"
          >
            Simple, Transparent <span className="gradient-text">Pricing</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="section-subtitle mx-auto text-center"
          >
            Start free, upgrade when you need more. No hidden fees.
          </motion.p>

          {/* Billing toggle */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={() => setBilling("monthly")}
              className={`text-sm font-medium transition-colors ${billing === "monthly" ? "text-foreground" : "text-muted-foreground"}`}
            >
              Monthly
            </button>
            <button
              onClick={() =>
                setBilling(billing === "monthly" ? "annual" : "monthly")
              }
              className={`relative w-12 h-6 rounded-full transition-colors ${billing === "annual" ? "bg-primary" : "bg-muted"}`}
              aria-label="Toggle billing"
            >
              <span
                className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${billing === "annual" ? "left-7" : "left-1"}`}
              />
            </button>
            <button
              onClick={() => setBilling("annual")}
              className={`text-sm font-medium transition-colors ${billing === "annual" ? "text-foreground" : "text-muted-foreground"}`}
            >
              Annual
              <span className="ml-1.5 text-xs font-semibold text-green-600 bg-green-100 px-1.5 py-0.5 rounded-full">
                Save 33%
              </span>
            </button>
          </div>
        </div>

        {/* Plans grid */}
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`relative rounded-2xl border-2 ${plan.color} p-6 ${plan.popular ? "shadow-xl scale-105" : "shadow-sm"} bg-card text-card-foreground hover:shadow-lg transition-all`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-brand-blue to-brand-teal text-white text-xs font-bold px-4 py-1 rounded-full">
                  Most Popular
                </div>
              )}

              {/* Plan header */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <plan.icon className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-bold font-heading">{plan.name}</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
                <div className="flex items-baseline gap-1">
                  {plan.price.monthly === -1 ? (
                    <span className="text-2xl font-bold gradient-text">Custom</span>
                  ) : (
                    <>
                      <span className="text-sm text-muted-foreground">₹</span>
                      <span className="text-3xl font-bold font-heading">
                        {billing === "monthly" ? plan.price.monthly : plan.price.annual}
                      </span>
                      {plan.price.monthly > 0 && (
                        <span className="text-sm text-muted-foreground">/mo</span>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* CTA */}
              <Link href="/signup">
                <Button
                  variant={plan.buttonVariant}
                  className="w-full mb-6"
                  size="sm"
                >
                  {plan.id === "institution" ? "Contact Sales" : plan.price.monthly === 0 ? "Start Free" : "Get Started"}
                </Button>
              </Link>

              {/* Features */}
              <ul className="space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

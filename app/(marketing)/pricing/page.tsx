import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Pricing } from "@/components/marketing/Pricing";
import { CTABanner } from "@/components/marketing/CTABanner";
import PricingFAQ from "@/components/marketing/PricingFAQ";

export const metadata: Metadata = {
  title: "Pricing — ScriptIQ",
  description:
    "Simple, transparent pricing for AI-powered exam evaluation. Start free, upgrade when you need more. No hidden fees.",
};

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        {/* Hero banner */}
        <section className="pt-28 pb-4 text-center px-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-xs font-semibold mb-4">
            ✨ Simple &amp; Transparent Pricing
          </div>
          <h1 className="text-4xl md:text-5xl font-bold font-heading mb-4">
            Choose Your <span className="gradient-text">Plan</span>
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Start free with 10 evaluations. Upgrade anytime — no contracts, cancel whenever you want.
          </p>
        </section>

        {/* Pricing cards */}
        <Pricing />

        {/* FAQ */}
        <PricingFAQ />

        {/* CTA */}
        <CTABanner />
      </main>
      <Footer />
    </div>
  );
}

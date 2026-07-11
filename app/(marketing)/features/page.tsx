import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Features } from "@/components/marketing/Features";
import { CTABanner } from "@/components/marketing/CTABanner";

export const metadata: Metadata = {
  title: "Features — ScriptIQ",
  description:
    "Explore all ScriptIQ features: instant AI grading, OCR text extraction, subject analytics, PDF export, and more.",
};

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <section className="pt-28 pb-4 text-center px-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-xs font-semibold mb-4">
            🚀 Everything You Need
          </div>
          <h1 className="text-4xl md:text-5xl font-bold font-heading mb-4">
            Powerful <span className="gradient-text">Features</span>
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            From instant AI grading to deep analytics — ScriptIQ gives you every tool to evaluate smarter and study better.
          </p>
        </section>
        <Features />
        <CTABanner />
      </main>
      <Footer />
    </div>
  );
}

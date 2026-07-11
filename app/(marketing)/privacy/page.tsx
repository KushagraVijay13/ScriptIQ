import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy — ScriptIQ",
  description: "ScriptIQ privacy policy — how we collect, use, and protect your data.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="pt-28 pb-20 px-4">
        <div className="container mx-auto max-w-3xl">
          <div className="mb-10">
            <h1 className="text-4xl font-bold font-heading mb-2">Privacy <span className="gradient-text">Policy</span></h1>
            <p className="text-muted-foreground text-sm">Last updated: July 1, 2026</p>
          </div>

          <div className="prose prose-slate dark:prose-invert max-w-none space-y-8 text-sm leading-relaxed text-foreground">
            <section>
              <h2 className="text-xl font-bold mb-3">1. Introduction</h2>
              <p className="text-muted-foreground">ScriptIQ (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you use our AI-powered exam evaluation platform at scriptiq.ai.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">2. Information We Collect</h2>
              <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                <li><strong className="text-foreground">Account information:</strong> Name, email address, and password (hashed) when you create an account.</li>
                <li><strong className="text-foreground">Answer sheet files:</strong> PDFs and images you upload for evaluation. These are processed and not permanently stored beyond 30 days.</li>
                <li><strong className="text-foreground">Evaluation results:</strong> Scores, grades, AI feedback, and question-level breakdowns generated from your uploads.</li>
                <li><strong className="text-foreground">Usage data:</strong> Pages visited, features used, and session duration to improve the platform.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">3. How We Use Your Information</h2>
              <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                <li>To provide and improve the ScriptIQ evaluation service.</li>
                <li>To send evaluation results and performance summaries to your registered email.</li>
                <li>To personalise your analytics dashboard and AI-generated study recommendations.</li>
                <li>To process payments and manage subscriptiqns.</li>
                <li>To comply with legal obligations.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">4. Data Retention</h2>
              <p className="text-muted-foreground">Answer sheet files are automatically deleted from our servers after processing (within 24 hours). Evaluation results and account data are retained for as long as your account is active, or up to 90 days after account deletion.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">5. Third-Party Services</h2>
              <p className="text-muted-foreground">We use Google Gemini AI for evaluation processing. Files sent to the AI are governed by Google&apos;s data processing terms. We do not sell your data to third parties.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">6. Your Rights</h2>
              <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                <li>Access and download your personal data at any time.</li>
                <li>Request deletion of your account and associated data.</li>
                <li>Opt out of marketing emails at any time.</li>
                <li>Contact us to correct inaccurate data.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">7. Contact Us</h2>
              <p className="text-muted-foreground">For privacy-related inquiries, email us at <a href="mailto:privacy@scriptiq.ai" className="text-primary hover:underline">privacy@scriptiq.ai</a> or visit our <a href="/contact" className="text-primary hover:underline">contact page</a>.</p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Terms of Service — ScriptIQ",
  description: "ScriptIQ terms of service — rules and guidelines for using our platform.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="pt-28 pb-20 px-4">
        <div className="container mx-auto max-w-3xl">
          <div className="mb-10">
            <h1 className="text-4xl font-bold font-heading mb-2">Terms of <span className="gradient-text">Service</span></h1>
            <p className="text-muted-foreground text-sm">Last updated: July 1, 2026</p>
          </div>

          <div className="space-y-8 text-sm leading-relaxed">
            <section>
              <h2 className="text-xl font-bold mb-3">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground">By accessing or using ScriptIQ (&quot;Service&quot;), you agree to be bound by these Terms of Service. If you do not agree, do not use the Service.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">2. Use of the Service</h2>
              <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                <li>You must be at least 13 years old to use ScriptIQ.</li>
                <li>You are responsible for maintaining the security of your account.</li>
                <li>You may not use the Service to upload content that is illegal, harmful, or violates the rights of others.</li>
                <li>You may not attempt to reverse-engineer, copy, or resell the Service.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">3. Evaluation Accuracy</h2>
              <p className="text-muted-foreground">ScriptIQ provides AI-generated evaluation results for educational purposes. Results are advisory and not a substitute for official exam grading. We do not guarantee 100% accuracy and are not liable for decisions made based on evaluation results.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">4. Subscriptiqns & Billing</h2>
              <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                <li>Free plan: 10 evaluations per month at no cost.</li>
                <li>Paid plans are billed monthly or annually in advance.</li>
                <li>You may cancel at any time. No refunds are provided for partial billing periods.</li>
                <li>Prices may change with 30 days&apos; notice.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">5. Intellectual Property</h2>
              <p className="text-muted-foreground">You retain ownership of the answer sheets and content you upload. ScriptIQ retains ownership of the platform, AI models, and generated evaluation reports. You grant us a limited license to process your content solely to provide the Service.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">6. Limitation of Liability</h2>
              <p className="text-muted-foreground">ScriptIQ is provided &quot;as is&quot;. To the maximum extent permitted by law, we are not liable for any indirect, incidental, or consequential damages arising from your use of the Service.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">7. Termination</h2>
              <p className="text-muted-foreground">We reserve the right to suspend or terminate accounts that violate these terms. You may delete your account at any time from Settings → Security.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">8. Contact</h2>
              <p className="text-muted-foreground">For terms-related questions, contact us at <a href="mailto:legal@scriptiq.ai" className="text-primary hover:underline">legal@scriptiq.ai</a>.</p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Cookie Policy — ScriptIQ",
  description: "ScriptIQ cookie policy — how we use cookies and similar technologies.",
};

const cookieTypes = [
  {
    name: "Strictly Necessary",
    canDisable: false,
    examples: "Authentication session, CSRF tokens, language preference",
    purpose: "These cookies are essential for the website to function. They cannot be disabled.",
  },
  {
    name: "Analytics",
    canDisable: true,
    examples: "Page views, feature usage, session duration",
    purpose: "Help us understand how users interact with ScriptIQ so we can improve the platform. All data is anonymised.",
  },
  {
    name: "Preferences",
    canDisable: true,
    examples: "Theme selection (dark/light mode), sidebar state",
    purpose: "Remember your settings and preferences between visits.",
  },
  {
    name: "Marketing",
    canDisable: true,
    examples: "Ad attribution, referral tracking",
    purpose: "Used to measure the effectiveness of our marketing campaigns. We do not sell this data.",
  },
];

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="pt-28 pb-20 px-4">
        <div className="container mx-auto max-w-3xl">
          <div className="mb-10">
            <h1 className="text-4xl font-bold font-heading mb-2">Cookie <span className="gradient-text">Policy</span></h1>
            <p className="text-muted-foreground text-sm">Last updated: July 1, 2026</p>
          </div>

          <div className="space-y-8 text-sm leading-relaxed">
            <section>
              <h2 className="text-xl font-bold mb-3">What Are Cookies?</h2>
              <p className="text-muted-foreground">Cookies are small text files stored on your device when you visit a website. They help the website remember your preferences, keep you logged in, and understand how the site is being used.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-4">Cookies We Use</h2>
              <div className="space-y-4">
                {cookieTypes.map((ct) => (
                  <div key={ct.name} className="p-5 rounded-xl border border-border bg-card">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold">{ct.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${ct.canDisable ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400" : "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400"}`}>
                        {ct.canDisable ? "Optional" : "Required"}
                      </span>
                    </div>
                    <p className="text-muted-foreground mb-2">{ct.purpose}</p>
                    <p className="text-xs text-muted-foreground"><strong className="text-foreground">Examples:</strong> {ct.examples}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">Managing Cookies</h2>
              <p className="text-muted-foreground">You can control cookies through your browser settings. Disabling strictly necessary cookies may affect your ability to log in and use ScriptIQ. To manage optional cookies, visit your browser&apos;s privacy settings.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">Contact</h2>
              <p className="text-muted-foreground">Questions? Email us at <a href="mailto:privacy@scriptiq.ai" className="text-primary hover:underline">privacy@scriptiq.ai</a>.</p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

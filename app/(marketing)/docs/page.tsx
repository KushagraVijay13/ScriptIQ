import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Code, Zap, Lock, BookOpen } from "lucide-react";

export const metadata: Metadata = {
  title: "API Docs — ScriptIQ",
  description: "ScriptIQ developer documentation. REST API for evaluation, paper generation, and analytics.",
};

const endpoints = [
  { method: "POST", path: "/api/evaluate/upload", desc: "Upload an answer sheet file for AI evaluation", badge: "bg-blue-500" },
  { method: "POST", path: "/api/evaluate/process", desc: "Start OCR and AI evaluation on an uploaded file", badge: "bg-blue-500" },
  { method: "POST", path: "/api/generate-paper", desc: "Generate a question paper with AI", badge: "bg-blue-500" },
  { method: "GET", path: "/api/analytics", desc: "Get evaluation analytics for the authenticated user", badge: "bg-green-500" },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="pt-28 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-xs font-semibold mb-4">
              <Code className="h-3.5 w-3.5" /> Developer API
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-heading mb-4">
              API <span className="gradient-text">Documentation</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Integrate ScriptIQ into your own applications. The REST API is available on Pro and Premium plans.
            </p>
          </div>

          {/* Beta notice */}
          <div className="mb-10 p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 text-sm text-amber-700 dark:text-amber-400">
            🚧 <strong>API in Beta:</strong> The public API is currently in private beta. Sign up at{" "}
            <a href="/contact" className="underline font-medium">contact us</a> to request access.
          </div>

          {/* Authentication */}
          <section className="mb-10">
            <div className="flex items-center gap-3 mb-4">
              <Lock className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold">Authentication</h2>
            </div>
            <p className="text-muted-foreground text-sm mb-4">All API requests must include your API key in the request header:</p>
            <div className="bg-slate-950 text-slate-100 rounded-xl p-5 font-mono text-sm overflow-x-auto">
              <span className="text-slate-500"># Header</span>{"\n"}
              Authorization: Bearer YOUR_API_KEY
            </div>
          </section>

          {/* Base URL */}
          <section className="mb-10">
            <div className="flex items-center gap-3 mb-4">
              <Zap className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold">Base URL</h2>
            </div>
            <div className="bg-slate-950 text-slate-100 rounded-xl p-5 font-mono text-sm">
              https://scriptiq.ai/api/v1
            </div>
          </section>

          {/* Endpoints */}
          <section className="mb-10">
            <div className="flex items-center gap-3 mb-4">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold">Endpoints</h2>
            </div>
            <div className="space-y-3">
              {endpoints.map((ep) => (
                <div key={ep.path} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:shadow-sm transition-all">
                  <span className={`text-xs font-bold px-2 py-1 rounded text-white ${ep.badge} flex-shrink-0`}>
                    {ep.method}
                  </span>
                  <code className="text-sm font-mono text-primary">{ep.path}</code>
                  <span className="text-sm text-muted-foreground ml-auto hidden md:block">{ep.desc}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Rate limits */}
          <section>
            <h2 className="text-xl font-bold mb-4">Rate Limits</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 pr-6 text-muted-foreground font-medium">Plan</th>
                    <th className="text-left py-2 pr-6 text-muted-foreground font-medium">Requests / min</th>
                    <th className="text-left py-2 text-muted-foreground font-medium">Evaluations / month</th>
                  </tr>
                </thead>
                <tbody>
                  {[["Pro", "30", "100"], ["Premium", "120", "Unlimited"], ["Institution", "500", "Unlimited"]].map(([plan, rpm, monthly]) => (
                    <tr key={plan} className="border-b border-border last:border-0">
                      <td className="py-3 pr-6 font-medium">{plan}</td>
                      <td className="py-3 pr-6 text-muted-foreground">{rpm}</td>
                      <td className="py-3 text-muted-foreground">{monthly}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

"use client";

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Input } from "@/components/ui/input";
import { Search, ChevronDown, ChevronUp, BookOpen, Upload, BarChart3, Settings, CreditCard, Shield } from "lucide-react";

const categories = [
  {
    icon: Upload,
    title: "Getting Started",
    color: "text-blue-500 bg-blue-500/10",
    articles: [
      { q: "How do I upload my first answer sheet?", a: "Go to Upload & Evaluate from the sidebar. Drop your PDF, PNG, or JPG file (max 10 MB) into the upload zone. Select the subject, exam type, and total marks, then click 'Start AI Evaluation'. The AI will grade your paper in seconds." },
      { q: "What file formats are supported?", a: "ScriptIQ supports PDF, PNG, JPG, and JPEG files up to 10 MB. Both handwritten and typed answer sheets are supported. For best results, ensure the image is clear, well-lit, and all pages are in a single file." },
      { q: "How do I create an account?", a: "Click 'Get Started Free' on the homepage or visit /signup. You can sign up with your email and password, or continue with your Google account for a faster experience. No credit card required." },
    ],
  },
  {
    icon: BarChart3,
    title: "Evaluations & Analytics",
    color: "text-teal-500 bg-teal-500/10",
    articles: [
      { q: "How accurate is the AI grading?", a: "Our AI achieves 90%+ accuracy on structured answer sheets. For descriptive answers, it provides reasoning traces you can review. The model is powered by Google Gemini 2.5 Flash trained on thousands of exam papers." },
      { q: "Where can I see my past evaluations?", a: "All your completed evaluations appear in the Saved Reports section. Click any report to view the full breakdown, subject scores, AI feedback, and question-level analysis." },
      { q: "What is the Analytics page for?", a: "The Analytics page shows your performance trends over time, subject comparisons, score distributions, and a subject mastery radar chart. It updates automatically as you complete more evaluations." },
    ],
  },
  {
    icon: BookOpen,
    title: "Generate Paper",
    color: "text-purple-500 bg-purple-500/10",
    articles: [
      { q: "How do I generate a question paper?", a: "Go to Generate Paper from the sidebar. Select your subject, grade, difficulty, paper type (MCQ/Descriptive/Mixed), total marks, and duration. Optionally specify topics. Click 'Generate Paper with AI' and your paper will be ready in seconds." },
      { q: "Can I download the generated paper as a PDF?", a: "Yes. Once a paper is generated, click 'Export / Print PDF' to open the browser print dialog and save as PDF. You can also download the Answer Key separately using the 'Download Answer Key' button." },
    ],
  },
  {
    icon: CreditCard,
    title: "Billing & Plans",
    color: "text-amber-500 bg-amber-500/10",
    articles: [
      { q: "How many free evaluations do I get?", a: "The Free plan includes 10 evaluations per month, renewed on the 1st of each month. No credit card is required. You can upgrade to Pro (100/month) or Premium (unlimited) at any time." },
      { q: "Can I cancel my subscriptiqn?", a: "Yes, you can cancel at any time from Settings → Subscriptiqn. Your plan will remain active until the end of the billing period, after which you'll revert to the Free tier." },
    ],
  },
  {
    icon: Settings,
    title: "Account & Settings",
    color: "text-green-500 bg-green-500/10",
    articles: [
      { q: "How do I update my profile information?", a: "Go to Settings → Profile. You can update your name, email, grade level, role, and school. Click 'Save Changes' when done." },
      { q: "How do I switch between light and dark mode?", a: "Go to Settings → Appearance, or click the moon/sun icon in the top-right header. You can choose Light, Dark, or System preference." },
    ],
  },
  {
    icon: Shield,
    title: "Privacy & Security",
    color: "text-red-500 bg-red-500/10",
    articles: [
      { q: "Is my answer sheet data stored?", a: "Evaluation files are processed in memory and not permanently stored on our servers. Evaluation results (scores, grades, feedback) are saved to your account for 30 days, unless you delete them." },
      { q: "How do I delete my account?", a: "Go to Settings → Security → Danger Zone → Delete Account. You'll be asked to confirm. This permanently deletes your account and all associated data and cannot be undone." },
    ],
  },
];

function ArticleAccordion({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-4 text-left gap-3 hover:text-primary transition-colors"
      >
        <span className="text-sm font-medium">{q}</span>
        {open ? <ChevronUp className="h-4 w-4 flex-shrink-0 text-primary" /> : <ChevronDown className="h-4 w-4 flex-shrink-0 text-muted-foreground" />}
      </button>
      {open && <p className="pb-4 text-sm text-muted-foreground leading-relaxed">{a}</p>}
    </div>
  );
}

export default function HelpPage() {
  const [search, setSearch] = useState("");
  const filtered = categories.map((cat) => ({
    ...cat,
    articles: cat.articles.filter(
      (a) =>
        a.q.toLowerCase().includes(search.toLowerCase()) ||
        a.a.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((cat) => cat.articles.length > 0);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="pt-28 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-bold font-heading mb-4">
              Help <span className="gradient-text">Center</span>
            </h1>
            <p className="text-muted-foreground mb-6">Find answers to common questions about ScriptIQ.</p>
            <div className="relative max-w-md mx-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="help-search"
                className="pl-10"
                placeholder="Search help articles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-6">
            {(search ? filtered : categories).map((cat) => (
              <div key={cat.title} className="rounded-2xl border border-border bg-card overflow-hidden">
                <div className="flex items-center gap-3 px-6 py-4 border-b border-border">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${cat.color}`}>
                    <cat.icon className="h-4 w-4" />
                  </div>
                  <h2 className="font-bold">{cat.title}</h2>
                </div>
                <div className="px-6">
                  {cat.articles.map((art) => (
                    <ArticleAccordion key={art.q} q={art.q} a={art.a} />
                  ))}
                </div>
              </div>
            ))}
            {search && filtered.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <Search className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p>No articles found for &quot;{search}&quot;</p>
              </div>
            )}
          </div>

          <p className="text-center text-sm text-muted-foreground mt-10">
            Still stuck?{" "}
            <a href="/contact" className="text-primary font-semibold hover:underline">Contact our support team →</a>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

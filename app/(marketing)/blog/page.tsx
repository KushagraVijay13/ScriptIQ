import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CTABanner } from "@/components/marketing/CTABanner";
import { BookOpen, Clock, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Blog — ScriptIQ",
  description: "Tips, guides, and insights on AI-powered exam evaluation, study strategies, and student performance analytics.",
};

const posts = [
  {
    slug: "how-ai-grades-answer-sheets",
    category: "AI & Technology",
    title: "How AI Grades Answer Sheets with 99% Accuracy",
    excerpt: "A deep dive into how ScriptIQ uses Gemini Vision to read handwritten answers, extract text via OCR, and apply subject-specific rubrics.",
    author: "ScriptIQ Team",
    date: "July 2, 2026",
    readTime: "5 min read",
    color: "from-blue-500 to-teal-400",
  },
  {
    slug: "top-study-strategies-2026",
    category: "Study Tips",
    title: "Top 5 Study Strategies That Actually Work in 2026",
    excerpt: "Spaced repetition, active recall, and how AI-powered feedback loops are changing the way students prepare for board exams.",
    author: "ScriptIQ Team",
    date: "June 25, 2026",
    readTime: "4 min read",
    color: "from-purple-500 to-pink-400",
  },
  {
    slug: "analytics-for-students",
    category: "Analytics",
    title: "Using Performance Analytics to Identify Your Weak Areas",
    excerpt: "How subject-wise analytics and trend charts in ScriptIQ help students pinpoint exactly where they need improvement.",
    author: "ScriptIQ Team",
    date: "June 18, 2026",
    readTime: "3 min read",
    color: "from-green-500 to-emerald-400",
  },
  {
    slug: "teachers-guide-to-ai-evaluation",
    category: "For Teachers",
    title: "A Teacher's Guide to AI-Assisted Evaluation",
    excerpt: "How teachers are using ScriptIQ to reduce grading time by 80% while providing richer, more consistent feedback.",
    author: "ScriptIQ Team",
    date: "June 10, 2026",
    readTime: "6 min read",
    color: "from-orange-500 to-amber-400",
  },
  {
    slug: "cbse-board-exam-tips",
    category: "Exam Prep",
    title: "CBSE Board Exam 2026: What Toppers Do Differently",
    excerpt: "Analysis of 1,000+ top-scoring answer sheets reveals patterns in how toppers structure answers, manage time, and handle tricky questions.",
    author: "ScriptIQ Team",
    date: "June 3, 2026",
    readTime: "7 min read",
    color: "from-teal-500 to-cyan-400",
  },
  {
    slug: "generate-paper-feature",
    category: "Product",
    title: "Introducing AI Question Paper Generator",
    excerpt: "Generate board-standard question papers for any subject in seconds. Customizable marks, difficulty, and question types.",
    author: "ScriptIQ Team",
    date: "May 28, 2026",
    readTime: "2 min read",
    color: "from-violet-500 to-indigo-400",
  },
];

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="pt-28 pb-20 px-4">
        <div className="container mx-auto max-w-5xl">
          {/* Header */}
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-xs font-semibold mb-4">
              <BookOpen className="h-3.5 w-3.5" /> ScriptIQ Blog
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-heading mb-4">
              Insights & <span className="gradient-text">Resources</span>
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Tips, guides, and insights on AI-powered evaluation, study strategies, and exam preparation.
            </p>
          </div>

          {/* Featured post */}
          <div className="mb-8 rounded-2xl overflow-hidden border border-border bg-card hover:shadow-lg transition-all group cursor-pointer">
            <div className={`h-48 bg-gradient-to-br ${posts[0].color} flex items-center justify-center`}>
              <BookOpen className="h-16 w-16 text-white/40" />
            </div>
            <div className="p-8">
              <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">{posts[0].category}</span>
              <h2 className="text-2xl font-bold font-heading mt-3 mb-2 group-hover:text-primary transition-colors">{posts[0].title}</h2>
              <p className="text-muted-foreground mb-4">{posts[0].excerpt}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{posts[0].readTime}</span>
                  <span>·</span>
                  <span>{posts[0].date}</span>
                </div>
                <span className="text-primary text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                  Read More <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </div>

          {/* Posts grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.slice(1).map((post) => (
              <div key={post.slug} className="rounded-2xl border border-border bg-card hover:shadow-md transition-all group cursor-pointer overflow-hidden">
                <div className={`h-28 bg-gradient-to-br ${post.color} flex items-center justify-center`}>
                  <BookOpen className="h-8 w-8 text-white/40" />
                </div>
                <div className="p-5">
                  <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">{post.category}</span>
                  <h3 className="font-bold mt-2 mb-1.5 group-hover:text-primary transition-colors leading-snug">{post.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{post.excerpt}</p>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>{post.readTime}</span>
                    <span>·</span>
                    <span>{post.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <CTABanner />
      <Footer />
    </div>
  );
}

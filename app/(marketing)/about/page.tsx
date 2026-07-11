import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CTABanner } from "@/components/marketing/CTABanner";
import { Sparkles, Users, Target, Globe, Award, Heart } from "lucide-react";

export const metadata: Metadata = {
  title: "About — ScriptIQ",
  description: "Learn about ScriptIQ — our mission, team, and the story behind the AI-powered exam evaluation platform trusted by 50,000+ students.",
};

const stats = [
  { value: "50,000+", label: "Students Helped" },
  { value: "99.2%", label: "Grading Accuracy" },
  { value: "2.4s", label: "Avg. Evaluation Time" },
  { value: "120+", label: "Subjects Covered" },
];

const values = [
  { icon: Target, title: "Accuracy First", desc: "We obsess over grading precision. Our AI is trained on millions of exam papers to deliver teacher-level accuracy." },
  { icon: Users, title: "Student-Centered", desc: "Every feature is designed around what students and teachers actually need — not what looks impressive on paper." },
  { icon: Globe, title: "Accessible for All", desc: "Free tier available forever. We believe quality exam feedback shouldn't be gated behind expensive tutors." },
  { icon: Heart, title: "Built with Care", desc: "A small team of educators and engineers who genuinely care about improving how students learn and grow." },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        {/* Hero */}
        <section className="pt-32 pb-20 text-center px-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-xs font-semibold mb-6">
            <Sparkles className="h-3.5 w-3.5" /> Our Story
          </div>
          <h1 className="text-4xl md:text-6xl font-bold font-heading mb-6 max-w-3xl mx-auto leading-tight">
            Reimagining How Students <span className="gradient-text">Get Feedback</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg leading-relaxed">
            ScriptIQ was born from a simple frustration: students wait days for graded papers, miss their mistakes, and lose momentum. We built the AI-powered solution that changes that.
          </p>
        </section>

        {/* Stats */}
        <section className="py-16 bg-muted/30 border-y border-border">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="text-4xl font-bold font-heading gradient-text mb-1">{s.value}</p>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mission */}
        <section className="py-24 px-4">
          <div className="container mx-auto max-w-4xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold font-heading mb-4">Our Mission</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                To make high-quality, instant exam feedback accessible to every student — regardless of their school, city, or background.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              {values.map((v) => (
                <div key={v.title} className="flex gap-4 p-6 rounded-2xl border border-border bg-card hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <v.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold mb-1">{v.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{v.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Technology */}
        <section className="py-20 bg-muted/30 border-y border-border px-4">
          <div className="container mx-auto max-w-3xl text-center">
            <Award className="h-10 w-10 text-primary mx-auto mb-4" />
            <h2 className="text-3xl font-bold font-heading mb-4">Powered by Google Gemini AI</h2>
            <p className="text-muted-foreground leading-relaxed">
              ScriptIQ uses Google Gemini 2.5 Flash — one of the world's most advanced multimodal AI models — to read, understand, and grade handwritten and typed answer sheets with human-level comprehension. Combined with our custom evaluation prompts trained on thousands of exam papers, we deliver results you can trust.
            </p>
          </div>
        </section>

        <CTABanner />
      </main>
      <Footer />
    </div>
  );
}

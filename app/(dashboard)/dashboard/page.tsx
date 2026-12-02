"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Area,
  AreaChart,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  PlusCircle,
  TrendingUp,
  FileText,
  ArrowUpRight,
  BookOpen,
  Target,
  BarChart3,
  CheckCircle2,
  ScanText,
  Award,
  Upload,
} from "lucide-react";
import { useUserStore } from "@/lib/user-store";
import {
  useEvaluationStore,
  computeDashboardStats,
  buildPerformanceTrend,
  getRecentEvaluations,
} from "@/lib/evaluation-store";

function RadialRing({
  score,
  color,
  size = 52,
}: {
  score: number;
  color: string;
  size?: number;
}) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => setAnimated(score), 150);
    return () => clearTimeout(timeout);
  }, [score]);

  const dashOffset = circ * (1 - animated / 100);

  return (
    <svg width={size} height={size} className="-rotate-90 shrink-0">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth="5.5"
        className="text-secondary"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={dashOffset}
        style={{ transition: "stroke-dashoffset 0.7s ease" }}
      />
    </svg>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg px-3.5 py-2.5 shadow-elevated text-sm">
        <p className="font-medium text-muted-foreground">{label}</p>
        <p className="text-foreground font-mono font-semibold mt-0.5 tabular-nums">
          {payload[0].value}%
        </p>
      </div>
    );
  }
  return null;
};

function EmptyDashboard({ firstName }: { firstName: string }) {
  const workflows = [
    {
      num: "01",
      icon: Upload,
      title: "Upload Answer Sheet",
      desc: "Drop a PDF or photo of handwritten or typed exam pages for step-by-step rubric grading.",
      cta: "Open Upload",
      href: "/upload",
    },
    {
      num: "02",
      icon: FileText,
      title: "Compose Question Paper",
      desc: "Build a formatted exam paper with Bloom's taxonomy coverage, custom mark splits, and answer keys.",
      cta: "Open Paper Studio",
      href: "/generate-paper",
    },
    {
      num: "03",
      icon: BarChart3,
      title: "Review Analytics",
      desc: "Inspect topic mastery trends, average scores, and subject breakdowns once scripts are graded.",
      cta: "View Analytics",
      href: "/analytics",
    },
  ];

  return (
    <div className="w-full max-w-[1440px] mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading tracking-tight">
            Workspace Overview
          </h1>
          <p className="text-muted-foreground mt-1 text-base">
            Welcome, {firstName}. Choose a workflow below to get started.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/generate-paper">
            <Button variant="outline" size="lg" className="gap-2">
              <FileText className="h-4 w-4" />
              Paper Studio
            </Button>
          </Link>
          <Link href="/upload">
            <Button id="new-evaluation-btn" size="lg" className="gap-2">
              <PlusCircle className="h-4 w-4" />
              New Evaluation
            </Button>
          </Link>
        </div>
      </div>

      <Card className="p-6 sm:p-8 shadow-card">
        <div className="grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <p className="text-xs font-mono uppercase tracking-wider text-primary font-semibold">
              Getting Started
            </p>
            <h2 className="text-2xl font-bold font-heading text-foreground">
              Grade your first answer script or draft a question paper
            </h2>
            <p className="text-base text-muted-foreground leading-relaxed max-w-2xl">
              Evaluated scripts automatically populate your score trend, subject mastery breakdown, and saved report library.
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            <Link href="/upload">
              <Button size="lg" className="gap-2">
                <Upload className="h-4 w-4" />
                Evaluate Script
              </Button>
            </Link>
            <Link href="/generate-paper">
              <Button size="lg" variant="outline" className="gap-2">
                <FileText className="h-4 w-4" />
                Compose Paper
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      <div className="grid md:grid-cols-3 gap-5">
        {workflows.map((wf) => (
          <Link key={wf.href} href={wf.href} className="group block">
            <Card className="p-6 h-full transition-colors group-hover:border-primary/40 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-5 pb-3.5 border-b border-border">
                  <span className="font-mono text-sm font-semibold text-primary">
                    {wf.num}
                  </span>
                  <div className="w-10 h-10 rounded-lg border border-border bg-secondary flex items-center justify-center text-foreground group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors">
                    <wf.icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="font-semibold text-lg text-foreground">{wf.title}</p>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{wf.desc}</p>
              </div>
              <div className="pt-5 mt-5 border-t border-border flex items-center justify-between text-sm font-medium text-primary">
                <span>{wf.cta}</span>
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="p-5 sm:p-6">
        <div className="grid sm:grid-cols-3 gap-5 divide-y sm:divide-y-0 sm:divide-x divide-border">
          {[
            { icon: Upload, label: "Input Formats", value: "PDF, PNG, JPG, DOCX" },
            { icon: ScanText, label: "Step Marking", value: "Line-by-line rubric trace" },
            { icon: Award, label: "Exports", value: "Print-ready papers & answer keys" },
          ].map((item, idx) => (
            <div key={item.label} className={idx > 0 ? "pt-4 sm:pt-0 sm:pl-6 flex items-center gap-3.5" : "flex items-center gap-3.5"}>
              <div className="w-10 h-10 rounded-lg bg-secondary border border-border flex items-center justify-center text-muted-foreground shrink-0">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">{item.label}</p>
                <p className="text-sm font-medium text-foreground mt-0.5">{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default function DashboardPage() {
  const user = useUserStore((state) => state.user);
  const firstName = user?.name ? user.name.split(" ")[0] : "User";
  const evaluations = useEvaluationStore((state) => state.evaluations);

  if (evaluations.length === 0) {
    return <EmptyDashboard firstName={firstName} />;
  }

  const { totalEvaluations, averageScore, bestScore, subjectProgress } = computeDashboardStats(evaluations);
  const performanceTrend = buildPerformanceTrend(evaluations);
  const recentEvals = getRecentEvaluations(evaluations, 5);

  const stats = [
    { label: "Evaluations", value: `${totalEvaluations}`, sub: "Completed scripts", icon: FileText },
    { label: "Average Score", value: `${Math.round(averageScore)}%`, sub: `Across ${subjectProgress.length} subject${subjectProgress.length === 1 ? "" : "s"}`, icon: TrendingUp },
    { label: "Highest Score", value: `${Math.round(bestScore)}%`, sub: "Best recorded result", icon: Award },
    { label: "Subjects", value: `${subjectProgress.length}`, sub: "Active curriculum tracks", icon: Target },
  ];

  return (
    <div className="space-y-6 w-full max-w-[1440px] mx-auto animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading tracking-tight">Overview</h1>
          <p className="text-muted-foreground mt-1 text-base">
            Academic performance summary for {firstName}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/generate-paper">
            <Button variant="outline" size="lg" className="gap-2">
              <FileText className="h-4 w-4" />
              Paper Studio
            </Button>
          </Link>
          <Link href="/upload">
            <Button id="new-evaluation-btn" size="lg" className="gap-2">
              <PlusCircle className="h-4 w-4" />
              New Evaluation
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((stat) => (
          <Card key={stat.label} className="shadow-xs">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                  {stat.label}
                </span>
                <stat.icon className="h-4.5 w-4.5 text-muted-foreground" />
              </div>
              <p className="text-3xl sm:text-4xl font-bold font-heading tabular-nums text-foreground">
                {stat.value}
              </p>
              <p className="text-sm text-muted-foreground mt-1.5">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-lg">Performance Trend</CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">Percentage score over time</p>
            </div>
            <span className="font-mono text-xs px-2.5 py-1 rounded border border-border bg-secondary text-muted-foreground">
              Score %
            </span>
          </CardHeader>
          <CardContent>
            {performanceTrend.length >= 2 ? (
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceTrend}>
                    <defs>
                      <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2.5}
                      fill="url(#scoreGrad)"
                      dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4, stroke: "hsl(var(--card))" }}
                      activeDot={{ r: 6, fill: "hsl(var(--primary))", stroke: "hsl(var(--card))", strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[250px] flex flex-col items-center justify-center gap-2.5 text-center border border-dashed border-border rounded-lg">
                <BarChart3 className="h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground max-w-xs">
                  Complete evaluations across multiple dates to view your score trend.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Subject Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {subjectProgress.length === 0 ? (
              <div className="py-8 flex flex-col items-center gap-2 text-center">
                <BookOpen className="h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">No subjects evaluated yet</p>
              </div>
            ) : (
              subjectProgress.map((s) => (
                <div key={s.subject} className="flex items-center gap-3.5">
                  <RadialRing score={s.score} color={s.color} size={48} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate text-foreground">{s.subject}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs font-mono font-semibold tabular-nums" style={{ color: s.color }}>
                        {s.score}%
                      </span>
                      {s.score >= 80 && (
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Strong
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
            <Link href="/upload" className="block pt-2">
              <Button variant="outline" className="w-full gap-2">
                <PlusCircle className="h-4 w-4" />
                Add Evaluation
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-border">
          <div>
            <CardTitle className="text-lg">Recent Evaluations</CardTitle>
            <p className="text-sm text-muted-foreground mt-0.5">Latest graded answer scripts</p>
          </div>
          <Link href="/saved-reports">
            <Button variant="ghost" size="sm" className="gap-1.5 text-sm">
              View all <ArrowUpRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {recentEvals.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between px-4 sm:px-6 py-4 hover:bg-secondary/35 transition-colors gap-3 sm:gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-lg border border-border bg-secondary flex items-center justify-center shrink-0">
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-base text-foreground truncate">{ev.subject}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                      {ev.examType} · {new Date(ev.createdAt).toLocaleDateString()}
                      {ev.processingTime ? ` · ${ev.processingTime}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-5 shrink-0">
                  <div className="hidden md:block w-32">
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums mb-1.5">
                      <span className="font-semibold text-foreground">
                        {ev.obtainedMarks}/{ev.totalMarks}
                      </span>
                      <span className="text-muted-foreground">{ev.percentage}%</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          ev.percentage >= 85
                            ? "bg-emerald-600"
                            : ev.percentage >= 70
                            ? "bg-primary"
                            : "bg-amber-600"
                        }`}
                        style={{ width: `${ev.percentage}%` }}
                      />
                    </div>
                  </div>

                  <Badge
                    variant={
                      ev.gradeLetter === "A+"
                        ? "success"
                        : ev.gradeLetter === "A"
                        ? "info"
                        : "warning"
                    }
                    className="font-mono font-semibold min-w-[40px] justify-center text-sm"
                  >
                    {ev.gradeLetter}
                  </Badge>

                  <Link href={`/evaluation/${ev.id}`}>
                    <Button variant="ghost" size="sm" className="text-sm gap-1">
                      Review <ArrowUpRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

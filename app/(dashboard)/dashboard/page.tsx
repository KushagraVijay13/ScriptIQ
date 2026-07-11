"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Area, AreaChart,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  PlusCircle, TrendingUp, FileText, Clock,
  ArrowUpRight, BookOpen, Target, Flame, BarChart3,
  Sparkles, ArrowRight, CheckCircle2, Brain, Award,
  Upload, Rocket, Star,
} from "lucide-react";
import { useUserStore } from "@/lib/user-store";
import {
  useEvaluationStore,
  computeDashboardStats,
  buildPerformanceTrend,
  getRecentEvaluations,
} from "@/lib/evaluation-store";

/* ── Radial progress ring ── */
function RadialRing({
  score,
  color,
  size = 56,
}: {
  score: number;
  color: string;
  size?: number;
}) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => setAnimated(score), 400);
    return () => clearTimeout(timeout);
  }, [score]);

  const dashOffset = circ * (1 - animated / 100);

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth="6" className="text-secondary" />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={dashOffset}
        style={{ transition: "stroke-dashoffset 1s ease 0.3s" }}
      />
    </svg>
  );
}

/* ── Animated counter ── */
function AnimCounter({ to, suffix = "", duration = 1500 }: { to: number; suffix?: string; duration?: number }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const observed = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !observed.current) {
        observed.current = true;
        const steps = 60;
        const inc = to / steps;
        let current = 0;
        const timer = setInterval(() => {
          current += inc;
          if (current >= to) { setVal(to); clearInterval(timer); }
          else setVal(Math.floor(current));
        }, duration / steps);
      }
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [to, duration]);

  return <span ref={ref}>{val}{suffix}</span>;
}

/* ── Custom chart tooltip ── */
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-xl px-4 py-2.5 shadow-xl text-sm">
        <p className="font-semibold text-foreground">{label}</p>
        <p className="text-primary font-bold">{payload[0].value}%</p>
      </div>
    );
  }
  return null;
};

/* ── Empty State ── */
function EmptyDashboard({ firstName }: { firstName: string }) {
  const steps = [
    { icon: Upload, title: "Upload Answer Sheet", desc: "Drop a PDF or image of your answer sheet", color: "from-primary to-primary/80", href: "/upload" },
    { icon: Brain, title: "AI Evaluates It", desc: "Gemini AI grades and analyses your answers", color: "from-violet-500 to-purple-400", href: null },
    { icon: BarChart3, title: "Get Deep Insights", desc: "See scores, trends, and personalized advice", color: "from-teal-500 to-green-400", href: null },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold font-heading">
            Welcome, <span className="gradient-text">{firstName}!</span> 👋
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Your dashboard is ready — start your first evaluation to see insights here.
          </p>
        </div>
        <Link href="/upload">
          <Button id="new-evaluation-btn" variant="gradient" className="btn-glow gap-2 h-11 px-6 rounded-xl font-semibold">
            <PlusCircle className="h-4 w-4" />
            New Evaluation
          </Button>
        </Link>
      </motion.div>

      {/* Hero empty state card */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="relative overflow-hidden border-primary/20 bg-gradient-to-br from-primary/5 via-background to-teal-500/5">
          {/* Decorative blobs */}
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

          <CardContent className="relative p-8 md:p-12 flex flex-col items-center text-center">
            {/* Icon */}
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
              <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-xl shadow-primary/25">
                <Rocket className="h-10 w-10 text-white" />
              </div>
            </div>

            <h2 className="text-2xl font-bold mb-2">No evaluations yet</h2>
            <p className="text-muted-foreground max-w-md mb-8">
              Upload your first answer sheet and let AI grade it instantly. Your performance trends, insights, and reports will appear right here.
            </p>

            <Link href="/upload">
              <Button variant="gradient" size="lg" className="btn-glow gap-2 px-8 font-semibold">
                <Sparkles className="h-4 w-4" />
                Start Your First Evaluation
              </Button>
            </Link>
          </CardContent>
        </Card>
      </motion.div>

      {/* How it works */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4 text-center">How it works</p>
        <div className="grid sm:grid-cols-3 gap-4">
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.08 }}
            >
              <Card className="group hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 relative overflow-hidden">
                <div className={`absolute inset-0 bg-gradient-to-br ${step.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
                <CardContent className="p-5">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center mb-4 shadow-md`}>
                    <step.icon className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-muted-foreground bg-secondary rounded-full w-5 h-5 flex items-center justify-center">
                      {i + 1}
                    </span>
                    <p className="font-bold">{step.title}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{step.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Quick actions */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid sm:grid-cols-3 gap-4"
      >
        {[
          { title: "Upload Answer Sheet", desc: "Start a new AI evaluation", href: "/upload", icon: PlusCircle, gradient: "from-primary to-primary/80", glow: "shadow-primary/25" },
          { title: "View Analytics", desc: "Deep performance insights", href: "/analytics", icon: BarChart3, gradient: "from-teal-600 to-teal-400", glow: "shadow-teal-500/25" },
          { title: "Saved Reports", desc: "Access past evaluations", href: "/saved-reports", icon: Award, gradient: "from-purple-600 to-purple-400", glow: "shadow-purple-500/25" },
        ].map((action, i) => (
          <Link key={action.href} href={action.href}>
            <motion.div
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.2 }}
              className={`group relative overflow-hidden rounded-2xl border border-border bg-card p-6 cursor-pointer shadow-sm hover:shadow-lg hover:${action.glow} transition-all duration-300`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${action.gradient} opacity-0 group-hover:opacity-5 transition-opacity rounded-2xl`} />
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center mb-4 shadow-md`}>
                <action.icon className="h-5 w-5 text-white" />
              </div>
              <p className="font-bold text-foreground">{action.title}</p>
              <p className="text-xs text-muted-foreground mt-1">{action.desc}</p>
              <ArrowUpRight className="absolute top-5 right-5 h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </motion.div>
          </Link>
        ))}
      </motion.div>
    </div>
  );
}

/* ── Main Dashboard ── */
export default function DashboardPage() {
  const user = useUserStore((state) => state.user);
  const firstName = user?.name ? user.name.split(" ")[0] : "User";
  const evaluations = useEvaluationStore((state) => state.evaluations);

  // If user has no evaluations, show the empty state
  if (evaluations.length === 0) {
    return <EmptyDashboard firstName={firstName} />;
  }

  // Derive real stats from the store
  const { totalEvaluations, averageScore, bestScore, subjectProgress } = computeDashboardStats(evaluations);
  const performanceTrend = buildPerformanceTrend(evaluations);
  const recentEvals = getRecentEvaluations(evaluations, 5);

  const stats = [
    { label: "Total Evaluations", value: totalEvaluations, suffix: "", sub: `${totalEvaluations} completed`, icon: FileText, color: "text-primary", bg: "bg-primary/10", border: "border-primary/20", trend: "neutral" },
    { label: "Average Score", value: Math.round(averageScore), suffix: "%", sub: `Best: ${bestScore.toFixed(1)}%`, icon: TrendingUp, color: "text-green-500", bg: "bg-green-500/10", border: "border-green-500/20", trend: "up" },
    { label: "Best Score", value: Math.round(bestScore), suffix: "%", sub: "Personal best", icon: Star, color: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-500/20", trend: "neutral" },
    { label: "Subjects Covered", value: subjectProgress.length, suffix: "", sub: "Unique subjects", icon: Target, color: "text-purple-500", bg: "bg-purple-500/10", border: "border-purple-500/20", trend: "neutral" },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold font-heading">
            Welcome back,{" "}
            <span className="gradient-text">{firstName}!</span>
            {" "}👋
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Here&apos;s your academic performance overview
          </p>
        </div>
        <Link href="/upload">
          <Button id="new-evaluation-btn" variant="gradient" className="btn-glow gap-2 h-11 px-6 rounded-xl font-semibold">
            <PlusCircle className="h-4 w-4" />
            New Evaluation
          </Button>
        </Link>
      </motion.div>

      {/* ── Stats Grid ── */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card className={`border ${stat.border} hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 overflow-hidden`}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</span>
                  <div className={`w-9 h-9 rounded-lg ${stat.bg} flex items-center justify-center`}>
                    <stat.icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                </div>
                <p className={`text-3xl font-bold font-heading ${stat.color}`}>
                  <AnimCounter to={stat.value} suffix={stat.suffix} />
                </p>
                <p className={`text-xs mt-1.5 ${stat.trend === "up" ? "text-green-500 font-medium" : "text-muted-foreground"}`}>
                  {stat.sub}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* ── Charts Row ── */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Performance Trend */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2"
        >
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle className="text-lg">Performance Trend</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">Score by month</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full" />
                <span className="text-xs text-muted-foreground">Score %</span>
              </div>
            </CardHeader>
            <CardContent>
              {performanceTrend.length >= 2 ? (
                <div className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={performanceTrend}>
                      <defs>
                        <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.08)" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="score"
                        stroke="hsl(var(--primary))"
                        strokeWidth={2.5}
                        fill="url(#scoreGrad)"
                        dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4, stroke: "#fff" }}
                        activeDot={{ r: 7, fill: "hsl(var(--primary))", stroke: "#fff", strokeWidth: 2 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[220px] flex flex-col items-center justify-center gap-3 text-center">
                  <BarChart3 className="h-10 w-10 text-muted-foreground/30" />
                  <p className="text-sm text-muted-foreground">
                    Complete evaluations across multiple months to see your trend
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Subject Progress */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Subject Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {subjectProgress.length === 0 ? (
                <div className="py-8 flex flex-col items-center gap-2 text-center">
                  <BookOpen className="h-8 w-8 text-muted-foreground/30" />
                  <p className="text-sm text-muted-foreground">No subjects yet</p>
                </div>
              ) : (
                subjectProgress.map((s, i) => (
                  <motion.div
                    key={s.subject}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.08 }}
                    className="flex items-center gap-3"
                  >
                    <RadialRing score={s.score} color={s.color} size={48} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{s.subject}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs font-bold" style={{ color: s.color }}>{s.score}%</span>
                        {s.score >= 80 && (
                          <span className="text-[10px] text-green-600 font-medium flex items-center gap-0.5">
                            <CheckCircle2 className="h-2.5 w-2.5" /> Good
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
              <Link href="/upload" className="block pt-2">
                <Button variant="outline" className="w-full gap-2 rounded-lg" size="sm">
                  <PlusCircle className="h-4 w-4" />
                  Add Evaluation
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ── Recent Evaluations ── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Evaluations</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">Your latest AI-graded results</p>
            </div>
            <Link href="/saved-reports">
              <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground hover:text-foreground text-xs">
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {recentEvals.map((ev, i) => (
                <motion.div
                  key={ev.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.55 + i * 0.06 }}
                  className="flex items-center justify-between px-6 py-4 hover:bg-muted/30 transition-colors"
                >
                  {/* Subject info */}
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{ev.subject}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {ev.examType} · {new Date(ev.createdAt).toLocaleDateString()} {ev.processingTime ? `· ⚡ ${ev.processingTime}` : ""}
                      </p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-3 md:gap-6">
                    {/* Progress bar */}
                    <div className="hidden md:block w-28">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-bold">{ev.obtainedMarks}/{ev.totalMarks}</span>
                      </div>
                      <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${
                            ev.percentage >= 85 ? "bg-green-500" :
                            ev.percentage >= 70 ? "bg-primary" : "bg-amber-500"
                          }`}
                          initial={{ width: 0 }}
                          animate={{ width: `${ev.percentage}%` }}
                          transition={{ duration: 0.8, delay: 0.6 + i * 0.06 }}
                        />
                      </div>
                    </div>

                    {/* Grade badge */}
                    <Badge
                      variant={ev.gradeLetter === "A+" ? "success" : ev.gradeLetter === "A" ? "info" : "warning"}
                      className="font-bold min-w-[36px] justify-center text-sm"
                    >
                      {ev.gradeLetter}
                    </Badge>

                    <Link href={`/evaluation/${ev.id}`}>
                      <Button variant="ghost" size="sm" className="text-xs gap-1 hover:bg-primary/10 hover:text-primary">
                        Details <ArrowUpRight className="h-3 w-3" />
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ── Quick Actions ── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65 }}
        className="grid sm:grid-cols-3 gap-4"
      >
        {[
          { title: "Upload Answer Sheet", desc: "Start a new AI evaluation", href: "/upload", icon: PlusCircle, gradient: "from-primary to-primary/80", glow: "shadow-primary/25" },
          { title: "View Analytics", desc: "Deep performance insights", href: "/analytics", icon: BarChart3, gradient: "from-teal-600 to-teal-400", glow: "shadow-teal-500/25" },
          { title: "Saved Reports", desc: "Access past evaluations", href: "/saved-reports", icon: Award, gradient: "from-purple-600 to-purple-400", glow: "shadow-purple-500/25" },
        ].map((action, i) => (
          <Link key={action.href} href={action.href}>
            <motion.div
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.2 }}
              className={`group relative overflow-hidden rounded-2xl border border-border bg-card p-6 cursor-pointer shadow-sm hover:shadow-lg hover:${action.glow} transition-all duration-300`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${action.gradient} opacity-0 group-hover:opacity-5 transition-opacity rounded-2xl`} />
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center mb-4 shadow-md`}>
                <action.icon className="h-5 w-5 text-white" />
              </div>
              <p className="font-bold text-foreground">{action.title}</p>
              <p className="text-xs text-muted-foreground mt-1">{action.desc}</p>
              <ArrowUpRight className="absolute top-5 right-5 h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </motion.div>
          </Link>
        ))}
      </motion.div>
    </div>
  );
}

"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Minus, BarChart3, PlusCircle } from "lucide-react";
import { useEvaluationStore } from "@/lib/evaluation-store";

const COLORS_BY_INDEX = ["#1D4ED8", "#0F766E", "#15803D", "#B45309", "#BE123C", "#4338CA"];

export default function AnalyticsPage() {
  const { evaluations } = useEvaluationStore();

  const stats = useMemo(() => {
    if (!evaluations.length) return null;
    const avg = Math.round(evaluations.reduce((s, e) => s + e.percentage, 0) / evaluations.length);
    const best = Math.max(...evaluations.map((e) => e.percentage));
    const worst = Math.min(...evaluations.map((e) => e.percentage));
    const bestSubject = evaluations.find((e) => e.percentage === best)?.subject ?? "—";
    const worstSubject = evaluations.find((e) => e.percentage === worst)?.subject ?? "—";
    return { avg, best, worst, bestSubject, worstSubject, total: evaluations.length };
  }, [evaluations]);

  const trendData = useMemo(() => {
    const sorted = [...evaluations].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    return sorted.slice(-8).map((e) => ({
      label: new Date(e.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      score: e.percentage,
      subject: e.subject,
    }));
  }, [evaluations]);

  const subjectData = useMemo(() => {
    const map: Record<string, { total: number; count: number }> = {};
    evaluations.forEach((e) => {
      const short = e.subject.replace(/\(.*?\)/g, "").trim().slice(0, 14);
      if (!map[short]) map[short] = { total: 0, count: 0 };
      map[short].total += e.percentage;
      map[short].count += 1;
    });
    return Object.entries(map).map(([subject, { total, count }]) => ({
      subject,
      avg: Math.round(total / count),
    }));
  }, [evaluations]);

  const distData = useMemo(() => {
    const buckets: Record<string, number> = { "90-100": 0, "80-89": 0, "70-79": 0, "60-69": 0, "<60": 0 };
    evaluations.forEach((e) => {
      if (e.percentage >= 90) buckets["90-100"]++;
      else if (e.percentage >= 80) buckets["80-89"]++;
      else if (e.percentage >= 70) buckets["70-79"]++;
      else if (e.percentage >= 60) buckets["60-69"]++;
      else buckets["<60"]++;
    });
    return Object.entries(buckets).map(([range, count]) => ({ range, count }));
  }, [evaluations]);

  const radarData = useMemo(
    () => subjectData.map((s) => ({ subject: s.subject, score: s.avg })),
    [subjectData]
  );

  if (!evaluations.length) {
    return (
      <div className="w-full max-w-[1440px] mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold font-heading tracking-tight">Analytics</h1>
          <p className="text-muted-foreground mt-1 text-base">
            Performance telemetry across subjects and exam types
          </p>
        </div>

        <Card className="border-dashed py-24 text-center">
          <CardContent className="space-y-4 max-w-sm mx-auto">
            <div className="w-12 h-12 rounded-xl border border-border bg-secondary flex items-center justify-center mx-auto text-primary">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div className="space-y-1.5">
              <p className="text-base font-semibold text-foreground">No analytics data yet</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Evaluate at least one answer script to unlock score trends, subject averages, and distribution charts.
              </p>
            </div>
            <Link href="/upload" className="inline-block pt-1">
              <Button className="gap-2">
                <PlusCircle className="h-4 w-4" />
                Evaluate First Script
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1440px] mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading tracking-tight">Analytics</h1>
          <p className="text-muted-foreground mt-1 text-base">
            Performance telemetry across all evaluated scripts
          </p>
        </div>
        <Link href="/upload">
          <Button size="lg" className="gap-2">
            <PlusCircle className="h-4 w-4" />
            New Evaluation
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Overall Average", value: `${stats!.avg}%`, trend: stats!.avg >= 70 ? "up" : "down" },
          { label: "Highest Score", value: `${stats!.best}%`, trend: "up" },
          { label: "Lowest Score", value: `${stats!.worst}%`, trend: "down" },
          { label: "Scripts Evaluated", value: `${stats!.total}`, trend: "neutral" },
        ].map((item) => (
          <Card key={item.label} className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                {item.label}
              </p>
              <p className="text-2xl font-bold font-heading tabular-nums mt-1">{item.value}</p>
            </div>
            {item.trend === "up" ? (
              <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : item.trend === "down" ? (
              <TrendingDown className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
            ) : (
              <Minus className="h-4 w-4 text-muted-foreground shrink-0" />
            )}
          </Card>
        ))}
      </div>

      {trendData.length >= 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Score Progression</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="score"
                    name="Score %"
                    stroke="#1D4ED8"
                    strokeWidth={2}
                    dot={{ r: 4, fill: "#1D4ED8" }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {subjectData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Average Score by Subject</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectData} barCategoryGap="20%">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="subject" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="avg" name="Avg Score %" radius={[4, 4, 0, 0]} maxBarSize={40}>
                      {subjectData.map((_, i) => (
                        <Cell key={i} fill={COLORS_BY_INDEX[i % COLORS_BY_INDEX.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Score Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="range" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} allowDecimals={false} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="Scripts" radius={[4, 4, 0, 0]} maxBarSize={44}>
                    {distData.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={
                          entry.range === "90-100"
                            ? "#15803D"
                            : entry.range === "80-89"
                              ? "#1D4ED8"
                              : entry.range === "70-79"
                                ? "#0F766E"
                                : entry.range === "60-69"
                                  ? "#B45309"
                                  : "#BE123C"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {radarData.length >= 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Subject Mastery Radar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar name="Score" dataKey="score" stroke="#1D4ED8" fill="#1D4ED8" fillOpacity={0.2} strokeWidth={2} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

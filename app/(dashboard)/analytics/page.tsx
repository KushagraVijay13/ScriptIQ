"use client";

import { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  LineChart, Line, BarChart, Bar, Cell, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Minus, BarChart3, PlusCircle } from "lucide-react";
import { useEvaluationStore } from "@/lib/evaluation-store";

const COLORS_BY_INDEX = ["#2563EB", "#14B8A6", "#22C55E", "#F59E0B", "#EF4444", "#8B5CF6"];

export default function AnalyticsPage() {
  const { evaluations } = useEvaluationStore();

  // ── Derived analytics from real data ──────────────────────────────────────
  const stats = useMemo(() => {
    if (!evaluations.length) return null;
    const avg = Math.round(evaluations.reduce((s, e) => s + e.percentage, 0) / evaluations.length);
    const best = Math.max(...evaluations.map((e) => e.percentage));
    const worst = Math.min(...evaluations.map((e) => e.percentage));
    const bestSubject = evaluations.find((e) => e.percentage === best)?.subject ?? "—";
    const worstSubject = evaluations.find((e) => e.percentage === worst)?.subject ?? "—";
    return { avg, best, worst, bestSubject, worstSubject, total: evaluations.length };
  }, [evaluations]);

  // Performance trend (last 6 evaluations by date, grouped by subject)
  const trendData = useMemo(() => {
    const sorted = [...evaluations].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    return sorted.slice(-8).map((e) => ({
      label: new Date(e.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      score: e.percentage,
      subject: e.subject,
    }));
  }, [evaluations]);

  // Subject averages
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

  // Score distribution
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

  // Radar data (subject mastery)
  const radarData = useMemo(() => subjectData.map((s) => ({ subject: s.subject, score: s.avg })), [subjectData]);

  // ── Empty state ────────────────────────────────────────────────────────────
  if (!evaluations.length) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold font-heading">Analytics</h1>
          <p className="text-muted-foreground mt-1">Detailed performance insights across all subjects</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-dashed border-2">
            <div className="text-center py-24 text-muted-foreground">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-teal-500/20 flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-8 w-8 text-blue-500/60" />
              </div>
              <p className="text-lg font-semibold text-foreground">No analytics yet</p>
              <p className="text-sm mt-1 mb-6 max-w-sm mx-auto">
                Complete your first evaluation to unlock performance trends, subject comparisons, and score distribution charts.
              </p>
              <Link href="/upload">
                <Button variant="gradient" className="gap-2 btn-glow">
                  <PlusCircle className="h-4 w-4" />
                  Start First Evaluation
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  // ── Full analytics view ────────────────────────────────────────────────────
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold font-heading">Analytics</h1>
        <p className="text-muted-foreground mt-1">Detailed performance insights across all subjects</p>
      </motion.div>

      {/* Summary badges */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex flex-wrap gap-3">
        {[
          { label: "Overall Average", value: `${stats!.avg}%`, trend: stats!.avg >= 70 ? "up" : "down" },
          { label: "Best Score", value: `${stats!.best}%`, trend: "up" },
          { label: "Lowest Score", value: `${stats!.worst}%`, trend: "down" },
          { label: "Evaluations Taken", value: `${stats!.total}`, trend: "neutral" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-3 bg-card text-card-foreground border border-border rounded-xl px-4 py-3 shadow-sm">
            {item.trend === "up" ? <TrendingUp className="h-4 w-4 text-green-500" /> : item.trend === "down" ? <TrendingDown className="h-4 w-4 text-red-500" /> : <Minus className="h-4 w-4 text-muted-foreground" />}
            <div>
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className="text-sm font-semibold">{item.value}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Performance trend */}
      {trendData.length >= 2 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardHeader><CardTitle>Score Trend (Recent Evaluations)</CardTitle></CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid var(--border)", background: "var(--card)" }} />
                    <Line type="monotone" dataKey="score" name="Score %" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 5, fill: "#2563EB" }} activeDot={{ r: 7 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Subject avg & distribution */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Subject averages */}
        {subjectData.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card>
              <CardHeader><CardTitle>Average Score by Subject</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={subjectData} barCategoryGap="20%">
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="subject" tick={{ fontSize: 10 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid var(--border)", background: "var(--card)" }} />
                      <Bar dataKey="avg" name="Avg Score %" radius={[6, 6, 0, 0]} maxBarSize={40}>
                        {subjectData.map((_, i) => (
                          <Cell key={i} fill={COLORS_BY_INDEX[i % COLORS_BY_INDEX.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Score distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <Card>
            <CardHeader><CardTitle>Score Distribution</CardTitle></CardHeader>
            <CardContent>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid var(--border)", background: "var(--card)" }} />
                    <Bar dataKey="count" name="Exams" radius={[6, 6, 0, 0]} maxBarSize={48}>
                      {distData.map((entry, i) => (
                        <Cell
                          key={i}
                          fill={
                            entry.range === "90-100" ? "#22C55E" :
                            entry.range === "80-89" ? "#2563EB" :
                            entry.range === "70-79" ? "#14B8A6" :
                            entry.range === "60-69" ? "#F59E0B" : "#EF4444"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Radar */}
      {radarData.length >= 3 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card>
            <CardHeader><CardTitle>Subject Mastery Overview</CardTitle></CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="var(--border)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                    <Radar name="Score" dataKey="score" stroke="#2563EB" fill="#2563EB" fillOpacity={0.25} strokeWidth={2.5} />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

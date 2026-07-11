"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Download,
  Share2,
  BookmarkPlus,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Sparkles,
  Clock,
  Target,
  Award,
  Key,
} from "lucide-react";
import { downloadEvaluationAnswerKey } from "@/lib/answer-key-exporter";

const subjectData = [
  { subject: "Algebra", marks: 85, total: 100, grade: "A" },
  { subject: "Geometry", marks: 72, total: 100, grade: "B+" },
  { subject: "Trigonometry", marks: 90, total: 100, grade: "A+" },
  { subject: "Calculus", marks: 65, total: 100, grade: "B" },
  { subject: "Statistics", marks: 78, total: 100, grade: "B+" },
];

const radarData = [
  { subject: "Algebra", A: 85, fullMark: 100 },
  { subject: "Geometry", A: 72, fullMark: 100 },
  { subject: "Trigonometry", A: 90, fullMark: 100 },
  { subject: "Calculus", A: 65, fullMark: 100 },
  { subject: "Statistics", A: 78, fullMark: 100 },
];

const pieData = [
  { name: "Correct", value: 32, color: "#22C55E" },
  { name: "Partial", value: 8, color: "#F59E0B" },
  { name: "Incorrect", value: 10, color: "#EF4444" },
];

const questionBreakdown = [
  { q: "Q1", topic: "Linear Equations", marks: 8, total: 10, status: "correct" },
  { q: "Q2", topic: "Quadratic Formula", marks: 10, total: 10, status: "correct" },
  { q: "Q3", topic: "Trigonometric Identities", marks: 9, total: 10, status: "correct" },
  { q: "Q4", topic: "Integration by Parts", marks: 6, total: 10, status: "partial" },
  { q: "Q5", topic: "Differential Equations", marks: 4, total: 10, status: "partial" },
  { q: "Q6", topic: "Coordinate Geometry", marks: 7, total: 10, status: "correct" },
];

const CustomBarTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card text-card-foreground border border-border rounded-xl px-3 py-2 shadow-lg text-sm">
        <p className="font-semibold">{label}</p>
        <p className="text-brand-blue">{payload[0].value}/100</p>
      </div>
    );
  }
  return null;
};

export default function EvaluationPage({ params }: { params: { id: string } }) {
  const totalMarks = 500;
  const obtainedMarks = 390;
  const percentage = (obtainedMarks / totalMarks) * 100;
  const grade = percentage >= 90 ? "A+" : percentage >= 80 ? "A" : percentage >= 70 ? "B+" : "B";

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-start justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold font-heading">Evaluation Results</h1>
            <p className="text-muted-foreground mt-1">
              Mathematics · Grade 12 · Mixed Exam
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" id="save-report-btn" className="gap-2">
            <BookmarkPlus className="h-4 w-4" />
            Save
          </Button>
          <Button variant="outline" size="sm" id="share-report-btn" className="gap-2">
            <Share2 className="h-4 w-4" />
            Share
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadEvaluationAnswerKey("Mathematics Grade 12 Board Exam", "Mathematics", "Grade 12", questionBreakdown)
            }
            className="gap-2 border-green-500/40 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/40"
            id="download-evaluation-key-btn"
          >
            <Key className="h-4 w-4" />
            Download Answer Key
          </Button>
          <Button size="sm" variant="gradient" id="download-report-btn" className="gap-2">
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Score",
            value: `${obtainedMarks}/${totalMarks}`,
            icon: Award,
            color: "text-brand-blue",
            bg: "bg-brand-blue/10",
          },
          {
            label: "Percentage",
            value: `${percentage.toFixed(1)}%`,
            icon: Target,
            color: "text-green-600",
            bg: "bg-green-100",
            sub: (
              <Progress
                value={percentage}
                variant={percentage >= 80 ? "success" : percentage >= 60 ? "default" : "warning"}
                className="mt-2"
              />
            ),
          },
          {
            label: "Grade",
            value: grade,
            icon: Award,
            color: "text-amber-600",
            bg: "bg-amber-100",
            sub: <Badge variant="success" className="mt-1 text-xs">Excellent</Badge>,
          },
          {
            label: "AI Processing",
            value: "2.4s",
            icon: Clock,
            color: "text-purple-600",
            bg: "bg-purple-100",
            sub: <p className="text-xs text-muted-foreground mt-1">Gemini 2.5 Flash</p>,
          },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-muted-foreground">{card.label}</span>
                  <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center`}>
                    <card.icon className={`h-4 w-4 ${card.color}`} />
                  </div>
                </div>
                <p className="text-2xl font-bold font-heading">{card.value}</p>
                {card.sub}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="overview" id="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="breakdown" id="tab-breakdown">Question Breakdown</TabsTrigger>
          <TabsTrigger value="feedback" id="tab-feedback">AI Feedback</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Bar Chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card>
                <CardHeader>
                  <CardTitle>Subject-wise Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={subjectData} barCategoryGap="30%">
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                        <Tooltip content={<CustomBarTooltip />} />
                        <Bar
                          dataKey="marks"
                          fill="#2563EB"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={48}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Radar Chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card>
                <CardHeader>
                  <CardTitle>Skill Radar</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="#e2e8f0" />
                        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
                        <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                        <Radar
                          name="Score"
                          dataKey="A"
                          stroke="#2563EB"
                          fill="#2563EB"
                          fillOpacity={0.2}
                          strokeWidth={2}
                        />
                        <Legend />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Pie + Subject list */}
          <div className="grid lg:grid-cols-5 gap-6">
            {/* Pie chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-2"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Answer Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {pieData.map((entry, i) => (
                            <Cell key={i} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-4 mt-2">
                    {pieData.map((d) => (
                      <div key={d.name} className="flex items-center gap-1.5 text-sm">
                        <div className="w-3 h-3 rounded-full" style={{ background: d.color }} />
                        <span className="text-muted-foreground">{d.name}</span>
                        <span className="font-semibold">{d.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Subject scores */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-3"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Subject Scores</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {subjectData.map((s) => (
                    <div key={s.subject}>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="font-medium">{s.subject}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-muted-foreground">{s.marks}/100</span>
                          <Badge
                            variant={
                              s.marks >= 85 ? "success" : s.marks >= 70 ? "info" : "warning"
                            }
                            className="text-xs"
                          >
                            {s.grade}
                          </Badge>
                        </div>
                      </div>
                      <Progress
                        value={s.marks}
                        variant={s.marks >= 85 ? "success" : s.marks >= 70 ? "default" : "warning"}
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        {/* Question Breakdown Tab */}
        <TabsContent value="breakdown">
          <Card>
            <CardHeader>
              <CardTitle>Question-wise Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {questionBreakdown.map((q) => (
                  <div
                    key={q.q}
                    className="flex items-center gap-4 p-4 rounded-xl border border-border hover:bg-accent/50 transition-colors"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        q.status === "correct"
                          ? "bg-green-100 text-green-600"
                          : q.status === "partial"
                          ? "bg-amber-100 text-amber-600"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {q.status === "correct" ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : q.status === "partial" ? (
                        <MinusCircle className="h-4 w-4" />
                      ) : (
                        <XCircle className="h-4 w-4" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm">{q.q}</span>
                        <span className="text-muted-foreground text-sm">— {q.topic}</span>
                      </div>
                      <Progress
                        value={(q.marks / q.total) * 100}
                        variant={
                          q.marks === q.total
                            ? "success"
                            : q.marks > q.total / 2
                            ? "default"
                            : "warning"
                        }
                        className="h-1.5"
                      />
                    </div>
                    <span className="text-sm font-semibold">
                      {q.marks}/{q.total}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Feedback Tab */}
        <TabsContent value="feedback" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Strengths */}
            <Card className="border-l-4 border-l-green-500">
              <CardHeader>
                <CardTitle className="text-green-600 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Strengths
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5">
                  {[
                    "Excellent understanding of Trigonometric identities and applications",
                    "Strong algebraic manipulation skills",
                    "Clear and systematic problem-solving approach",
                    "Good command over basic Geometry theorems",
                  ].map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                      {s}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Improvements */}
            <Card className="border-l-4 border-l-amber-500">
              <CardHeader>
                <CardTitle className="text-amber-600 flex items-center gap-2">
                  <TrendingDown className="h-5 w-5" />
                  Areas for Improvement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5">
                  {[
                    "Calculus integration techniques need more practice",
                    "Differential equation methods are weak",
                    "Statistical probability concepts need revision",
                    "Time management in descriptive questions",
                  ].map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <MinusCircle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                      {s}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* AI Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-brand-blue" />
                AI-Powered Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose max-w-none">
                <div className="bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 rounded-xl border border-brand-blue/10 p-5">
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    Based on your performance analysis, here are personalized recommendations to
                    improve your Mathematics score by an estimated <strong className="text-brand-blue">8-12%</strong>:
                  </p>
                  <ol className="space-y-3">
                    {[
                      {
                        title: "Practice Calculus daily",
                        desc: "Spend 30 min/day on integration and differentiation problems. Focus on NCERT exercises 7.1-7.8.",
                      },
                      {
                        title: "Revise Differential Equations",
                        desc: "Solve at least 5 problems daily from previous year CBSE papers. Focus on variable separable and homogeneous types.",
                      },
                      {
                        title: "Statistics deep dive",
                        desc: "Review Binomial, Poisson, and Normal distribution concepts. Practice 10 probability problems weekly.",
                      },
                      {
                        title: "Mock tests every weekend",
                        desc: "Take timed full-length tests to improve speed and accuracy under exam conditions.",
                      },
                    ].map((r, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-blue text-white text-xs font-bold flex items-center justify-center mt-0.5">
                          {i + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-sm">{r.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{r.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

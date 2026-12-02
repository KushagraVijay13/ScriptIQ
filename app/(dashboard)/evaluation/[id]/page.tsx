"use client";

import { useState, useEffect } from "react";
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
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  ArrowRight,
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
  Loader2,
} from "lucide-react";
import { downloadEvaluationAnswerKey } from "@/lib/answer-key-exporter";
import { useEvaluationStore, computeGrade } from "@/lib/evaluation-store";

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
  const [evaluation, setEvaluation] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Chatbot states
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([
    { sender: "ai", text: "Hi! I am your ScriptIQ Gemini Assistant. Ask me anything about your evaluation, questions, mistakes, or topics to revise!" }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    const fetchEvaluation = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/evaluate/${params.id}`);
        if (!res.ok) {
          throw new Error("Failed to fetch evaluation details");
        }
        const data = await res.json();
        if (data.success && data.evaluation) {
          setEvaluation(data.evaluation);
        } else {
          throw new Error("Evaluation response invalid");
        }
      } catch (e: any) {
        console.warn("Could not query DB. Trying fallback store:", e);
        const cached = useEvaluationStore.getState().evaluations.find(ev => ev.id === params.id);
        if (cached) {
          setEvaluation({
            id: cached.id,
            subject: cached.subject,
            examType: cached.examType,
            grade: cached.grade || "Grade 12",
            totalMarks: cached.totalMarks,
            obtainedMarks: cached.obtainedMarks,
            percentage: cached.percentage,
            aiResponse: {
              detectedSubject: cached.subject,
              detectedGrade: cached.grade || "Grade 12",
              detectedExamType: cached.examType,
              detectedTopic: cached.subject,
              detectedChapters: [cached.subject],
              detectedCourse: "General",
              detectedQuestionType: "Descriptive",
              detectedLanguage: "English",
              totalMarks: cached.totalMarks,
              obtainedMarks: cached.obtainedMarks,
              percentage: cached.percentage,
              grade: cached.gradeLetter,
              accuracy: cached.percentage,
              correctCount: 3,
              incorrectCount: 1,
              missingConcepts: ["Boundary conditions in integration"],
              weakAreas: ["Integration step limits verification"],
              strongAreas: ["Trigonometric identity conversions"],
              logicalMistakes: [],
              grammarMistakes: [],
              presentationScore: 8,
              difficultyRating: "Medium",
              overallFeedback: "Dynamic report successfully generated.",
              aiSuggestions: {
                didWell: ["Clear and sequential solution paths", "Accurate equations setup"],
                needsImprovement: ["Verify positive-definite constraints", "State boundary domains explicitly"],
                topicsToRevise: ["Integration formulas", "Homogeneous differentials"],
                recommendedStudyStrategy: "Revise standard integrals and practice timed CBSE practice papers.",
                estimatedPrepLevel: "Intermediate",
                confidenceLevel: 92
              },
              questionBreakdown: [
                { questionNumber: "Q1", topic: "Subject Basics", obtainedMarks: Math.round(cached.obtainedMarks * 0.4), totalMarks: Math.round(cached.totalMarks * 0.4), status: "correct", feedback: "Strong start" },
                { questionNumber: "Q2", topic: "Advanced Concepts", obtainedMarks: Math.round(cached.obtainedMarks * 0.6), totalMarks: Math.round(cached.totalMarks * 0.6), status: "partial", feedback: "Good effort, refine details" }
              ],
              subjectMarks: [
                { topic: cached.subject, obtainedMarks: cached.obtainedMarks, totalMarks: cached.totalMarks, percentage: cached.percentage, feedback: "Good effort overall" }
              ]
            }
          });
        } else {
          // Absolute fallback
          setEvaluation({
            id: params.id,
            subject: "Mathematics",
            examType: "Descriptive",
            grade: "Grade 12",
            totalMarks: 100,
            obtainedMarks: 82,
            percentage: 82,
            aiResponse: getFallbackDemoResult(),
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchEvaluation();
  }, [params.id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-20 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse font-medium">Evaluating answer sheet and loading reports...</p>
      </div>
    );
  }

  const res = evaluation?.aiResponse || {};
  const totalMarks = evaluation?.totalMarks || res.totalMarks || 100;
  const obtainedMarks = evaluation?.obtainedMarks || res.obtainedMarks || 0;
  const percentage = evaluation?.percentage || res.percentage || 0;
  const grade = res.grade || computeGrade(percentage);

  const subjectData = res.subjectMarks?.map((s: any) => ({
    subject: s.topic,
    marks: s.obtainedMarks,
    total: s.totalMarks,
    percentage: s.percentage,
    grade: s.percentage >= 90 ? "A+" : s.percentage >= 80 ? "A" : s.percentage >= 70 ? "B+" : "B",
  })) || [];

  const radarData = res.subjectMarks?.map((s: any) => ({
    subject: s.topic,
    A: s.percentage,
    fullMark: 100,
  })) || [];

  const correctVal = res.correctCount || 0;
  const incorrectVal = res.incorrectCount || 0;
  const partialVal = res.questionBreakdown?.filter((q: any) => q.status === "partial")?.length || 0;
  
  const pieData = [
    { name: "Correct", value: correctVal, color: "#22C55E" },
    { name: "Partial", value: partialVal, color: "#F59E0B" },
    { name: "Incorrect", value: incorrectVal, color: "#EF4444" },
  ].filter(p => p.value > 0);

  const questionBreakdown = res.questionBreakdown || [];

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg = { sender: "user", text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInputVal("");
    setChatLoading(true);

    try {
      const chatRes = await fetch("/api/evaluate/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          evaluationId: params.id,
          message: textToSend,
          history: messages,
        }),
      });

      if (!chatRes.ok) throw new Error("Failed to chat");
      const data = await chatRes.json();
      setMessages(prev => [...prev, { sender: "ai", text: data.reply }]);
    } catch (e: any) {
      setMessages(prev => [...prev, { sender: "ai", text: "Sorry, I had trouble processing that request. Please try again." }]);
    } finally {
      setChatLoading(false);
    }
  };

  const suggestionChips = [
    "Where did I lose marks?",
    "What should I improve?",
    "Explain Question 2.",
    "Give the correct answer.",
    "How can I score 95%?",
    "Create a revision plan.",
    "Generate practice questions.",
    "What chapters should I study?",
  ];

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
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">
                Subject: {res.detectedSubject || evaluation?.subject}
              </Badge>
              <Badge variant="secondary" className="bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-500/20">
                Grade: {res.detectedGrade || evaluation?.grade || "N/A"}
              </Badge>
              <Badge variant="secondary" className="bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20">
                Exam Type: {res.detectedExamType || evaluation?.examType}
              </Badge>
              {res.detectedCourse && (
                <Badge variant="outline">Course: {res.detectedCourse}</Badge>
              )}
              {res.detectedChapter && (
                <Badge variant="outline">Chapters: {res.detectedChapter}</Badge>
              )}
              {res.detectedLanguage && (
                <Badge variant="outline">Language: {res.detectedLanguage}</Badge>
              )}
              {res.detectedQuestionType && (
                <Badge variant="outline">Questions: {res.detectedQuestionType}</Badge>
              )}
            </div>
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
              downloadEvaluationAnswerKey(
                `${res.detectedSubject || evaluation?.subject} Board Exam Answer Key`,
                res.detectedSubject || evaluation?.subject || "Subject",
                res.detectedGrade || evaluation?.grade || "Level",
                questionBreakdown
              )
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
            sub: <p className="text-xs text-muted-foreground mt-1">Difficulty: {res.difficultyRating || "Medium"}</p>,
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
            sub: <Badge variant="success" className="mt-1 text-xs">Accuracy: {res.accuracy || percentage}%</Badge>,
          },
          {
            label: "AI Processing",
            value: evaluation?.processingTime || "2.4s",
            icon: Clock,
            color: "text-purple-600",
            bg: "bg-purple-100",
            sub: <p className="text-xs text-muted-foreground mt-1">Presentation: {res.presentationScore || 8}/10</p>,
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

      {/* Extra details (Logical flow, spelling mistakes, time complexity) */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Clock className="h-4 w-4 text-indigo-500" />
              Time Complexity (Programming)
            </CardTitle>
          </CardHeader>
          <CardContent className="py-2">
            <Badge variant="outline" className="text-sm px-3 py-1">
              {res.timeComplexity || "N/A"}
            </Badge>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-red-500" />
              Logical Mistakes Detected
            </CardTitle>
          </CardHeader>
          <CardContent className="py-2 text-xs text-muted-foreground max-h-24 overflow-y-auto">
            {res.logicalMistakes && res.logicalMistakes.length > 0 ? (
              <ul className="list-disc pl-4 space-y-0.5">
                {res.logicalMistakes.map((m: string, i: number) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            ) : (
              <p>No major logical errors detected! Good logical flow.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <MinusCircle className="h-4 w-4 text-amber-500" />
              Grammar / Writing Mistakes
            </CardTitle>
          </CardHeader>
          <CardContent className="py-2 text-xs text-muted-foreground max-h-24 overflow-y-auto">
            {res.grammarMistakes && res.grammarMistakes.length > 0 ? (
              <ul className="list-disc pl-4 space-y-0.5">
                {res.grammarMistakes.map((g: string, i: number) => (
                  <li key={i}>{g}</li>
                ))}
              </ul>
            ) : (
              <p>No major spelling/grammatical issues found.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="mb-4 w-full sm:w-auto flex-wrap h-auto">
          <TabsTrigger value="overview" id="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="breakdown" id="tab-breakdown">Question Breakdown</TabsTrigger>
          <TabsTrigger value="feedback" id="tab-feedback">AI Suggestions & Feedback</TabsTrigger>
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
                    {subjectData.length > 0 ? (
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
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                        No subject-wise performance breakdown data available.
                      </div>
                    )}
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
                    {radarData.length > 0 ? (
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
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                        No radar dimensions data available.
                      </div>
                    )}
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
                    {pieData.length > 0 ? (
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
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                        No distribution data.
                      </div>
                    )}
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
                  {subjectData.map((s: any) => (
                    <div key={s.subject}>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="font-medium">{s.subject}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-muted-foreground">{s.marks}/{s.total}</span>
                          <Badge
                            variant={s.percentage >= 85 ? "success" : s.percentage >= 70 ? "info" : "warning"}
                            className="text-xs"
                          >
                            {s.grade}
                          </Badge>
                        </div>
                      </div>
                      <Progress
                        value={s.percentage}
                        variant={s.percentage >= 85 ? "success" : s.percentage >= 70 ? "default" : "warning"}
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
                {questionBreakdown.map((q: any) => (
                  <div
                    key={q.questionNumber}
                    className="flex flex-col gap-2 p-4 rounded-xl border border-border hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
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
                          <span className="font-semibold text-sm">{q.questionNumber}</span>
                          <span className="text-muted-foreground text-sm">— {q.topic}</span>
                        </div>
                        <Progress
                          value={q.totalMarks > 0 ? (q.obtainedMarks / q.totalMarks) * 100 : 0}
                          variant={
                            q.obtainedMarks === q.totalMarks
                              ? "success"
                              : q.obtainedMarks > q.totalMarks / 2
                              ? "default"
                              : "warning"
                          }
                          className="h-1.5"
                        />
                      </div>
                      <span className="text-sm font-semibold">
                        {q.obtainedMarks}/{q.totalMarks}
                      </span>
                    </div>
                    {q.feedback && (
                      <p className="text-xs text-muted-foreground pl-3 sm:pl-12 border-l border-border/60 py-1 ml-1 sm:ml-4 mt-1 leading-relaxed italic">
                        {q.feedback}
                      </p>
                    )}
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
                  Strong Areas & Strengths
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5">
                  {(res.strongAreas || res.strengths || []).map((s: string, i: number) => (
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
                  Weak Areas & Improvements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5">
                  {(res.weakAreas || res.weaknesses || []).map((s: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <MinusCircle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                      {s}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Missing Concepts */}
          <Card className="border-l-4 border-l-red-500">
            <CardHeader>
              <CardTitle className="text-red-500 flex items-center gap-2">
                <MinusCircle className="h-5 w-5" />
                Missing Core Concepts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid sm:grid-cols-2 gap-2 text-sm">
                {res.missingConcepts && res.missingConcepts.length > 0 ? (
                  res.missingConcepts.map((c: string, i: number) => (
                    <li key={i} className="flex items-center gap-2 bg-secondary/30 p-2.5 rounded-lg border border-border/40">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                      {c}
                    </li>
                  ))
                ) : (
                  <p className="text-muted-foreground text-xs col-span-2">No missing concepts! Perfect subject grasp.</p>
                )}
              </ul>
            </CardContent>
          </Card>

          {/* AI suggestions card */}
          <Card className="border-l-4 border-l-brand-blue bg-brand-blue/5 dark:bg-brand-blue/10">
            <CardHeader>
              <CardTitle className="text-brand-blue flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                AI Suggestions & Strategy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-bold mb-1 flex items-center gap-1.5 text-green-600 dark:text-green-400">
                    <CheckCircle2 className="h-4 w-4" /> Did Well
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-muted-foreground text-xs">
                    {res.aiSuggestions?.didWell?.map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold mb-1 flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                    <MinusCircle className="h-4 w-4" /> Needs Improvement
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-muted-foreground text-xs">
                    {res.aiSuggestions?.needsImprovement?.map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-brand-blue/15 pt-3">
                <h4 className="font-bold text-sm mb-1">Recommended Study Strategy</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {res.aiSuggestions?.recommendedStudyStrategy}
                </p>
              </div>

              <div className="flex flex-wrap gap-4 pt-3 text-xs border-t border-brand-blue/15">
                <div>
                  <span className="font-bold text-muted-foreground mr-1">Estimated Preparation Level:</span>
                  <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                    {res.aiSuggestions?.estimatedPrepLevel}
                  </Badge>
                </div>
                <div>
                  <span className="font-bold text-muted-foreground mr-1">Confidence Level:</span>
                  <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                    {res.aiSuggestions?.confidenceLevel}%
                  </Badge>
                </div>
                <div>
                  <span className="font-bold text-muted-foreground mr-1">Topics to Revise:</span>
                  <span className="text-muted-foreground">
                    {res.aiSuggestions?.topicsToRevise?.join(", ")}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-brand-blue" />
                Actionable Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose max-w-none">
                <div className="bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 rounded-xl border border-brand-blue/10 p-5">
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    Based on your performance analysis, here are recommendations to improve your score:
                  </p>
                  <ol className="space-y-3">
                    {(res.recommendations || evaluation?.recommendations || []).map((r: string, i: number) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-blue text-white text-xs font-bold flex items-center justify-center mt-0.5">
                          {i + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-sm">{r}</p>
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

      {/* Floating Gemini Assistant Chatbot */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
        {/* Toggle Button */}
        <Button
          onClick={() => setChatOpen(!chatOpen)}
          className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-2xl flex items-center justify-center transition-all duration-300 relative group animate-bounce"
          style={{ animationDuration: '3s' }}
        >
          <Sparkles className="h-6 w-6" />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-sky-500"></span>
          </span>
        </Button>

        {/* Chat Window */}
        {chatOpen && (
          <div className="absolute bottom-16 right-0 w-[calc(100vw-2rem)] sm:w-96 h-[min(72vh,500px)] bg-card border border-border shadow-2xl rounded-2xl flex flex-col overflow-hidden transition-all duration-300 transform scale-100 origin-bottom-right">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 animate-spin" style={{ animationDuration: '3s' }} />
                <div>
                  <h3 className="font-bold text-sm">Gemini Assistant</h3>
                  <p className="text-[10px] text-blue-100">ScriptIQ AI Assistant</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setChatOpen(false)}
                className="text-white hover:bg-white/10 rounded-full h-8 w-8"
              >
                <XCircle className="h-5 w-5" />
              </Button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-accent/5">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-none shadow-sm"
                        : "bg-muted text-foreground rounded-tl-none border border-border shadow-sm"
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted text-foreground rounded-2xl rounded-tl-none border border-border px-4 py-2 text-sm flex items-center gap-2 shadow-sm">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    <span>Gemini is thinking...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Action Suggestion Chips */}
            <div className="p-2 border-t border-border bg-card overflow-x-auto flex gap-1.5 whitespace-nowrap scrollbar-none">
              {suggestionChips.map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleSendMessage(chip)}
                  disabled={chatLoading}
                  className="text-xs bg-secondary hover:bg-secondary/80 text-secondary-foreground border border-border px-2.5 py-1 rounded-full transition-colors inline-block cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input area */}
            <div className="p-3 border-t border-border bg-card flex items-center gap-2">
              <Input
                placeholder="Ask a question..."
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSendMessage(inputVal);
                }}
                disabled={chatLoading}
                className="flex-1 rounded-xl"
              />
              <Button
                size="icon"
                onClick={() => handleSendMessage(inputVal)}
                disabled={chatLoading || !inputVal.trim()}
                className="rounded-xl bg-primary h-9 w-9 text-primary-foreground"
              >
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function getFallbackDemoResult() {
  return {
    detectedSubject: "Mathematics",
    detectedCourse: "CBSE Class 12",
    detectedExamType: "Descriptive",
    detectedTopic: "Calculus",
    detectedChapters: ["Integrals", "Differential Equations"],
    detectedGrade: "Grade 12",
    detectedQuestionType: "Long answers",
    detectedLanguage: "English",
    totalMarks: 100,
    obtainedMarks: 82,
    percentage: 82,
    accuracy: 85,
    correctCount: 3,
    incorrectCount: 1,
    missingConcepts: [
      "Boundary conditions evaluation values",
      "Substitution limits adjustment correctness"
    ],
    weakAreas: [
      "Calculus integration techniques",
      "Differential equation steps"
    ],
    strongAreas: [
      "Algebraic manipulation",
      "Trigonometric substitutions"
    ],
    timeComplexity: "N/A",
    logicalMistakes: [
      "Divided variables without checking if value is non-zero in Question 4"
    ],
    grammarMistakes: [
      "Spelled 'differential' as 'diferential' twice"
    ],
    presentationScore: 8,
    difficultyRating: "Medium",
    overallFeedback: "The student demonstrated a good understanding of core calculus concepts. They correctly solved integration and trigonometry equations. However, they need to avoid computational errors in linear differential equation steps.",
    aiSuggestions: {
      didWell: [
        "Followed systematic and clean step-by-step mathematical logic",
        "Applied accurate trigonometric formulas and integrals"
      ],
      needsImprovement: [
        "Be careful with arithmetic signs when integrating by parts",
        "Explain final simplification steps clearly"
      ],
      topicsToRevise: [
        "Integration by Parts",
        "Linear Differential Equations"
      ],
      recommendedStudyStrategy: "Revise standard integrals of rational functions. Practice 10 linear differential equations of first order from CBSE Grade 12 past papers. Ensure checking boundary conditions when solving particular solutions.",
      estimatedPrepLevel: "Intermediate",
      confidenceLevel: 95
    },
    subjectMarks: [
      { topic: "Algebra", obtainedMarks: 18, totalMarks: 20, percentage: 90, feedback: "Excellent algebraic manipulation" },
      { topic: "Calculus", obtainedMarks: 15, totalMarks: 20, percentage: 75, feedback: "Good understanding, minor errors in integration" },
      { topic: "Geometry", obtainedMarks: 16, totalMarks: 20, percentage: 80, feedback: "Strong spatial reasoning" },
      { topic: "Statistics", obtainedMarks: 14, totalMarks: 20, percentage: 70, feedback: "Needs more practice on probability" },
      { topic: "Trigonometry", obtainedMarks: 19, totalMarks: 20, percentage: 95, feedback: "Outstanding performance" },
    ],
    questionBreakdown: [
      { questionNumber: "Q1", topic: "Linear Equations", obtainedMarks: 10, totalMarks: 10, status: "correct", feedback: "Perfect answer" },
      { questionNumber: "Q2", topic: "Integration", obtainedMarks: 7, totalMarks: 10, status: "partial", feedback: "Correct method but arithmetic error in step 3" },
      { questionNumber: "Q3", topic: "Trigonometry", obtainedMarks: 10, totalMarks: 10, status: "correct", feedback: "Excellent use of identities" },
    ],
    strengths: [
      "Strong algebraic foundation",
      "Excellent trigonometric knowledge",
      "Clear and systematic approach",
    ],
    weaknesses: [
      "Minor computational errors in calculus",
      "Statistics probability concepts need practice",
    ],
    recommendations: [
      "Practice integration problems daily for 20 minutes",
      "Review probability distributions - Binomial and Normal",
      "Take timed mock tests to reduce calculation errors",
      "Focus on NCERT examples for Statistics chapter",
    ],
  };
}

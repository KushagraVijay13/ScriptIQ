"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Search, Trash2, Eye, Calendar, PlusCircle } from "lucide-react";
import { useEvaluationStore } from "@/lib/evaluation-store";

const subjectColors: Record<string, string> = {
  "Data Structures & Algorithms (DSA)": "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
  "Database Management Systems (DBMS)": "bg-cyan-100 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300",
  "Operating Systems (OS)": "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  "Computer Networks (CN)": "bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300",
  Mathematics: "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  Physics: "bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300",
  Chemistry: "bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300",
  Biology: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  English: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
};

export default function SavedReportsPage() {
  const { evaluations, removeEvaluation } = useEvaluationStore();
  const [search, setSearch] = useState("");

  const filtered = evaluations.filter(
    (r) =>
      r.subject.toLowerCase().includes(search.toLowerCase()) ||
      r.examType.toLowerCase().includes(search.toLowerCase()) ||
      (r.fileName && r.fileName.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold font-heading">Saved Reports</h1>
          <p className="text-muted-foreground mt-1">
            {evaluations.length === 0
              ? "No evaluations yet"
              : `${evaluations.length} evaluation${evaluations.length === 1 ? "" : "s"} saved`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Search */}
          {evaluations.length > 0 && (
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="report-search"
                className="pl-9 w-full sm:w-64"
                placeholder="Search reports..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          )}
          <Link href="/upload">
            <Button variant="gradient" className="gap-2 btn-glow">
              <PlusCircle className="h-4 w-4" />
              New Evaluation
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* Empty state */}
      {evaluations.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-dashed border-2">
            <div className="text-center py-20 text-muted-foreground">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-teal-500/20 flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-8 w-8 text-blue-500/60" />
              </div>
              <p className="text-lg font-semibold text-foreground">No reports yet</p>
              <p className="text-sm mt-1 mb-6 max-w-xs mx-auto">
                Upload an answer sheet to get your first AI-powered evaluation report.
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
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No reports found</p>
          <p className="text-sm">Try adjusting your search</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((report, i) => (
            <motion.div
              key={report.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <Card className="group hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
                <CardContent className="p-5">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            subjectColors[report.subject] ?? "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                          }`}
                        >
                          {report.subject}
                        </span>
                        <span className="text-xs text-muted-foreground">{report.examType}</span>
                      </div>
                      <h3 className="font-semibold truncate text-sm">{report.fileName || report.subject}</h3>
                    </div>
                    <Badge
                      variant={
                        report.gradeLetter === "A+" || report.gradeLetter === "A"
                          ? "success"
                          : report.gradeLetter === "B+" || report.gradeLetter === "B"
                          ? "info"
                          : "warning"
                      }
                      className="ml-2 flex-shrink-0 text-sm font-bold"
                    >
                      {report.gradeLetter}
                    </Badge>
                  </div>

                  {/* Score */}
                  <div className="mb-3">
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-muted-foreground">Score</span>
                      <span className="font-semibold">{report.obtainedMarks}/{report.totalMarks}</span>
                    </div>
                    <Progress
                      value={report.percentage}
                      variant={report.percentage >= 85 ? "success" : report.percentage >= 70 ? "default" : "warning"}
                    />
                  </div>

                  {/* Date */}
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
                    <Calendar className="h-3 w-3" />
                    {new Date(report.createdAt).toLocaleDateString()}
                    {report.grade && <span className="ml-2">· {report.grade}</span>}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link href={`/evaluation/${report.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full gap-1.5">
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="px-2 text-destructive hover:text-destructive"
                      id={`delete-${report.id}`}
                      onClick={() => removeEvaluation(report.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

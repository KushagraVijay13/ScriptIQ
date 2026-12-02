"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Search, Trash2, Eye, Calendar, PlusCircle } from "lucide-react";
import { useEvaluationStore } from "@/lib/evaluation-store";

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
    <div className="w-full max-w-[1440px] mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading tracking-tight">Saved Reports</h1>
          <p className="text-muted-foreground mt-1 text-base">
            {evaluations.length === 0
              ? "Archived evaluation reports"
              : `${evaluations.length} evaluation report${evaluations.length === 1 ? "" : "s"} saved`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {evaluations.length > 0 && (
            <div className="relative flex-1 sm:flex-initial min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="report-search"
                className="pl-9 w-full sm:w-64"
                placeholder="Filter by subject or file..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          )}
          <Link href="/upload">
            <Button className="gap-2">
              <PlusCircle className="h-4 w-4" />
              New Evaluation
            </Button>
          </Link>
        </div>
      </div>

      {evaluations.length === 0 ? (
        <Card className="border-dashed py-20 text-center">
          <CardContent className="space-y-4 max-w-sm mx-auto">
            <div className="w-12 h-12 rounded-xl border border-border bg-secondary flex items-center justify-center mx-auto text-primary">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="space-y-1.5">
              <p className="text-base font-semibold text-foreground">No saved reports yet</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Evaluated answer scripts and downloadable marking breakdowns will appear here.
              </p>
            </div>
            <Link href="/upload" className="inline-block pt-1">
              <Button className="gap-2">
                <PlusCircle className="h-4 w-4" />
                Start Evaluation
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="py-16 text-center text-muted-foreground">
          <BookOpen className="h-8 w-8 mx-auto mb-3 opacity-40" />
          <p className="text-sm font-medium text-foreground">No matching reports</p>
          <p className="text-xs mt-1">Try a different subject or filename query.</p>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((report) => (
            <Card key={report.id} className="hover:border-primary/40 transition-colors">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <Badge variant="secondary" className="font-normal text-[11px] truncate max-w-[160px]">
                        {report.subject}
                      </Badge>
                      <span className="text-[11px] font-mono text-muted-foreground">{report.examType}</span>
                    </div>
                    <h3 className="font-semibold truncate text-sm text-foreground">
                      {report.fileName || report.subject}
                    </h3>
                  </div>
                  <Badge
                    variant={
                      report.gradeLetter === "A+" || report.gradeLetter === "A"
                        ? "success"
                        : report.gradeLetter === "B+" || report.gradeLetter === "B"
                        ? "info"
                        : "warning"
                    }
                    className="shrink-0 font-mono font-semibold"
                  >
                    {report.gradeLetter}
                  </Badge>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-mono tabular-nums">
                    <span className="text-muted-foreground">Score</span>
                    <span className="font-semibold text-foreground">
                      {report.obtainedMarks}/{report.totalMarks} ({report.percentage}%)
                    </span>
                  </div>
                  <Progress
                    value={report.percentage}
                    variant={
                      report.percentage >= 85
                        ? "success"
                        : report.percentage >= 70
                        ? "default"
                        : "warning"
                    }
                  />
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                  {report.grade && <span>· {report.grade}</span>}
                </div>

                <div className="flex gap-2 pt-1 border-t border-border">
                  <Link href={`/evaluation/${report.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full gap-1.5">
                      <Eye className="h-3.5 w-3.5" />
                      Open Report
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="px-2.5 text-destructive hover:text-destructive"
                    id={`delete-${report.id}`}
                    onClick={() => removeEvaluation(report.id)}
                    aria-label="Delete report"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

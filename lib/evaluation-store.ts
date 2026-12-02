import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface EvaluationRecord {
  id: string;
  subject: string;
  examType: string;
  grade?: string;
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  gradeLetter: string;
  status: "COMPLETED" | "FAILED";
  fileName: string;
  createdAt: string; // ISO date string
  processingTime?: string;
}

interface EvaluationState {
  evaluations: EvaluationRecord[];
  addEvaluation: (evaluation: EvaluationRecord) => void;
  removeEvaluation: (id: string) => void;
  clearAll: () => void;
}

function computeGrade(percentage: number): string {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  return "D";
}

export { computeGrade };

export const useEvaluationStore = create<EvaluationState>()(
  persist(
    (set) => ({
      evaluations: [],

      addEvaluation: (evaluation) =>
        set((state) => ({
          evaluations: [evaluation, ...state.evaluations],
        })),

      removeEvaluation: (id) =>
        set((state) => ({
          evaluations: state.evaluations.filter((e) => e.id !== id),
        })),

      clearAll: () => set({ evaluations: [] }),
    }),
    {
      name: "scriptiq-evaluations",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// ── Derived helpers ──────────────────────────────────────────────────────────

/** Returns the most recent N evaluations */
export function getRecentEvaluations(
  evaluations: EvaluationRecord[],
  n = 5
): EvaluationRecord[] {
  return [...evaluations]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, n);
}

/** Compute aggregate stats for the dashboard */
export function computeDashboardStats(evaluations: EvaluationRecord[]) {
  const total = evaluations.length;
  if (total === 0) {
    return {
      totalEvaluations: 0,
      averageScore: 0,
      bestScore: 0,
      subjectProgress: [] as { subject: string; score: number; color: string }[],
    };
  }

  const avgScore =
    evaluations.reduce((sum, e) => sum + e.percentage, 0) / total;

  const bestScore = Math.max(...evaluations.map((e) => e.percentage));

  // Group by subject → pick best score per subject
  const subjectMap: Record<string, number[]> = {};
  evaluations.forEach((e) => {
    if (!subjectMap[e.subject]) subjectMap[e.subject] = [];
    subjectMap[e.subject].push(e.percentage);
  });

  const subjectColors = [
    "#3B82F6",
    "#14B8A6",
    "#22C55E",
    "#F59E0B",
    "#8B5CF6",
    "#EC4899",
    "#F97316",
    "#06B6D4",
  ];

  const subjectProgress = Object.entries(subjectMap)
    .map(([subject, scores], i) => ({
      subject,
      score: Math.round(scores.reduce((s, v) => s + v, 0) / scores.length),
      color: subjectColors[i % subjectColors.length],
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  return { totalEvaluations: total, averageScore: avgScore, bestScore, subjectProgress };
}

/** Build a chronological monthly performance trend from evaluations */
export function buildPerformanceTrend(
  evaluations: EvaluationRecord[]
): { month: string; score: number }[] {
  const months: Record<string, number[]> = {};
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const sorted = [...evaluations].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  sorted.forEach((e) => {
    const d = new Date(e.createdAt);
    const key = monthNames[d.getMonth()];
    if (!months[key]) months[key] = [];
    months[key].push(e.percentage);
  });

  return Object.entries(months).map(([month, scores]) => ({
    month,
    score: Math.round(scores.reduce((s, v) => s + v, 0) / scores.length),
  }));
}

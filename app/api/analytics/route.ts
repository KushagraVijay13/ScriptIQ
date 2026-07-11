import { NextResponse } from "next/server";

// Demo analytics data - in production, fetch from database
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId") || "demo";
  const period = searchParams.get("period") || "6months";

  const analyticsData = {
    totalEvaluations: 24,
    averageScore: 78.5,
    trend: "+3.2%",
    studyStreak: 12,
    subjectPerformance: [
      { subject: "Mathematics", average: 82, evaluations: 8, trend: "+5%" },
      { subject: "Physics", average: 71, evaluations: 5, trend: "+2%" },
      { subject: "Chemistry", average: 88, evaluations: 6, trend: "+8%" },
      { subject: "Biology", average: 68, evaluations: 4, trend: "-2%" },
      { subject: "English", average: 80, evaluations: 1, trend: "+1%" },
    ],
    monthlyTrend: [
      { month: "Feb", score: 68 },
      { month: "Mar", score: 72 },
      { month: "Apr", score: 70 },
      { month: "May", score: 78 },
      { month: "Jun", score: 82 },
      { month: "Jul", score: 85 },
    ],
    scoreDistribution: [
      { range: "90-100", count: 3 },
      { range: "80-89", count: 8 },
      { range: "70-79", count: 7 },
      { range: "60-69", count: 4 },
      { range: "50-59", count: 2 },
    ],
  };

  return NextResponse.json(analyticsData);
}

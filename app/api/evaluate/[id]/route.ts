import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const evaluationId = params.id;

    if (!evaluationId) {
      return NextResponse.json({ error: "Evaluation ID is required" }, { status: 400 });
    }

    const evals = await query<any[]>(
      "SELECT * FROM Evaluation WHERE id = ?",
      [evaluationId]
    );

    if (!evals || evals.length === 0) {
      return NextResponse.json({ error: "Evaluation not found" }, { status: 404 });
    }

    const evaluation = evals[0];

    const safeParse = (val: any) => {
      if (!val) return [];
      if (typeof val === "object") return val;
      try {
        return JSON.parse(val);
      } catch (e) {
        return [];
      }
    };

    let aiResponse = evaluation.aiResponse;
    if (typeof aiResponse === "string") {
      try {
        aiResponse = JSON.parse(aiResponse);
      } catch (e) {}
    }

    const marksBreakdown = safeParse(evaluation.marksBreakdown);
    const strengths = safeParse(evaluation.strengths);
    const weaknesses = safeParse(evaluation.weaknesses);
    const recommendations = safeParse(evaluation.recommendations);

    return NextResponse.json({
      success: true,
      evaluation: {
        ...evaluation,
        aiResponse,
        marksBreakdown,
        strengths,
        weaknesses,
        recommendations,
      },
    });
  } catch (error: any) {
    console.error("Fetch evaluation error:", error);
    return NextResponse.json(
      { error: "Failed to fetch evaluation: " + error.message },
      { status: 500 }
    );
  }
}

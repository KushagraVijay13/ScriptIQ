import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    // 1. Daily Registrations (last 30 days)
    const dailyRegistrations = await query<any[]>(
      `SELECT DATE_FORMAT(createdAt, '%Y-%m-%d') as date, COUNT(*) as count 
       FROM User 
       WHERE createdAt >= NOW() - INTERVAL 30 DAY
       GROUP BY DATE_FORMAT(createdAt, '%Y-%m-%d') 
       ORDER BY date ASC`
    );

    // 2. Monthly Registrations (last 12 months)
    const monthlyRegistrations = await query<any[]>(
      `SELECT DATE_FORMAT(createdAt, '%Y-%m') as month, COUNT(*) as count 
       FROM User 
       WHERE createdAt >= NOW() - INTERVAL 12 MONTH
       GROUP BY DATE_FORMAT(createdAt, '%Y-%m') 
       ORDER BY month ASC`
    );

    // 3. Daily Evaluations (last 30 days)
    const dailyEvaluations = await query<any[]>(
      `SELECT DATE_FORMAT(createdAt, '%Y-%m-%d') as date, COUNT(*) as count 
       FROM Evaluation 
       WHERE createdAt >= NOW() - INTERVAL 30 DAY
       GROUP BY DATE_FORMAT(createdAt, '%Y-%m-%d') 
       ORDER BY date ASC`
    );

    // 4. Monthly Evaluations (last 12 months)
    const monthlyEvaluations = await query<any[]>(
      `SELECT DATE_FORMAT(createdAt, '%Y-%m') as month, COUNT(*) as count 
       FROM Evaluation 
       WHERE createdAt >= NOW() - INTERVAL 12 MONTH
       GROUP BY DATE_FORMAT(createdAt, '%Y-%m') 
       ORDER BY month ASC`
    );

    // 5. Average Marks by Subject
    const averageMarksBySubject = await query<any[]>(
      `SELECT subject, COALESCE(AVG(obtainedMarks), 0) as averageScore, COUNT(*) as count
       FROM Evaluation 
       WHERE status = 'COMPLETED'
       GROUP BY subject 
       ORDER BY averageScore DESC`
    );
    const formattedAvgSubject = averageMarksBySubject.map(s => ({
      ...s,
      averageScore: parseFloat(parseFloat(s.averageScore).toFixed(1))
    }));

    // 6. Most Active Users (by evaluation count)
    const mostActiveUsers = await query<any[]>(
      `SELECT u.name, u.email, COUNT(e.id) as count 
       FROM User u
       JOIN Evaluation e ON u.id = e.userId
       GROUP BY u.id, u.name, u.email
       ORDER BY count DESC
       LIMIT 5`
    );

    // 7. Evaluation Distribution by Grade
    const gradeDistribution = await query<any[]>(
      `SELECT grade, COUNT(*) as count 
       FROM Evaluation 
       WHERE status = 'COMPLETED' AND grade IS NOT NULL AND grade != ''
       GROUP BY grade 
       ORDER BY count DESC`
    );

    // 8. Top Performing Students (by avg score, min 1 completed evaluation)
    const topPerformingStudents = await query<any[]>(
      `SELECT u.name, u.email, COALESCE(AVG(e.obtainedMarks), 0) as avgScore, COUNT(e.id) as count
       FROM User u
       JOIN Evaluation e ON u.id = e.userId
       WHERE e.status = 'COMPLETED'
       GROUP BY u.id, u.name, u.email
       ORDER BY avgScore DESC
       LIMIT 5`
    );
    const formattedTopStudents = topPerformingStudents.map(s => ({
      ...s,
      avgScore: parseFloat(parseFloat(s.avgScore).toFixed(1))
    }));

    // 9. Traffic Overview (Recent login audit logs count)
    const recentActivity = await query<any[]>(
      `SELECT action, details, ipAddress, createdAt 
       FROM AdminAuditLog 
       ORDER BY createdAt DESC 
       LIMIT 10`
    );

    return NextResponse.json({
      dailyRegistrations,
      monthlyRegistrations,
      dailyEvaluations,
      monthlyEvaluations,
      averageMarksBySubject: formattedAvgSubject,
      mostActiveUsers,
      gradeDistribution,
      topPerformingStudents: formattedTopStudents,
      recentActivity,
    });
  } catch (error: any) {
    console.error("Analytics API error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

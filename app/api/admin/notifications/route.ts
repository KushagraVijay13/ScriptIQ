import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    // 1. Fetch recent audit logs (failed logins, security actions, etc.)
    const auditLogs = await query<any[]>(
      `SELECT 'AUDIT' as type, action, details, ipAddress as ip, createdAt 
       FROM AdminAuditLog 
       ORDER BY createdAt DESC 
       LIMIT 30`
    );

    // 2. Fetch recent user registrations
    const newUsers = await query<any[]>(
      `SELECT 'NEW_USER' as type, 'NEW_USER' as action, CONCAT('New user registered: ', name, ' (', email, ')') as details, NULL as ip, createdAt 
       FROM User 
       ORDER BY createdAt DESC 
       LIMIT 10`
    );

    // 3. Fetch recent evaluations completed
    const newEvaluations = await query<any[]>(
      `SELECT 'EVALUATION' as type, 'EVALUATION_COMPLETED' as action, CONCAT('Evaluation completed for subject: ', subject, ' (', grade, ')') as details, NULL as ip, createdAt 
       FROM Evaluation 
       ORDER BY createdAt DESC 
       LIMIT 15`
    );

    // Merge and sort
    const allNotifications = [...auditLogs, ...newUsers, ...newEvaluations];
    allNotifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Slice top 30
    const recentNotifications = allNotifications.slice(0, 30);

    return NextResponse.json(recentNotifications);
  } catch (error: any) {
    console.error("Notifications API GET error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

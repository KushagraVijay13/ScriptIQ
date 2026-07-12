import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { GoogleGenerativeAI } from "@google/generative-ai";
import os from "os";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    // 1. User & Signup Metrics
    const usersResult = await query<any[]>("SELECT COUNT(*) as totalUsers FROM User");
    const totalUsers = usersResult && usersResult.length > 0 ? usersResult[0].totalUsers : 0;
    
    // Active users: has done evaluation or has logged in in the last 30 days
    const activeResult = await query<any[]>(
      `SELECT COUNT(DISTINCT id) as activeUsers FROM User 
       WHERE lastLogin > NOW() - INTERVAL 30 DAY 
       OR id IN (SELECT DISTINCT userId FROM Evaluation)`
    );
    const activeUsers = activeResult && activeResult.length > 0 ? activeResult[0].activeUsers : 0;

    const todaySignupsResult = await query<any[]>(
      "SELECT COUNT(*) as todaySignups FROM User WHERE createdAt >= CURDATE()"
    );
    const todaySignups = todaySignupsResult && todaySignupsResult.length > 0 ? todaySignupsResult[0].todaySignups : 0;

    // 2. Evaluation & Marks Metrics
    const totalEvalsResult = await query<any[]>("SELECT COUNT(*) as totalEvaluations FROM Evaluation");
    const totalEvaluations = totalEvalsResult && totalEvalsResult.length > 0 ? totalEvalsResult[0].totalEvaluations : 0;
    
    const evalsTodayResult = await query<any[]>(
      "SELECT COUNT(*) as evaluationsToday FROM Evaluation WHERE createdAt >= CURDATE()"
    );
    const evaluationsToday = evalsTodayResult && evalsTodayResult.length > 0 ? evalsTodayResult[0].evaluationsToday : 0;

    const marksStatsResult = await query<any[]>(
      `SELECT 
        AVG(obtainedMarks) as avgMarks, 
        MAX(obtainedMarks) as maxMarks, 
        MIN(obtainedMarks) as minMarks 
       FROM Evaluation 
       WHERE status = 'COMPLETED'`
    );
    const marksStats = marksStatsResult && marksStatsResult.length > 0 ? marksStatsResult[0] : null;

    const avgMarks = marksStats && marksStats.avgMarks ? parseFloat(marksStats.avgMarks.toFixed(2)) : 0;
    const maxMarks = marksStats && marksStats.maxMarks ? parseFloat(marksStats.maxMarks.toFixed(2)) : 0;
    const minMarks = marksStats && marksStats.minMarks ? parseFloat(marksStats.minMarks.toFixed(2)) : 0;

    // 3. Saved Reports
    const totalReportsResult = await query<any[]>("SELECT COUNT(*) as totalReports FROM SavedReport");
    const totalReports = totalReportsResult && totalReportsResult.length > 0 ? totalReportsResult[0].totalReports : 0;

    // 4. Database Latency
    const startDb = Date.now();
    await query("SELECT 1");
    const dbLatency = Date.now() - startDb;

    // 5. System Health
    const cpus = os.cpus();
    const loadAvg = os.loadavg();
    // cpuUsage approximation
    const cpuUsage = loadAvg[0] ? parseFloat(((loadAvg[0] / cpus.length) * 100).toFixed(1)) : 5.0; 
    
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const memoryUsed = totalMem - freeMem;
    const memoryPercentage = parseFloat(((memoryUsed / totalMem) * 100).toFixed(1));

    const uptime = Math.floor(os.uptime());

    // 6. Gemini API Status
    let geminiStatus = "UNKNOWN";
    try {
      let key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
      const dbKey = await query<any[]>("SELECT value FROM SystemSetting WHERE `key` = 'gemini_api_key'");
      if (dbKey && dbKey.length > 0 && dbKey[0].value) {
        key = dbKey[0].value;
      }
      
      if (!key) {
        geminiStatus = "MISSING_KEY";
      } else {
        const genAI = new GoogleGenerativeAI(key);
        const testModel = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const test = await testModel.countTokens("ping");
        if (test) {
          geminiStatus = "ACTIVE";
        }
      }
    } catch (e: any) {
      console.error("Gemini check in stats endpoint error:", e.message || e);
      geminiStatus = "INVALID_KEY";
    }

    // 7. Railway Database Status
    const railwayStatus = "CONNECTED"; // If query above succeeds, it's connected

    // 8. Vercel Deployment Status
    const vercelStatus = process.env.VERCEL ? "ACTIVE" : "LOCAL";

    return NextResponse.json({
      metrics: {
        totalUsers,
        activeUsers,
        todaySignups,
        totalEvaluations,
        evaluationsToday,
        avgMarks,
        maxMarks,
        minMarks,
        totalReports,
      },
      health: {
        cpuUsage,
        memoryUsage: {
          used: Math.round(memoryUsed / 1024 / 1024),
          total: Math.round(totalMem / 1024 / 1024),
          percentage: memoryPercentage,
        },
        uptime,
        dbLatency,
        geminiStatus,
        railwayStatus,
        vercelStatus,
      }
    });
  } catch (error: any) {
    console.error("Stats API error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

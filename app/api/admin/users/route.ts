import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import bcrypt from "bcryptjs";

export const dynamic = "force-dynamic";

// GET: List users with search, sort, filter, and pagination
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || "";
    const status = searchParams.get("status") || "";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") === "asc" ? "ASC" : "DESC";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "10", 10) || 10));
    const offset = (page - 1) * limit;

    // 1. Build Query Filters
    let whereClauses = ["(u.name LIKE ? OR u.email LIKE ?)"];
    let params: any[] = [`%${search}%`, `%${search}%`];

    if (role) {
      whereClauses.push("u.role = ?");
      params.push(role);
    }

    if (status) {
      whereClauses.push("u.status = ?");
      params.push(status);
    }

    const whereSql = whereClauses.length > 0 ? "WHERE " + whereClauses.join(" AND ") : "";

    // 2. Count total records
    const countSql = `
      SELECT COUNT(DISTINCT u.id) as count 
      FROM User u 
      ${whereSql}
    `;
    const countResult = await query<any[]>(countSql, params);
    const totalRecords = countResult && countResult.length > 0 ? countResult[0].count : 0;
    const totalPages = Math.ceil(totalRecords / limit);

    // 3. Map safe sort fields to prevent SQL Injection
    const allowedSortFields = {
      name: "u.name",
      email: "u.email",
      createdAt: "u.createdAt",
      lastLogin: "u.lastLogin",
      status: "u.status",
      role: "u.role",
      totalEvaluations: "totalEvaluations",
      averageScore: "averageScore",
    };
    const sortField = (allowedSortFields as any)[sortBy] || "u.createdAt";

    // 4. Retrieve paginated list
    const listSql = `
      SELECT 
        u.id, u.name, u.email, u.avatar, u.role, u.status, u.createdAt, u.lastLogin, u.sessionVersion,
        COUNT(e.id) as totalEvaluations,
        COALESCE(AVG(e.obtainedMarks), 0) as averageScore
      FROM User u
      LEFT JOIN Evaluation e ON u.id = e.userId
      ${whereSql}
      GROUP BY u.id, u.name, u.email, u.avatar, u.role, u.status, u.createdAt, u.lastLogin, u.sessionVersion
      ORDER BY ${sortField} ${sortOrder}
      LIMIT ${limit} OFFSET ${offset}
    `;

    const listParams = [...params];
    const users = await query<any[]>(listSql, listParams);

    // Clean averageScore to fixed decimal
    const formattedUsers = users.map(user => ({
      ...user,
      averageScore: user.averageScore ? parseFloat(parseFloat(user.averageScore).toFixed(1)) : 0
    }));

    return NextResponse.json({
      users: formattedUsers,
      pagination: {
        page,
        limit,
        totalRecords,
        totalPages,
      }
    });
  } catch (error: any) {
    console.error("Users API GET error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// POST: Execute user actions (delete, disable, enable, reset-password, force-logout)
export async function POST(req: NextRequest) {
  try {
    const { action, userId, extraData } = await req.json();

    if (!action || !userId) {
      return NextResponse.json({ error: "Action and userId are required" }, { status: 400 });
    }

    // Verify user exists first and get details for audit logging
    const checkUser = await query<any[]>("SELECT name, email FROM User WHERE id = ?", [userId]);
    if (!checkUser || checkUser.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const targetUser = checkUser[0];

    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : "127.0.0.1";

    switch (action) {
      case "delete":
        await query("DELETE FROM User WHERE id = ?", [userId]);
        await query(
          "INSERT INTO AdminAuditLog (action, details, ipAddress) VALUES (?, ?, ?)",
          ["USER_DELETED", `Deleted user ${targetUser.name} (${targetUser.email})`, ip]
        );
        return NextResponse.json({ success: true, message: "User deleted successfully" });

      case "disable":
        await query("UPDATE User SET status = 'DISABLED' WHERE id = ?", [userId]);
        await query(
          "INSERT INTO AdminAuditLog (action, details, ipAddress) VALUES (?, ?, ?)",
          ["USER_DISABLED", `Disabled user ${targetUser.name} (${targetUser.email})`, ip]
        );
        return NextResponse.json({ success: true, message: "User disabled successfully" });

      case "enable":
        await query("UPDATE User SET status = 'ACTIVE' WHERE id = ?", [userId]);
        await query(
          "INSERT INTO AdminAuditLog (action, details, ipAddress) VALUES (?, ?, ?)",
          ["USER_ENABLED", `Enabled user ${targetUser.name} (${targetUser.email})`, ip]
        );
        return NextResponse.json({ success: true, message: "User enabled successfully" });

      case "reset-password":
        const { password } = extraData || {};
        if (!password || password.trim().length < 6) {
          return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        await query("UPDATE User SET password = ? WHERE id = ?", [hashedPassword, userId]);
        await query(
          "INSERT INTO AdminAuditLog (action, details, ipAddress) VALUES (?, ?, ?)",
          ["USER_PASSWORD_RESET", `Reset password for user ${targetUser.name} (${targetUser.email})`, ip]
        );
        return NextResponse.json({ success: true, message: "Password reset successfully" });

      case "force-logout":
        await query("UPDATE User SET sessionVersion = sessionVersion + 1 WHERE id = ?", [userId]);
        await query(
          "INSERT INTO AdminAuditLog (action, details, ipAddress) VALUES (?, ?, ?)",
          ["USER_FORCE_LOGOUT", `Forced logout for user ${targetUser.name} (${targetUser.email})`, ip]
        );
        return NextResponse.json({ success: true, message: "User logged out successfully" });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error: any) {
    console.error("Users API POST error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

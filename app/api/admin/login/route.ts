import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { createAdminToken } from "@/lib/admin-session";
import bcrypt from "bcryptjs";

const SECRET = process.env.NEXTAUTH_SECRET || "dev-secret-change-in-production-abc123xyz";
const ENV_PASSWORD = process.env.ADMIN_PASSWORD || "AdminSecret123";

// Helper to get client IP
function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return "127.0.0.1";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  
  try {
    const { password } = await req.json();

    if (!password) {
      return NextResponse.json({ error: "Password is required" }, { status: 400 });
    }

    // 1. Rate limiting check (last 15 mins)
    const attempts = await query<any[]>(
      "SELECT COUNT(*) as count FROM AdminLoginAttempt WHERE ipAddress = ? AND attemptedAt > NOW() - INTERVAL 15 MINUTE",
      [ip]
    );
    const attemptCount = attempts && attempts.length > 0 ? attempts[0].count : 0;

    if (attemptCount >= 5) {
      await query(
        "INSERT INTO AdminAuditLog (action, details, ipAddress) VALUES (?, ?, ?)",
        ["ADMIN_LOGIN_LOCKED", `IP ${ip} rate limited after too many failed attempts`, ip]
      );
      return NextResponse.json(
        { error: "Too many failed attempts. Please try again after 15 minutes." },
        { status: 429 }
      );
    }

    // 2. Fetch admin password setting from database
    let adminPassword = ENV_PASSWORD;
    const settings = await query<any[]>(
      "SELECT value FROM SystemSetting WHERE `key` = 'admin_password'"
    );
    if (settings && settings.length > 0 && settings[0].value) {
      adminPassword = settings[0].value;
    }

    // 3. Verify password (checks both bcrypt hash and plain text)
    let isCorrect = false;
    if (adminPassword.startsWith("$2a$") || adminPassword.startsWith("$2b$")) {
      isCorrect = await bcrypt.compare(password, adminPassword);
    } else {
      isCorrect = password === adminPassword;
    }

    if (!isCorrect) {
      // Log failed attempt
      await query("INSERT INTO AdminLoginAttempt (ipAddress) VALUES (?)", [ip]);
      await query(
        "INSERT INTO AdminAuditLog (action, details, ipAddress) VALUES (?, ?, ?)",
        ["ADMIN_LOGIN_FAILED", "Failed admin login attempt", ip]
      );
      return NextResponse.json({ error: "Incorrect Password" }, { status: 400 });
    }

    // 4. Successful login
    // Clear attempts for this IP
    await query("DELETE FROM AdminLoginAttempt WHERE ipAddress = ?", [ip]);
    // Log success
    await query(
      "INSERT INTO AdminAuditLog (action, details, ipAddress) VALUES (?, ?, ?)",
      ["ADMIN_LOGIN_SUCCESS", "Successful admin login", ip]
    );

    // Create session token
    const payload = {
      role: "admin",
      lastActiveTime: Date.now(),
    };
    const token = await createAdminToken(payload, SECRET);

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.nextUrl.protocol === "https:";

    // Set cookie response
    const response = NextResponse.json({ success: true });
    response.cookies.set("admin_session", token, {
      httpOnly: true,
      secure: isHttps,
      sameSite: "lax",
      path: "/",
      maxAge: 15 * 60, // 15 minutes
    });

    return response;
  } catch (error: any) {
    console.error("Admin login API error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

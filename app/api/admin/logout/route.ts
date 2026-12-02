import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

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
    // Log logout event
    await query(
      "INSERT INTO AdminAuditLog (action, details, ipAddress) VALUES (?, ?, ?)",
      ["ADMIN_LOGOUT", "Admin logged out", ip]
    );

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.nextUrl.protocol === "https:";

    const response = NextResponse.json({ success: true });
    // Delete the session cookie by setting its maxAge to 0
    response.cookies.set("admin_session", "", {
      httpOnly: true,
      secure: isHttps,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error("Admin logout API error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

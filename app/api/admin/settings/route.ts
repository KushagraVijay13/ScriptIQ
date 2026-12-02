import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { invalidateGeminiKeyCache } from "@/lib/gemini";
import bcrypt from "bcryptjs";

export const dynamic = "force-dynamic";

// GET: Retrieve all system settings
export async function GET(req: NextRequest) {
  try {
    const dbSettings = await query<any[]>("SELECT * FROM SystemSetting");
    const settingsMap: Record<string, string> = {};
    
    dbSettings.forEach(s => {
      settingsMap[s.key] = s.value;
    });

    // Provide default fallbacks from environment or standard values
    const settings = {
      app_name: settingsMap["app_name"] || "ScriptIQ",
      app_logo: settingsMap["app_logo"] || "/logo.png",
      maintenance_mode: settingsMap["maintenance_mode"] || "false",
      max_upload_size: settingsMap["max_upload_size"] || "10", // MB
      theme: settingsMap["theme"] || "dark",
      timezone: settingsMap["timezone"] || "UTC",
      // Do not return raw password or gemini API key for security, or mask them
      gemini_api_key: settingsMap["gemini_api_key"] ? "••••••••••••••••" : "",
    };

    return NextResponse.json(settings);
  } catch (error: any) {
    console.error("Settings API GET error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// POST: Save settings
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : "127.0.0.1";

    const keysToSave = [
      "app_name",
      "app_logo",
      "maintenance_mode",
      "max_upload_size",
      "theme",
      "timezone",
      "gemini_api_key",
      "admin_password",
    ];

    for (const key of keysToSave) {
      if (body[key] !== undefined) {
        let val = String(body[key]);

        // Specific transformations
        if (key === "admin_password") {
          // Only update password if user actually typed a new one
          if (val.trim() === "" || val.startsWith("••••")) {
            continue;
          }
          val = await bcrypt.hash(val, 10);
        }

        if (key === "gemini_api_key") {
          // If masked value, don't overwrite the original key
          if (val === "••••••••••••••••") {
            continue;
          }
        }

        await query(
          "INSERT INTO SystemSetting (`key`, `value`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `value` = ?",
          [key, val, val]
        );
      }
    }

    invalidateGeminiKeyCache();

    // Log setting change event
    await query(
      "INSERT INTO AdminAuditLog (action, details, ipAddress) VALUES (?, ?, ?)",
      ["SETTINGS_UPDATED", "Updated system configurations", ip]
    );

    return NextResponse.json({ success: true, message: "Settings saved successfully" });
  } catch (error: any) {
    console.error("Settings API POST error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

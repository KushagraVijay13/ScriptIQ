import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const dbSettings = await query<any[]>("SELECT * FROM SystemSetting");
    const settingsMap: Record<string, string> = {};
    
    dbSettings.forEach(s => {
      settingsMap[s.key] = s.value;
    });

    const settings = {
      app_name: settingsMap["app_name"] || "ScriptIQ",
      app_logo: settingsMap["app_logo"] || "/logo.png",
      maintenance_mode: settingsMap["maintenance_mode"] || "false",
      max_upload_size: settingsMap["max_upload_size"] || "10",
    };

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Public settings GET API error:", error);
    // Fallback if DB doesn't have settings yet
    return NextResponse.json({
      app_name: "ScriptIQ",
      app_logo: "/logo.png",
      maintenance_mode: "false",
      max_upload_size: "10",
    });
  }
}

"use client";

import React, { useState, useEffect } from "react";
import {
  Settings,
  Shield,
  Key,
  Globe,
  Sliders,
  Sparkles,
  Save,
  RefreshCw,
  AlertOctagon,
  Image,
  Eye,
  EyeOff
} from "lucide-react";

export default function SettingsPage() {
  const [appName, setAppName] = useState("");
  const [appLogo, setAppLogo] = useState("");
  const [maintenanceMode, setMaintenanceMode] = useState("false");
  const [maxUploadSize, setMaxUploadSize] = useState("10");
  const [theme, setTheme] = useState("dark");
  const [timezone, setTimezone] = useState("UTC");
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings");
      if (res.ok) {
        const data = await res.json();
        setAppName(data.app_name);
        setAppLogo(data.app_logo);
        setMaintenanceMode(data.maintenance_mode);
        setMaxUploadSize(data.max_upload_size);
        setTheme(data.theme);
        setTimezone(data.timezone);
        setGeminiApiKey(data.gemini_api_key);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const payload: any = {
      app_name: appName,
      app_logo: appLogo,
      maintenance_mode: maintenanceMode,
      max_upload_size: maxUploadSize,
      theme,
      timezone,
      gemini_api_key: geminiApiKey,
    };

    if (adminPassword.trim() !== "") {
      payload.admin_password = adminPassword;
    }

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage({ text: "Configurations saved successfully!", type: "success" });
        setAdminPassword(""); // Clear password field
        fetchSettings(); // Refresh
      } else {
        setMessage({ text: data.error || "Failed to update settings.", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setMessage({ text: "Network connection failed.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-96 bg-slate-900 border border-slate-800 rounded-2xl" />
          <div className="h-96 bg-slate-900 border border-slate-800 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left max-w-4xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white font-heading">System Configurations</h1>
        <p className="text-xs text-slate-400 mt-1">Configure global application brand variables, system access keys, and toggles.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Alerts */}
        {message && (
          <div className={`p-4 rounded-xl border text-xs font-semibold leading-relaxed animate-fade-in ${
            message.type === "success" 
              ? "bg-emerald-950/30 border-emerald-900/30 text-emerald-400" 
              : "bg-red-950/30 border-red-900/30 text-red-400"
          }`}>
            {message.type === "success" ? "✨" : "⚠️"} {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* General App Details (Branding) */}
          <div className="bg-slate-900/40 border border-slate-800/85 p-5 rounded-2xl space-y-4 shadow-lg">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <Sliders className="h-4 w-4 text-blue-400" />
              General Branding
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Application Name
                </label>
                <input
                  type="text"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Branding Logo URL
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={appLogo}
                    onChange={(e) => setAppLogo(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Image className="h-4 w-4" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Theme Mode
                  </label>
                  <select
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 text-slate-200 py-2 px-3 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="dark">Dark Theme</option>
                    <option value="light">Light Theme</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    System Timezone
                  </label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 text-slate-200 py-2 px-3 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="UTC">UTC (GMT)</option>
                    <option value="EST">EST (GMT-5)</option>
                    <option value="PST">PST (GMT-8)</option>
                    <option value="IST">IST (GMT+5:30)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Core Operations (API keys, constraints, maintenance) */}
          <div className="bg-slate-900/40 border border-slate-800/85 p-5 rounded-2xl space-y-4 shadow-lg">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <Shield className="h-4 w-4 text-teal-400" />
              Operational Controls
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Gemini API Integration Key
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={geminiApiKey}
                    onChange={(e) => setGeminiApiKey(e.target.value)}
                    placeholder="Enter Google Gemini AI Key..."
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Max File Upload
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={maxUploadSize}
                      onChange={(e) => setMaxUploadSize(e.target.value)}
                      className="w-full pr-8 pl-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-500 text-[10px] font-bold">
                      MB
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Maintenance Mode
                  </label>
                  <select
                    value={maintenanceMode}
                    onChange={(e) => setMaintenanceMode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 text-slate-200 py-2 px-3 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="false">Inactive (Live)</option>
                    <option value="true">Active (Locked)</option>
                  </select>
                </div>
              </div>

              {maintenanceMode === "true" && (
                <div className="p-3 bg-red-950/20 border border-red-900/30 text-red-400 rounded-xl flex items-start gap-2">
                  <AlertOctagon className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
                  <p className="text-[10px] leading-relaxed">
                    <b>WARNING:</b> Normal student/teacher routes will block redirecting users to the maintenance placeholder page. The Admin Panel remains accessible.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Credentials Security Panel */}
          <div className="bg-slate-900/40 border border-slate-800/85 p-5 rounded-2xl space-y-4 shadow-lg md:col-span-2">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <Key className="h-4 w-4 text-amber-500" />
              Security & Credentials
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Update Administrator Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Enter new administrator password (or leave blank)"
                    className="w-full pl-9 pr-10 py-2 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Shield className="h-3.5 w-3.5" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                </div>
              </div>
              
              <div className="flex items-end">
                <p className="text-[10px] text-slate-500 leading-normal">
                  To keep the current password active, leave this field completely blank. Changing this password will update the administrative database verification hash instantly.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions Footer */}
        <div className="flex justify-end gap-3 border-t border-slate-850 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-1.5 py-2.5 px-5 bg-gradient-to-r from-blue-600 to-teal-500 text-white rounded-xl text-xs font-semibold active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Configurations
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  FileCheck,
  Award,
  Database,
  Cpu,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileText
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

interface StatsData {
  metrics: {
    totalUsers: number;
    activeUsers: number;
    todaySignups: number;
    totalEvaluations: number;
    evaluationsToday: number;
    avgMarks: number;
    maxMarks: number;
    minMarks: number;
    totalReports: number;
  };
  health: {
    cpuUsage: number;
    memoryUsage: {
      used: number;
      total: number;
      percentage: number;
    };
    uptime: number;
    dbLatency: number;
    geminiStatus: string;
    railwayStatus: string;
    vercelStatus: string;
  };
}

export default function AdminDashboardHome() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    setRefreshing(true);
    try {
      const [statsRes, notifyRes, analyticsRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/admin/notifications"),
        fetch("/api/admin/analytics")
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
      if (notifyRes.ok) {
        const notifyData = await notifyRes.json();
        setNotifications(notifyData);
      }
      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        // Construct chart data for the past 7 days
        const dailyEvals = analyticsData.dailyEvaluations || [];
        const dailyRegs = analyticsData.dailyRegistrations || [];
        
        // Merge daily evals & regs
        const mergedData = dailyEvals.map((e: any) => {
          const reg = dailyRegs.find((r: any) => r.date === e.date);
          return {
            date: e.date.substring(5), // MM-DD format
            Evaluations: e.count,
            Signups: reg ? reg.count : 0
          };
        });
        
        setChartData(mergedData.slice(-7)); // Last 7 days
      }
    } catch (e) {
      console.error("Dashboard fetch error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Poll stats every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-8 w-48 bg-slate-800 rounded-lg" />
          <div className="h-10 w-24 bg-slate-800 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-900 border border-slate-800 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-slate-900 border border-slate-800 rounded-2xl" />
          <div className="h-96 bg-slate-900 border border-slate-800 rounded-2xl" />
        </div>
      </div>
    );
  }

  const metrics = stats?.metrics;
  const health = stats?.health;

  // Status helper
  const getStatusIcon = (status: string) => {
    if (status === "ACTIVE" || status === "CONNECTED" || status === "SUCCESS" || status === "ACTIVE") {
      return <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />;
    }
    if (status === "WARNING" || status === "MISSING_KEY") {
      return <AlertTriangle className="h-4.5 w-4.5 text-amber-400" />;
    }
    return <XCircle className="h-4.5 w-4.5 text-red-500" />;
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "ACTIVE": return "Active";
      case "CONNECTED": return "Connected";
      case "MISSING_KEY": return "Key Missing";
      case "INVALID_KEY": return "Invalid Key";
      case "LOCAL": return "Local Host";
      default: return status || "Offline";
    }
  };

  const getStatusColorClass = (status: string) => {
    if (status === "ACTIVE" || status === "CONNECTED") return "text-emerald-400 bg-emerald-950/30 border-emerald-900/30";
    if (status === "MISSING_KEY" || status === "WARNING") return "text-amber-400 bg-amber-950/30 border-amber-900/30";
    return "text-red-400 bg-red-950/30 border-red-900/30";
  };

  // Convert seconds to readable uptime
  const formatUptime = (seconds: number) => {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${d}d ${h}h ${m}m`;
  };

  return (
    <div className="space-y-6">
      {/* Page Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-heading">Dashboard Overview</h1>
          <p className="text-xs text-slate-400 mt-1">Real-time status summaries of user activities, evaluations, and server nodes.</p>
        </div>
        <button
          onClick={fetchData}
          disabled={refreshing}
          className="self-start sm:self-center flex items-center gap-2 py-2 px-3.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 rounded-xl text-xs font-semibold text-slate-200 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Refreshing..." : "Reload Stats"}
        </button>
      </div>

      {/* Analytics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Users */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center justify-between shadow-xl relative overflow-hidden group hover:border-blue-500/30 transition-all">
          <div className="absolute top-0 right-0 w-16 h-16 bg-blue-600/5 rounded-full blur-xl group-hover:bg-blue-600/10 transition-all" />
          <div className="space-y-2">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Registered Users</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{metrics?.totalUsers || 0}</span>
              {metrics?.todaySignups && metrics.todaySignups > 0 ? (
                <span className="text-[10px] text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-900/30 font-semibold">
                  +{metrics.todaySignups} today
                </span>
              ) : null}
            </div>
            <span className="text-[10px] text-slate-400 block">{metrics?.activeUsers || 0} active users (30d)</span>
          </div>
          <div className="w-11 h-11 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/5">
            <Users className="h-5 w-5" />
          </div>
        </div>

        {/* Total Evaluations */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center justify-between shadow-xl relative overflow-hidden group hover:border-teal-500/30 transition-all">
          <div className="absolute top-0 right-0 w-16 h-16 bg-teal-500/5 rounded-full blur-xl group-hover:bg-teal-500/10 transition-all" />
          <div className="space-y-2">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Total Evaluations</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{metrics?.totalEvaluations || 0}</span>
              {metrics?.evaluationsToday && metrics.evaluationsToday > 0 ? (
                <span className="text-[10px] text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-900/30 font-semibold">
                  +{metrics.evaluationsToday} today
                </span>
              ) : null}
            </div>
            <span className="text-[10px] text-slate-400 block">{metrics?.totalReports || 0} reports archived</span>
          </div>
          <div className="w-11 h-11 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/5">
            <FileCheck className="h-5 w-5" />
          </div>
        </div>

        {/* Marks Statistics */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center justify-between shadow-xl relative overflow-hidden group hover:border-amber-500/30 transition-all">
          <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all" />
          <div className="space-y-2">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Average Grade Marks</span>
            <span className="text-3xl font-extrabold text-white">{metrics?.avgMarks || 0}%</span>
            <div className="flex items-center gap-2 text-[10px] text-slate-400">
              <span>High: <b className="text-slate-200">{metrics?.maxMarks || 0}%</b></span>
              <span className="text-slate-600">|</span>
              <span>Low: <b className="text-slate-200">{metrics?.minMarks || 0}%</b></span>
            </div>
          </div>
          <div className="w-11 h-11 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/5">
            <Award className="h-5 w-5" />
          </div>
        </div>

        {/* Database Health metrics */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center justify-between shadow-xl relative overflow-hidden group hover:border-purple-500/30 transition-all">
          <div className="absolute top-0 right-0 w-16 h-16 bg-purple-500/5 rounded-full blur-xl group-hover:bg-purple-500/10 transition-all" />
          <div className="space-y-2">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Database Latency</span>
            <span className="text-3xl font-extrabold text-white">{health?.dbLatency || 0} <span className="text-xs font-semibold text-slate-400">ms</span></span>
            <span className="text-[10px] text-slate-400 block">Railway host responding</span>
          </div>
          <div className="w-11 h-11 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/5">
            <Database className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Integration Node Health Statuses */}
      <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-4 md:p-5">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Core Integration Status</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {/* Gemini AI */}
          <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-semibold uppercase">Gemini AI API</span>
            <div className="flex items-center justify-between mt-2">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${getStatusColorClass(health?.geminiStatus || "")}`}>
                {getStatusText(health?.geminiStatus || "")}
              </span>
              {getStatusIcon(health?.geminiStatus || "")}
            </div>
          </div>

          {/* Railway Database */}
          <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-semibold uppercase">Railway DB Node</span>
            <div className="flex items-center justify-between mt-2">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${getStatusColorClass(health?.railwayStatus || "")}`}>
                {getStatusText(health?.railwayStatus || "")}
              </span>
              {getStatusIcon(health?.railwayStatus || "")}
            </div>
          </div>

          {/* Vercel Hosting */}
          <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-semibold uppercase">Vercel Serverless</span>
            <div className="flex items-center justify-between mt-2">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${getStatusColorClass(health?.vercelStatus === "ACTIVE" ? "ACTIVE" : "CONNECTED")}`}>
                {health?.vercelStatus === "ACTIVE" ? "Production" : "Local Dev"}
              </span>
              {getStatusIcon("ACTIVE")}
            </div>
          </div>

          {/* CPU Load */}
          <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-semibold uppercase">Server CPU Load</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs font-extrabold text-slate-200">{health?.cpuUsage || 0}%</span>
              <Cpu className="h-4.5 w-4.5 text-blue-400" />
            </div>
          </div>

          {/* Memory Pool */}
          <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl flex flex-col justify-between col-span-2 md:col-span-1">
            <span className="text-[10px] text-slate-500 font-semibold uppercase">Server RAM</span>
            <div className="flex items-center justify-between mt-2">
              <div className="text-left">
                <span className="text-xs font-extrabold text-slate-200">{health?.memoryUsage.percentage || 0}%</span>
                <span className="text-[9px] text-slate-500 block">{health?.memoryUsage.used} / {health?.memoryUsage.total} MB</span>
              </div>
              <div className="w-5 h-5 rounded-full border-2 border-slate-800 flex items-center justify-center overflow-hidden">
                <div className="w-full bg-blue-500" style={{ height: `${health?.memoryUsage.percentage}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts & System Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Recharts evaluations/registrations trends */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Weekly Activity Trends</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Summary of evaluations and signups over the last 7 days.</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 bg-blue-500 rounded" />
                <span className="text-slate-400">Evaluations</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 bg-teal-400 rounded" />
                <span className="text-slate-400">Signups</span>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">Not enough data to render trend chart</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorEvals" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorRegs" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "12px" }}
                    labelStyle={{ color: "#94a3b8", fontWeight: "bold", fontSize: "11px" }}
                    itemStyle={{ fontSize: "12px" }}
                  />
                  <Area type="monotone" dataKey="Evaluations" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorEvals)" />
                  <Area type="monotone" dataKey="Signups" stroke="#14b8a6" strokeWidth={2} fillOpacity={1} fill="url(#colorRegs)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Right: Security audit log widget */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Live System Logs</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Most recent administrative and user actions.</p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 max-h-64 pr-1">
            {notifications.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 py-10">No recent logs</div>
            ) : (
              notifications.map((n, i) => (
                <div key={i} className="bg-slate-950/40 border border-slate-850 p-2.5 rounded-xl space-y-1 text-left">
                  <div className="flex items-center justify-between text-[9px]">
                    <span className={`px-1.5 py-0.5 font-bold rounded uppercase ${
                      n.action.includes("FAILED") || n.action.includes("LOCKED") 
                        ? "bg-red-950/50 text-red-400 border border-red-900/30" 
                        : n.action.includes("SUCCESS") || n.action.includes("USER")
                          ? "bg-green-950/50 text-green-400 border border-green-900/30"
                          : "bg-blue-950/50 text-blue-400 border border-blue-900/30"
                    }`}>
                      {n.action}
                    </span>
                    <span className="text-slate-500">
                      {new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 font-medium leading-relaxed">{n.details}</p>
                  {n.ip && <span className="text-[9px] text-slate-600 block">Source IP: {n.ip}</span>}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

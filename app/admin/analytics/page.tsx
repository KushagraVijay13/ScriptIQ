"use client";

import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  Award,
  Users,
  Activity,
  Calendar,
  Layers,
  ChevronDown,
  BarChart,
  RefreshCw
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

interface AnalyticsData {
  dailyRegistrations: any[];
  monthlyRegistrations: any[];
  dailyEvaluations: any[];
  monthlyEvaluations: any[];
  averageMarksBySubject: any[];
  mostActiveUsers: any[];
  gradeDistribution: any[];
  topPerformingStudents: any[];
  recentActivity: any[];
}

const PIE_COLORS = ["#2563eb", "#0ea5e9", "#14b8a6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<"daily" | "monthly">("daily");

  const fetchAnalytics = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/analytics");
      if (res.ok) {
        const result = await res.json();
        setData(result);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-8 w-48 bg-slate-800 rounded-lg" />
          <div className="h-10 w-24 bg-slate-800 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-80 bg-slate-900 border border-slate-800 rounded-2xl" />
          <div className="h-80 bg-slate-900 border border-slate-800 rounded-2xl" />
        </div>
      </div>
    );
  }

  // Prep chart data
  const regData = activeTab === "daily" ? data?.dailyRegistrations || [] : data?.monthlyRegistrations || [];
  const evalData = activeTab === "daily" ? data?.dailyEvaluations || [] : data?.monthlyEvaluations || [];
  const subjectsData = data?.averageMarksBySubject || [];
  const gradeData = (data?.gradeDistribution || []).map((g, idx) => ({
    name: g.grade,
    value: g.count
  }));

  return (
    <div className="space-y-6">
      {/* Title & Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-heading">Analytics Panel</h1>
          <p className="text-xs text-slate-400 mt-1">Deep-dive insights on platform growth metrics, academic performance, and system traffic.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 border border-slate-800 p-0.5 rounded-xl flex">
            <button
              onClick={() => setActiveTab("daily")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeTab === "daily" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Daily
            </button>
            <button
              onClick={() => setActiveTab("monthly")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeTab === "monthly" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Monthly
            </button>
          </div>

          <button
            onClick={fetchAnalytics}
            disabled={refreshing}
            className="flex items-center gap-2 py-2 px-3 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl text-xs font-semibold text-slate-200"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Row 1: Registrations & Evaluations Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Signups Chart */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="h-4 w-4 text-blue-400" />
              Registration Growth
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Trends for new user accounts created over time.</p>
          </div>
          <div className="h-64 w-full">
            {regData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">No registration history found</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={regData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRegsOnly" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey={activeTab === "daily" ? "date" : "month"} stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "12px" }}
                    labelStyle={{ color: "#94a3b8", fontWeight: "bold", fontSize: "11px" }}
                    itemStyle={{ fontSize: "12px" }}
                  />
                  <Area type="monotone" dataKey="count" name="Signups" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorRegsOnly)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Evaluations Chart */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <BarChart className="h-4 w-4 text-teal-400" />
              Evaluation Activity
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Trends for answer sheet evaluations generated over time.</p>
          </div>
          <div className="h-64 w-full">
            {evalData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">No evaluations activity found</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={evalData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorEvalsOnly" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey={activeTab === "daily" ? "date" : "month"} stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "12px" }}
                    labelStyle={{ color: "#94a3b8", fontWeight: "bold", fontSize: "11px" }}
                    itemStyle={{ fontSize: "12px" }}
                  />
                  <Area type="monotone" dataKey="count" name="Evaluations" stroke="#14b8a6" strokeWidth={2} fillOpacity={1} fill="url(#colorEvalsOnly)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Subject Performance & Grade splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subject Score Averages (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="h-4 w-4 text-amber-500" />
              Performance by Subject
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Average marks scored across academic topics.</p>
          </div>
          <div className="h-64 w-full">
            {subjectsData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">No evaluations score data found</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart data={subjectsData} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="subject" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} unit="%" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "12px" }}
                    labelStyle={{ color: "#94a3b8", fontWeight: "bold", fontSize: "11px" }}
                    itemStyle={{ fontSize: "12px" }}
                  />
                  <Bar dataKey="averageScore" name="Avg Score" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </RechartsBarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Grade Distribution splits (1 col) */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-purple-400" />
              Evaluation Grades Spread
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Split of grade letters awarded during AI examinations.</p>
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            {gradeData.length === 0 ? (
              <span className="text-xs text-slate-500">No grades spread data</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={gradeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {gradeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "12px" }}
                    itemStyle={{ fontSize: "11px", color: "#fff" }}
                  />
                  <Legend 
                    layout="vertical"
                    align="right"
                    verticalAlign="middle"
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: "10px", color: "#94a3b8" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Leaderboards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Most Active Users */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl shadow-xl text-left">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-1">Most Active Examiners</h3>
          <p className="text-[11px] text-slate-400 mb-4">Users who run the most answer sheet evaluations.</p>
          
          <div className="space-y-3">
            {!data?.mostActiveUsers || data.mostActiveUsers.length === 0 ? (
              <div className="text-xs text-slate-500 text-center py-6">No user evaluation history</div>
            ) : (
              data.mostActiveUsers.map((u, i) => (
                <div key={i} className="flex justify-between items-center bg-slate-950/40 border border-slate-850 p-3 rounded-xl">
                  <div className="leading-tight truncate max-w-[200px]">
                    <span className="text-xs font-bold text-slate-200 block truncate">{u.name}</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5 truncate">{u.email}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-extrabold text-blue-400">{u.count}</span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">Evaluations Run</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Performing Students */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl shadow-xl text-left">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-1">Highest Average Marks</h3>
          <p className="text-[11px] text-slate-400 mb-4">Students/Users with highest overall evaluation percentages.</p>
          
          <div className="space-y-3">
            {!data?.topPerformingStudents || data.topPerformingStudents.length === 0 ? (
              <div className="text-xs text-slate-500 text-center py-6">No completed scores database</div>
            ) : (
              data.topPerformingStudents.map((s, i) => (
                <div key={i} className="flex justify-between items-center bg-slate-950/40 border border-slate-850 p-3 rounded-xl">
                  <div className="leading-tight truncate max-w-[200px]">
                    <span className="text-xs font-bold text-slate-200 block truncate">{s.name}</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5 truncate">{s.email}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-extrabold text-teal-400">{s.avgScore}%</span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">Average Score ({s.count} exams)</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import {
  Database,
  Server,
  Terminal,
  Download,
  Upload,
  AlertTriangle,
  RefreshCw,
  HardDrive,
  CheckCircle2,
  Table as TableIcon
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DatabaseInfo {
  dbName: string;
  host: string;
  status: string;
  totalTables: number;
  totalRecords: number;
  dbSizeMb: number;
  storageUsed: number;
  storageRemaining: number;
  tables: Array<{
    tableName: string;
    tableRows: number;
    tableSizeKb: number;
  }>;
}

export default function DatabasePanelPage() {
  const [dbInfo, setDbInfo] = useState<DatabaseInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [backingUp, setBackingUp] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDbInfo = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/database");
      if (res.ok) {
        const data = await res.json();
        setDbInfo(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDbInfo();
  }, []);

  const handleBackup = async () => {
    setBackingUp(true);
    try {
      const res = await fetch("/api/admin/database", { method: "POST" });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        const today = new Date().toISOString().slice(0, 10);
        a.download = `scriptiq_backup_${today}.sql`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
        fetchDbInfo(); // refresh notification logs if needed
      } else {
        alert("Backup generation failed.");
      }
    } catch (e) {
      console.error(e);
      alert("Failed to connect to backup endpoint.");
    } finally {
      setBackingUp(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-8 w-48 bg-slate-800 rounded-lg" />
          <div className="h-10 w-24 bg-slate-800 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-900 border border-slate-800 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const storagePercentage = dbInfo ? parseFloat(((dbInfo.storageUsed / (dbInfo.storageUsed + dbInfo.storageRemaining)) * 100).toFixed(2)) : 0;

  return (
    <div className="space-y-6 text-left">
      {/* Title & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-heading">Database Panel</h1>
          <p className="text-xs text-slate-400 mt-1">Monitor MySQL table schemas, record statistics, and execute backup exports.</p>
        </div>
        
        <button
          onClick={fetchDbInfo}
          disabled={refreshing}
          className="self-start sm:self-center flex items-center gap-2 py-2 px-3.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 rounded-xl text-xs font-semibold text-slate-200"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          Reload Info
        </button>
      </div>

      {/* Row 1: Structural Metadata Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Node info */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center justify-between shadow-xl relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Database Server</span>
            <span className="text-lg font-bold text-white block truncate max-w-[170px]">{dbInfo?.host || "localhost"}</span>
            <div className="flex items-center gap-1.5 text-[10px] text-emerald-400">
              <CheckCircle2 className="h-3 w-3" />
              Active connection ({dbInfo?.dbName})
            </div>
          </div>
          <div className="w-11 h-11 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/5 shrink-0">
            <Server className="h-5 w-5" />
          </div>
        </div>

        {/* Tables & Records */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center justify-between shadow-xl relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Structural Density</span>
            <span className="text-3xl font-extrabold text-white">{dbInfo?.totalRecords || 0} <span className="text-xs font-semibold text-slate-400">records</span></span>
            <span className="text-[10px] text-slate-400 block">{dbInfo?.totalTables || 0} relational tables mapped</span>
          </div>
          <div className="w-11 h-11 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/5 shrink-0">
            <TableIcon className="h-5 w-5" />
          </div>
        </div>

        {/* Database Size (capacity meter) */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl shadow-xl space-y-3">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Used Storage</span>
              <span className="text-3xl font-extrabold text-white">{dbInfo?.dbSizeMb || 0} <span className="text-xs font-semibold text-slate-400">MB</span></span>
            </div>
            <div className="w-11 h-11 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/5 shrink-0">
              <HardDrive className="h-5 w-5" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-teal-400 rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, storagePercentage || 1)}%` }}
              />
            </div>
            <div className="flex justify-between text-[9px] text-slate-500 font-medium">
              <span>{storagePercentage}% full</span>
              <span>{dbInfo ? (dbInfo.storageUsed + dbInfo.storageRemaining) : 500} MB Total Limit</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Management Tasks (Backups & Tables detail) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Backup utilities panel (1 col) */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl shadow-xl flex flex-col justify-between space-y-6">
          <div className="space-y-3 text-left">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Backup & Recover</h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Export the current snapshot schema definition and record values. The generated SQL script contains drop table commands and insert statements suitable for restoration.
            </p>
            <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl flex items-start gap-2.5">
              <AlertTriangle className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-400 leading-normal">
                Always download a backup file before performing heavy query updates, table adjustments, or system wipes.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={handleBackup}
              disabled={backingUp}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {backingUp ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  Backup Database (Download SQL)
                </>
              )}
            </button>
            
            <button
              disabled
              title="Restoration is managed via SQL client command imports"
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-950 text-slate-500 border border-slate-850 rounded-xl text-xs font-semibold cursor-not-allowed"
            >
              <Upload className="h-4 w-4" />
              Restore Database (Disabled)
            </button>
          </div>
        </div>

        {/* Detailed Database Tables List (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div className="mb-4 text-left">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Schema Relational Density</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Sizes and row allocations for all individual database tables.</p>
          </div>

          <div className="bg-slate-950/30 border border-slate-850 rounded-xl overflow-hidden">
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-850">
              {dbInfo?.tables.map((t) => (
                <div key={t.tableName} className="p-3 flex justify-between items-center hover:bg-slate-900/10 transition-colors">
                  <div className="flex items-center gap-2.5 text-left">
                    <div className="w-7 h-7 rounded bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
                      <Terminal className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-200">{t.tableName}</span>
                      <span className="text-[9px] text-slate-500 block mt-0.5">{t.tableSizeKb} KB total size</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-extrabold text-slate-200">{t.tableRows}</span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">rows</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

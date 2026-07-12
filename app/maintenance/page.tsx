"use client";

import React from "react";
import { Sparkles, AlertTriangle } from "lucide-react";

export default function MaintenancePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-4 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Content */}
      <div className="max-w-md w-full text-center space-y-6 z-10">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center shadow-lg shadow-blue-500/25 mx-auto animate-float">
          <Sparkles className="h-8 w-8 text-white" />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight font-heading">Under Maintenance</h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            ScriptIQ is undergoing scheduled system updates to improve evaluation models. We will return shortly.
          </p>
        </div>

        <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl flex items-start gap-3 text-left">
          <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-slate-200">Checking back later</h4>
            <p className="text-[10px] text-slate-400 mt-1 leading-normal">
              Any files currently in upload queues or evaluations currently processing have been paused and will resume once servers are fully online.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-600">
          Thank you for your patience. &copy; {new Date().getFullYear()} ScriptIQ.
        </p>
      </div>
    </div>
  );
}

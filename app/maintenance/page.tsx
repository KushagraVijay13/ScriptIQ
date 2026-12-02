"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { StudioBackdrop } from "@/components/StudioBackdrop";

export default function MaintenancePage() {
  return (
    <div className="relative min-h-screen bg-background text-foreground flex flex-col justify-center items-center px-4 overflow-hidden">
      <StudioBackdrop variant="workspace" />
      <div className="relative z-10 max-w-md w-full text-center space-y-6">
        <div className="flex justify-center">
          <BrandLogo href="/" />
        </div>

        <div className="rounded-xl border border-border bg-card p-6 sm:p-8 space-y-4 shadow-card">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto text-amber-600 dark:text-amber-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold tracking-tight font-heading">Scheduled Maintenance</h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              ScriptIQ is currently undergoing system maintenance. Access will resume shortly.
            </p>
          </div>
          <p className="text-xs text-muted-foreground border-t border-border pt-4">
            Saved reports and account data remain intact.
          </p>
        </div>

        <p className="text-xs text-muted-foreground font-mono">
          &copy; {new Date().getFullYear()} ScriptIQ
        </p>
      </div>
    </div>
  );
}

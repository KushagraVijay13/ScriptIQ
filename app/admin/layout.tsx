"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Database,
  Settings,
  Menu,
  X,
  Bell,
  LogOut,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/BrandLogo";

const adminNavItems = [
  { href: "/admin/dashboard", icon: LayoutDashboard, label: "Overview" },
  { href: "/admin/users", icon: Users, label: "Users" },
  { href: "/admin/analytics", icon: BarChart3, label: "Analytics" },
  { href: "/admin/database", icon: Database, label: "Database" },
  { href: "/admin/settings", icon: Settings, label: "Settings" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const isLoginPage = pathname === "/admin";

  const fetchNotifications = async () => {
    setLoadingNotifications(true);
    try {
      const res = await fetch("/api/admin/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.slice(0, 5));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingNotifications(false);
    }
  };

  useEffect(() => {
    if (isLoginPage) return;
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [isLoginPage]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/admin/logout", { method: "POST" });
      if (res.ok) {
        window.location.href = "/admin";
      }
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0B0E14] text-slate-100 border-r border-slate-800/80">
      <div className="h-16 px-5 border-b border-slate-800/80 flex items-center justify-between">
        <BrandLogo href="/admin/dashboard" size="sm" subtitle="Admin Console" inverted />
        <button
          type="button"
          className="lg:hidden p-1.5 rounded-md hover:bg-slate-900 border border-slate-800 text-slate-400"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <p className="px-3 py-2 text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-widest">
          Control Plane
        </p>
        {adminNavItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group",
                isActive
                  ? "bg-slate-800/90 text-white"
                  : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
              )}
            >
              <item.icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive ? "text-blue-400" : "text-slate-500 group-hover:text-slate-300"
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800/80 bg-slate-950/60">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-300 font-mono font-semibold text-xs">
            AD
          </div>
          <div className="leading-none">
            <p className="text-xs font-medium text-slate-200">System Admin</p>
            <p className="text-[11px] font-mono text-slate-500 mt-1">Root Access</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-rose-400 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/30 rounded-lg transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#090C11] text-slate-100 flex font-body">
      <aside className="hidden lg:flex flex-col w-64 shrink-0">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 h-full flex flex-col z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <header className="sticky top-0 z-40 bg-[#090C11]/90 backdrop-blur-md border-b border-slate-800/80 h-16 flex items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="lg:hidden p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1 bg-slate-900 border border-slate-800 text-slate-300 text-[11px] font-mono rounded-md">
              <Shield className="h-3 w-3 text-emerald-400" />
              <span>Admin Session</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 transition-colors text-slate-400 hover:text-slate-200"
                aria-label="Audit logs"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-blue-500 rounded-full" />
                )}
              </button>

              {notificationsOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 bg-[#0F131C] border border-slate-800 rounded-xl shadow-elevated py-2 z-50 text-left">
                    <div className="px-4 py-2 border-b border-slate-800 flex justify-between items-center">
                      <span className="text-[11px] font-mono font-semibold text-slate-300 uppercase tracking-wider">
                        Recent Audit Events
                      </span>
                      <button
                        type="button"
                        onClick={fetchNotifications}
                        className="text-[11px] text-blue-400 hover:text-blue-300 font-mono"
                      >
                        Refresh
                      </button>
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60">
                      {loadingNotifications && notifications.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-500">Loading events...</div>
                      ) : notifications.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-500">No active system events</div>
                      ) : (
                        notifications.map((n, i) => (
                          <div key={i} className="p-3 hover:bg-slate-900/70 transition-colors">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span
                                className={cn(
                                  "text-[10px] font-mono px-1.5 py-0.5 rounded uppercase",
                                  n.action.includes("FAILED") || n.action.includes("LOCKED")
                                    ? "bg-rose-950/60 text-rose-400 border border-rose-900/40"
                                    : n.action.includes("SUCCESS") || n.action.includes("USER")
                                      ? "bg-emerald-950/60 text-emerald-400 border border-emerald-900/40"
                                      : "bg-blue-950/60 text-blue-400 border border-blue-900/40"
                                )}
                              >
                                {n.action}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500">
                                {new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{n.details}</p>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="border-t border-slate-800 p-2 text-center">
                      <Link
                        href="/admin/dashboard"
                        onClick={() => setNotificationsOpen(false)}
                        className="text-[11px] text-slate-400 hover:text-slate-200 font-medium"
                      >
                        Open Audit Logs →
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-800">
              <div className="hidden md:block text-right leading-none">
                <p className="text-xs font-medium text-slate-200">Administrator</p>
                <span className="text-[10px] font-mono text-slate-500 uppercase">Root</span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center font-mono font-semibold text-white text-xs select-none">
                A
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto bg-[#090C11]">{children}</main>
      </div>
    </div>
  );
}

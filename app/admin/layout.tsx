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
  Sparkles,
  Menu,
  X,
  Bell,
  LogOut,
  Shield,
  Activity
} from "lucide-react";
import { cn } from "@/lib/utils";

const adminNavItems = [
  { href: "/admin/dashboard", icon: LayoutDashboard, label: "Overview" },
  { href: "/admin/users", icon: Users, label: "User Management" },
  { href: "/admin/analytics", icon: BarChart3, label: "Analytics" },
  { href: "/admin/database", icon: Database, label: "Database Panel" },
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

  // Fetch recent notifications for bell icon dropdown
  const fetchNotifications = async () => {
    setLoadingNotifications(true);
    try {
      const res = await fetch("/api/admin/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.slice(0, 5)); // show top 5 in preview
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingNotifications(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll every 60 seconds
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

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
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 border-r border-slate-800">
      {/* Brand Logo Header */}
      <div className="p-6 border-b border-slate-800 flex items-center justify-between">
        <Link href="/admin/dashboard" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:shadow-blue-500/35 transition-all">
            <Shield className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <span className="font-heading font-bold text-base leading-none block">ScriptIQ</span>
            <span className="text-[10px] text-teal-400 font-bold tracking-wider uppercase block mt-0.5">Admin Central</span>
          </div>
        </Link>
        <button
          className="lg:hidden p-1.5 rounded-lg hover:bg-slate-900 border border-slate-800 text-slate-400"
          onClick={() => setSidebarOpen(false)}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Nav Link List */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        <div className="px-3 mb-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          Management
        </div>
        {adminNavItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group border",
                isActive
                  ? "bg-gradient-to-r from-blue-600/20 to-teal-500/10 text-white border-blue-500/30 shadow-sm shadow-blue-500/5 font-semibold"
                  : "text-slate-400 border-transparent hover:bg-slate-900 hover:text-slate-200"
              )}
            >
              <item.icon className={cn(
                "h-4 w-4 flex-shrink-0 transition-colors",
                isActive ? "text-blue-400" : "text-slate-500 group-hover:text-slate-300"
              )} />
              {item.label}
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Admin Quick Profile info */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/40">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-xs">
            AD
          </div>
          <div className="text-left leading-none">
            <p className="text-xs font-semibold text-slate-200">System Admin</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Manager Account</p>
          </div>
        </div>
        
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold text-red-400 bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 rounded-xl transition-all"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out Dashboard
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-body">
      {/* Desktop Sidebar (Permanent) */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-800 bg-slate-950 shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 h-full flex flex-col z-10 animate-slide-in">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Core Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 h-16 flex items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-400 transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-teal-950/30 border border-teal-900/30 text-teal-400 text-[10px] font-bold tracking-wider uppercase rounded-full">
              <Activity className="h-3 w-3 text-teal-400 animate-pulse" />
              Secure Session Active
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications Menu */}
            <div className="relative">
              <button 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-850 transition-colors text-slate-400 hover:text-slate-200"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full animate-ping" />
              </button>

              {notificationsOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl py-2 z-50 animate-fade-in text-left">
                    <div className="px-4 py-2 border-b border-slate-800 flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">Live System Logs</span>
                      <button 
                        onClick={fetchNotifications}
                        className="text-[10px] text-blue-400 hover:text-blue-300 font-bold uppercase"
                      >
                        Refresh
                      </button>
                    </div>
                    
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/50">
                      {loadingNotifications && notifications.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-500">Loading alerts...</div>
                      ) : notifications.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-500">No active system events</div>
                      ) : (
                        notifications.map((n, i) => (
                          <div key={i} className="p-3 text-left hover:bg-slate-950 transition-colors">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className={cn(
                                "text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider",
                                n.action.includes("FAILED") || n.action.includes("LOCKED")
                                  ? "bg-red-950/50 text-red-400 border border-red-900/30"
                                  : n.action.includes("SUCCESS") || n.action.includes("USER")
                                    ? "bg-green-950/50 text-green-400 border border-green-900/30"
                                    : "bg-blue-950/50 text-blue-400 border border-blue-900/30"
                              )}>
                                {n.action}
                              </span>
                              <span className="text-[9px] text-slate-500">
                                {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
                        className="text-[10px] text-slate-400 hover:text-slate-300 font-semibold"
                      >
                        View audit logs on Dashboard &rarr;
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Shield Indicator */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <div className="hidden md:block text-right leading-none">
                <p className="text-xs font-semibold text-slate-200">Administrator</p>
                <span className="text-[9px] text-teal-400 font-bold uppercase tracking-wider">Root Panel</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-teal-500 flex items-center justify-center font-bold text-white text-xs select-none">
                A
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto relative bg-slate-950">
          {/* Subtly animated decorative gradient blob */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
          <div className="relative z-10">{children}</div>
        </main>
      </div>
    </div>
  );
}

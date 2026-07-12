"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Upload,
  BarChart3,
  BookmarkCheck,
  Settings,
  Sparkles,
  Menu,
  X,
  Bell,
  ChevronDown,
  LogOut,
  User,
  Crown,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useUserStore } from "@/lib/user-store";
import { downloadDesktopShortcut } from "@/lib/desktop-shortcut";
import { Laptop } from "lucide-react";
import { useSession } from "next-auth/react";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/upload", icon: Upload, label: "Upload & Evaluate" },
  { href: "/generate-paper", icon: FileText, label: "Generate Paper", badge: "NEW" },
  { href: "/analytics", icon: BarChart3, label: "Analytics" },
  { href: "/saved-reports", icon: BookmarkCheck, label: "Saved Reports" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, logout, setSessionUser } = useUserStore();
  const { data: session } = useSession();

  // Sync NextAuth session → Zustand store whenever the session is available
  // This fixes stale "User" name when refreshing or returning to the dashboard
  useEffect(() => {
    if (session?.user?.email && session.user.name) {
      // Only update if the store still has the default placeholder name
      if (user.name === "User" || user.email === "") {
        setSessionUser(
          session.user.name,
          session.user.email,
          (session.user as any).role ?? "STUDENT"
        );
      }
    }
  }, [session, user.name, user.email]);

  // Maintenance Mode Check
  useEffect(() => {
    async function checkMaintenance() {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          if (data.maintenance_mode === "true") {
            const role = (session?.user as any)?.role || user.role;
            if (role !== "ADMIN") {
              window.location.href = "/maintenance";
            }
          }
        }
      } catch (err) {
        console.error("Maintenance check error:", err);
      }
    }
    checkMaintenance();
  }, [session, user.role]);

  const handleLogout = () => {
    setUserMenuOpen(false);
    logout();
    window.location.href = "/login";
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:shadow-blue-500/35 transition-shadow">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </div>
          <span className="font-heading font-bold text-lg">
            ScriptIQ
          </span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-0.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group",
                isActive
                  ? "bg-gradient-to-r from-blue-500/15 to-teal-500/10 text-primary border border-primary/20 shadow-sm"
                  : "text-muted-foreground hover:bg-accent/70 hover:text-foreground"
              )}
            >
              <item.icon className={cn(
                "h-4 w-4 flex-shrink-0 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
              )} />
              {item.label}
              {item.badge && (
                <span className="ml-auto px-1.5 py-0.5 rounded-md bg-teal-500 text-white text-[10px] font-bold tracking-wider">
                  {item.badge}
                </span>
              )}
              {item.label === "Upload & Evaluate" && !item.badge && (
                <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary/15 text-primary text-xs font-bold">
                  +
                </span>
              )}
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Credits card */}
      <div className="p-4 border-t border-border">
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-500/10 to-teal-500/8 rounded-xl border border-blue-500/15 p-4">
          <div className="absolute -top-4 -right-4 w-16 h-16 bg-blue-500/10 rounded-full blur-xl" />
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-sm font-semibold">{user.plan || "Free Plan"}</span>
            <Crown className="h-4 w-4 text-amber-500" />
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden mb-2">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-teal-400 rounded-full transition-all duration-700"
              style={{ width: `${(user.evaluationsUsed / (user.totalEvaluations || 10)) * 100}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            {user.evaluationsUsed} of {user.totalEvaluations || 10} evaluations used
          </p>
          <Link href="/pricing">
            <button className="w-full py-2 text-xs font-bold text-white bg-gradient-to-r from-blue-500 to-teal-400 rounded-lg hover:opacity-90 transition-opacity shadow-sm">
              ✨ Upgrade to Pro
            </button>
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-border bg-card text-card-foreground fixed inset-y-0 left-0 z-30 shadow-sm">
        <SidebarContent />
      </aside>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-card text-card-foreground border-r border-border transform transition-transform duration-300 lg:hidden",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-card/95 text-card-foreground backdrop-blur-sm border-b border-border h-16 flex items-center justify-between px-4 md:px-6">
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-accent"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex-1 lg:flex-none" />

          {/* Right: desktop shortcut + theme toggle + notifications + user */}
          <div className="flex items-center gap-3">
            {/* Desktop Shortcut Button */}
            <button
              onClick={() => downloadDesktopShortcut(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000")}
              title="Get Desktop Shortcut (Direct Open)"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-accent text-xs font-medium text-foreground transition-colors shadow-sm"
              id="desktop-shortcut-topbar-btn"
            >
              <Laptop className="h-3.5 w-3.5 text-primary" />
              <span>Desktop Shortcut</span>
            </button>

            <ThemeToggle />

            {/* Notification bell */}
            <button className="relative p-2 rounded-lg hover:bg-accent transition-colors">
              <Bell className="h-5 w-5 text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-blue rounded-full" />
            </button>

            {/* User menu */}
            <div className="relative">
              <button
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-accent transition-colors text-foreground"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                id="user-menu-button"
              >
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-gradient-to-br from-brand-blue to-brand-teal text-white text-xs font-bold">
                    {user.initials || "US"}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium leading-none text-foreground">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.plan || "Free Plan"}</p>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground hidden md:block" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-12 w-52 bg-popover text-popover-foreground rounded-xl border border-border shadow-lg py-2 z-50">
                  <Link
                    href="/settings"
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent transition-colors"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <User className="h-4 w-4" />
                    Profile Settings
                  </Link>
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      downloadDesktopShortcut(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent transition-colors text-left"
                  >
                    <Laptop className="h-4 w-4 text-primary" />
                    Download Desktop Shortcut
                  </button>
                  <Link
                    href="/pricing"
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent transition-colors"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Crown className="h-4 w-4 text-amber-500" />
                    Upgrade Plan
                  </Link>
                  <div className="border-t border-border my-1" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-destructive hover:bg-accent transition-colors text-left"
                    id="logout-btn"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-6 lg:p-8 mesh-bg min-h-screen">{children}</main>
      </div>
    </div>
  );
}

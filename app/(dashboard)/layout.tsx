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
  Menu,
  Bell,
  ChevronDown,
  LogOut,
  User,
  Crown,
  FileText,
  Laptop,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { BrandLogo } from "@/components/BrandLogo";
import { useUserStore } from "@/lib/user-store";
import { downloadDesktopShortcut } from "@/lib/desktop-shortcut";
import { useSession, signOut } from "next-auth/react";
import { StudioBackdrop } from "@/components/StudioBackdrop";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Overview" },
  { href: "/upload", icon: Upload, label: "Evaluate Script" },
  { href: "/generate-paper", icon: FileText, label: "Paper Studio" },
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

  useEffect(() => {
    if (session?.user?.email && session.user.name) {
      if (user.name === "User" || user.email === "") {
        setSessionUser(
          session.user.name,
          session.user.email,
          (session.user as any).role ?? "STUDENT"
        );
      }
    }
  }, [session, user.name, user.email, setSessionUser]);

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

  const handleLogout = async () => {
    setUserMenuOpen(false);
    logout();
    await signOut({ redirect: false });
    window.location.href = "/login";
  };

  const currentNav = navItems.find(
    (item) => pathname === item.href || pathname.startsWith(item.href + "/")
  );

  const usagePercent = Math.min(
    100,
    Math.round((user.evaluationsUsed / (user.totalEvaluations || 10)) * 100)
  );

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-card text-card-foreground">
      <div className="h-16 px-5 border-b border-border flex items-center justify-between">
        <BrandLogo href="/" size="sm" subtitle="Workspace" />
        <button
          type="button"
          className="lg:hidden p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-3 pb-2 text-[10px] font-mono font-semibold uppercase tracking-widest text-muted-foreground">
          Navigation
        </p>
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group",
                isActive
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <item.icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                )}
              />
              <span className="flex-1 truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border">
        <div className="rounded-xl border border-border bg-secondary/40 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground">{user.plan || "Free Plan"}</span>
            <Crown className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${usagePercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono tabular-nums">
            <span>
              {user.evaluationsUsed} / {user.totalEvaluations || 10} used
            </span>
            <span>{usagePercent}%</span>
          </div>
          <Link href="/pricing" className="block pt-0.5">
            <button
              type="button"
              className="w-full py-1.5 px-3 text-xs font-semibold text-foreground bg-card border border-border rounded-lg hover:bg-accent transition-colors"
            >
              Manage Plan
            </button>
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <aside className="hidden lg:flex flex-col w-64 border-r border-border bg-card fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-[1px] z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-200 lg:hidden",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent />
      </aside>

      <div className="flex-1 lg:pl-64 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-background/90 backdrop-blur-md border-b border-border h-16 flex items-center justify-between px-4 md:px-6 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="lg:hidden p-2 rounded-lg border border-border bg-card hover:bg-accent"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
              <span>ScriptIQ</span>
              <span>/</span>
              <span className="text-foreground font-medium">
                {currentNav?.label || "Evaluation Detail"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => downloadDesktopShortcut(typeof window !== "undefined" ? window.location.origin : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000")}
              title="Download Desktop Shortcut"
              className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-lg border border-border bg-card hover:bg-accent text-sm font-medium text-foreground transition-colors"
              id="desktop-shortcut-topbar-btn"
            >
              <Laptop className="h-4 w-4 text-primary" />
              <span>Desktop Shortcut</span>
            </button>

            <ThemeToggle />

            <button
              type="button"
              className="relative p-2.5 rounded-lg border border-transparent hover:border-border hover:bg-card transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-4.5 w-4.5 text-muted-foreground" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full" />
            </button>

            <div className="relative">
              <button
                type="button"
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-lg border border-transparent hover:border-border hover:bg-card transition-colors text-foreground"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                id="user-menu-button"
              >
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs font-mono font-semibold">
                    {user.initials || "US"}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-semibold leading-none text-foreground">{user.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{user.plan || "Free Plan"}</p>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground hidden md:block" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-11 w-52 bg-popover text-popover-foreground rounded-xl border border-border shadow-elevated py-1.5 z-50">
                  <Link
                    href="/settings"
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium hover:bg-accent transition-colors"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                    Profile Settings
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      downloadDesktopShortcut(typeof window !== "undefined" ? window.location.origin : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium hover:bg-accent transition-colors text-left"
                  >
                    <Laptop className="h-3.5 w-3.5 text-muted-foreground" />
                    Desktop Shortcut
                  </button>
                  <Link
                    href="/pricing"
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium hover:bg-accent transition-colors"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Crown className="h-3.5 w-3.5 text-amber-500" />
                    Upgrade Plan
                  </Link>
                  <div className="border-t border-border my-1" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-destructive hover:bg-accent transition-colors text-left"
                    id="logout-btn"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="relative flex-1 p-4 md:p-6 lg:p-7 bg-background">
          <StudioBackdrop variant="workspace" />
          <div className="relative z-10">{children}</div>
        </main>
      </div>
    </div>
  );
}

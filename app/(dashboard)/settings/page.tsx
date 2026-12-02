"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  User,
  Bell,
  CreditCard,
  Shield,
  Crown,
  CheckCircle2,
  Loader2,
  Sun,
  Moon,
  Laptop,
  AlertCircle,
  Eye,
  EyeOff,
  ExternalLink,
  Trash2,
  KeyRound,
} from "lucide-react";
import { useUserStore } from "@/lib/user-store";
import { validateEmail } from "@/lib/email-validator";
import { useTheme } from "@/components/theme-provider";

function Toast({ message, type }: { message: string; type: "success" | "error" }) {
  return (
    <div
      className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-medium mb-4 border ${type === "success"
          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20"
          : "bg-destructive/10 text-destructive border-destructive/20"
        }`}
    >
      {type === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
      <span>{message}</span>
    </div>
  );
}

function Toggle({ id, checked, onChange }: { id: string; checked: boolean; onChange: () => void }) {
  return (
    <button
      id={id}
      type="button"
      onClick={onChange}
      role="switch"
      aria-checked={checked}
      className={`relative w-10 h-5.5 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${checked ? "bg-primary" : "bg-muted border border-border"
        }`}
    >
      <span
        className={`block w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 my-0.5 ${checked ? "translate-x-5" : "translate-x-0.5"
          }`}
      />
    </button>
  );
}

const NOTIF_KEY = "scriptiq-notifications";

function getStoredNotifs() {
  if (typeof window === "undefined") return { eval: true, report: true, tips: true, promo: false };
  try {
    const stored = localStorage.getItem(NOTIF_KEY);
    return stored ? JSON.parse(stored) : { eval: true, report: true, tips: true, promo: false };
  } catch {
    return { eval: true, report: true, tips: true, promo: false };
  }
}

export default function SettingsPage() {
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const { user, updateUser, logout } = useUserStore();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSuggestion, setEmailSuggestion] = useState<string | undefined>(undefined);
  const [grade, setGrade] = useState(user.grade || "Grade 12");
  const [role, setRole] = useState(user.role || "STUDENT");
  const [school, setSchool] = useState(user.school || "");

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    if (user.grade) setGrade(user.grade);
    if (user.role) setRole(user.role);
    if (user.school !== undefined) setSchool(user.school);
  }, [user.name, user.email, user.grade, user.role, user.school]);

  const [notifs, setNotifs] = useState(getStoredNotifs);
  const toggleNotif = (key: keyof typeof notifs) => {
    setNotifs((prev: typeof notifs) => {
      const updated = { ...prev, [key]: !prev[key] };
      localStorage.setItem(NOTIF_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const handleEmailChange = (val: string) => {
    setEmail(val);
    if (val.trim()) {
      const res = validateEmail(val);
      if (!res.isValid) {
        setEmailError(res.error ?? null);
        setEmailSuggestion(res.suggestion);
      } else {
        setEmailError(null);
        setEmailSuggestion(undefined);
      }
    } else {
      setEmailError(null);
      setEmailSuggestion(undefined);
    }
  };

  const handleSave = async () => {
    const valRes = validateEmail(email);
    if (!valRes.isValid) {
      setEmailError(valRes.error ?? null);
      setEmailSuggestion(valRes.suggestion);
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    updateUser({ name, email, grade, role: role as any, school });
    setSaving(false);
    setProfileMsg({ text: "Profile preferences saved.", type: "success" });
    setTimeout(() => setProfileMsg(null), 3000);
  };

  const handlePasswordChange = async () => {
    if (!currentPwd) {
      setPwdMsg({ text: "Enter your current password.", type: "error" });
      return;
    }
    if (newPwd.length < 8) {
      setPwdMsg({ text: "New password must be at least 8 characters.", type: "error" });
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdMsg({ text: "New passwords do not match.", type: "error" });
      return;
    }
    setPwdSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    setPwdSaving(false);
    setCurrentPwd("");
    setNewPwd("");
    setConfirmPwd("");
    setPwdMsg({ text: "Password updated.", type: "success" });
    setTimeout(() => setPwdMsg(null), 3000);
  };

  const handleDeleteAccount = () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear your local account session?\n\nThis removes local cached reports and signs you out."
    );
    if (confirmed) {
      logout();
      window.location.href = "/";
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold font-heading tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1 text-base">
          Manage profile details, appearance, notifications, and security
        </p>
      </div>

      <Tabs defaultValue="profile">
        <TabsList className="mb-5 flex-wrap h-auto">
          <TabsTrigger value="profile" id="tab-profile"><User className="h-3.5 w-3.5 mr-1.5" />Profile</TabsTrigger>
          <TabsTrigger value="notifications" id="tab-notifications"><Bell className="h-3.5 w-3.5 mr-1.5" />Notifications</TabsTrigger>
          <TabsTrigger value="appearance" id="tab-appearance"><Sun className="h-3.5 w-3.5 mr-1.5" />Appearance</TabsTrigger>
          <TabsTrigger value="subscription" id="tab-subscription"><CreditCard className="h-3.5 w-3.5 mr-1.5" />Plan</TabsTrigger>
          <TabsTrigger value="security" id="tab-security"><Shield className="h-3.5 w-3.5 mr-1.5" />Security</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Profile Information</CardTitle>
              <CardDescription>Update your display details and academic tier.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {profileMsg && <Toast message={profileMsg.text} type={profileMsg.type} />}

              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14">
                  <AvatarFallback className="bg-primary text-primary-foreground text-base font-mono font-semibold">
                    {user.initials || "US"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-sm">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                  <Badge variant="info" className="mt-1.5 text-[11px] font-mono">
                    {user.plan || "Free Plan"}
                  </Badge>
                </div>
              </div>

              <Separator />

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="settings-name" className="text-xs">Full Name</Label>
                  <Input id="settings-name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="settings-email" className="text-xs">Email Address</Label>
                  <Input
                    id="settings-email"
                    type="email"
                    className={emailError ? "border-destructive" : ""}
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                  />
                  {emailError && (
                    <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                      <AlertCircle className="h-3 w-3" />
                      {emailError}
                      {emailSuggestion && (
                        <button type="button" onClick={() => handleEmailChange(emailSuggestion)} className="font-semibold underline ml-1">
                          Use {emailSuggestion}
                        </button>
                      )}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="settings-grade" className="text-xs">Grade / Level</Label>
                  <Select value={grade} onValueChange={setGrade}>
                    <SelectTrigger id="settings-grade"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Grade 10", "Grade 11", "Grade 12", "Undergraduate", "Postgraduate"].map((g) => (
                        <SelectItem key={g} value={g}>{g}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="settings-role" className="text-xs">Role</Label>
                  <Select value={role} onValueChange={(v) => setRole(v as any)}>
                    <SelectTrigger id="settings-role"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="STUDENT">Student</SelectItem>
                      <SelectItem value="TEACHER">Teacher</SelectItem>
                      <SelectItem value="INSTITUTION">Institution</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <Label htmlFor="settings-school" className="text-xs">School / Institution</Label>
                  <Input id="settings-school" placeholder="e.g. Delhi Public School" value={school} onChange={(e) => setSchool(e.target.value)} />
                </div>
              </div>

              <Button id="save-profile-btn" className="gap-2" onClick={handleSave} disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Notification Preferences</CardTitle>
              <CardDescription>Preferences are saved automatically in your browser.</CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              {[
                { key: "eval" as const, id: "notif-eval", title: "Evaluation Complete", desc: "Notify when answer script grading finishes" },
                { key: "report" as const, id: "notif-report", title: "Weekly Summary", desc: "Weekly performance digest every Monday" },
                { key: "tips" as const, id: "notif-tips", title: "Revision Suggestions", desc: "Topic focus notes based on recent scores" },
                { key: "promo" as const, id: "notif-promo", title: "Release Notes", desc: "New assessment tools and feature announcements" },
              ].map((n) => (
                <div key={n.id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="text-xs text-muted-foreground">{n.desc}</p>
                  </div>
                  <Toggle id={n.id} checked={notifs[n.key]} onChange={() => toggleNotif(n.key)} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <AppearanceSection />
        </TabsContent>

        <TabsContent value="subscription">
          <div className="space-y-4">
            <Card>
              <CardContent className="p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold font-heading">{user.plan || "Free Plan"}</h3>
                    <p className="text-muted-foreground text-xs mt-0.5 font-mono tabular-nums">
                      {user.evaluationsUsed} of {user.totalEvaluations || 10} monthly evaluations used
                    </p>
                  </div>
                  <Crown className="h-6 w-6 text-amber-500" />
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${Math.min((user.evaluationsUsed / (user.totalEvaluations || 10)) * 100, 100)}%` }}
                  />
                </div>
                <Link href="/pricing" className="block">
                  <Button className="w-full gap-2" id="upgrade-btn">
                    <Crown className="h-4 w-4" />
                    Upgrade to Pro — ₹299/month
                    <ExternalLink className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="text-sm font-semibold mb-3">Pro Plan Includes</h3>
                <ul className="grid sm:grid-cols-2 gap-2 text-xs text-muted-foreground">
                  {[
                    "100 evaluations per month",
                    "Full analytics dashboard",
                    "Detailed rubric feedback",
                    "Custom answer keys",
                    "Printable PDF exports",
                    "Priority support",
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <KeyRound className="h-4 w-4" /> Change Password
                </CardTitle>
                <CardDescription>Update your account password.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {pwdMsg && <Toast message={pwdMsg.text} type={pwdMsg.type} />}

                <div className="space-y-1.5">
                  <Label htmlFor="current-password" className="text-xs">Current Password</Label>
                  <div className="relative">
                    <Input id="current-password" type={showPwd ? "text" : "password"} placeholder="••••••••" value={currentPwd} onChange={(e) => setCurrentPwd(e.target.value)} className="pr-10" />
                    <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-password" className="text-xs">New Password</Label>
                  <Input id="new-password" type={showPwd ? "text" : "password"} placeholder="Min. 8 characters" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} className={newPwd && newPwd.length < 8 ? "border-destructive" : ""} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="confirm-password" className="text-xs">Confirm Password</Label>
                  <Input id="confirm-password" type={showPwd ? "text" : "password"} placeholder="••••••••" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} className={confirmPwd && confirmPwd !== newPwd ? "border-destructive" : ""} />
                </div>
                <Button className="gap-2" id="change-password-btn" onClick={handlePasswordChange} disabled={pwdSaving}>
                  {pwdSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4" />
                      Update Password
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card className="border-destructive/30">
              <CardHeader>
                <CardTitle className="text-base text-destructive flex items-center gap-2">
                  <Trash2 className="h-4 w-4" /> Danger Zone
                </CardTitle>
                <CardDescription>Irreversible session and data reset actions.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg border border-destructive/20 bg-destructive/5 flex flex-wrap items-center justify-between gap-4">
                  <div className="max-w-md">
                    <p className="text-sm font-semibold text-destructive">Delete Account</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Permanently clear your session and associated workspace history.
                    </p>
                  </div>
                  <Button variant="destructive" size="sm" id="delete-account-btn" onClick={handleDeleteAccount} className="gap-2">
                    <Trash2 className="h-3.5 w-3.5" /> Delete Account
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AppearanceSection() {
  const { theme, setTheme, resolvedTheme } = useTheme();

  const themeOptions = [
    { id: "light", title: "Light", desc: "Archival paper off-white with cobalt ink", icon: Sun },
    { id: "dark", title: "Dark", desc: "Low-glare studio slate palette", icon: Moon },
    { id: "system", title: "System", desc: "Follow your OS display preference", icon: Laptop },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Appearance</CardTitle>
        <CardDescription>
          Active mode: <strong className="text-foreground capitalize">{resolvedTheme}</strong>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-3 gap-4">
          {themeOptions.map((opt) => {
            const isSelected = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id as any)}
                className={`text-left rounded-xl border p-4 transition-colors ${isSelected
                    ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                    : "border-border hover:border-primary/40 hover:bg-secondary/40"
                  }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg border border-border bg-card flex items-center justify-center text-primary">
                    <opt.icon className="h-4 w-4" />
                  </div>
                  <span
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? "border-primary bg-primary" : "border-muted-foreground/40"
                      }`}
                  >
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                </div>
                <p className="font-semibold text-sm text-foreground">{opt.title}</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{opt.desc}</p>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

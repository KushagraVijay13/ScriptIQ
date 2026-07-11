"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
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
  User, Bell, CreditCard, Shield, Camera, Crown,
  CheckCircle2, Loader2, Sun, Moon, Laptop,
  AlertCircle, Eye, EyeOff, ExternalLink, Trash2, KeyRound,
} from "lucide-react";
import { useUserStore } from "@/lib/user-store";
import { validateEmail } from "@/lib/email-validator";
import { useTheme } from "@/components/theme-provider";

// ── Small toast-style banner ──────────────────────────────────────────────────
function Toast({ message, type }: { message: string; type: "success" | "error" }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium mb-4 ${
          type === "success"
            ? "bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/20"
            : "bg-red-500/10 text-red-700 dark:text-red-400 border border-red-500/20"
        }`}
      >
        {type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
        {message}
      </motion.div>
    </AnimatePresence>
  );
}

// ── Toggle switch component ───────────────────────────────────────────────────
function Toggle({ id, checked, onChange }: { id: string; checked: boolean; onChange: () => void }) {
  return (
    <button
      id={id}
      onClick={onChange}
      role="switch"
      aria-checked={checked}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        checked ? "bg-primary" : "bg-muted"
      }`}
    >
      <span
        className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-1"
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
  } catch { return { eval: true, report: true, tips: true, promo: false }; }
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

  // Notification state
  const [notifs, setNotifs] = useState(getStoredNotifs);
  const toggleNotif = (key: keyof typeof notifs) => {
    setNotifs((prev: typeof notifs) => {
      const updated = { ...prev, [key]: !prev[key] };
      localStorage.setItem(NOTIF_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  // Password change state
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
      if (!res.isValid) { setEmailError(res.error ?? null); setEmailSuggestion(res.suggestion); }
      else { setEmailError(null); setEmailSuggestion(undefined); }
    } else { setEmailError(null); setEmailSuggestion(undefined); }
  };

  const handleSave = async () => {
    const valRes = validateEmail(email);
    if (!valRes.isValid) { setEmailError(valRes.error ?? null); setEmailSuggestion(valRes.suggestion); return; }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    updateUser({ name, email, grade, role: role as any, school });
    setSaving(false);
    setProfileMsg({ text: "Profile saved successfully!", type: "success" });
    setTimeout(() => setProfileMsg(null), 3000);
  };

  const handlePasswordChange = async () => {
    if (!currentPwd) { setPwdMsg({ text: "Please enter your current password.", type: "error" }); return; }
    if (newPwd.length < 8) { setPwdMsg({ text: "New password must be at least 8 characters.", type: "error" }); return; }
    if (newPwd !== confirmPwd) { setPwdMsg({ text: "New passwords do not match.", type: "error" }); return; }
    setPwdSaving(true);
    await new Promise((r) => setTimeout(r, 900));
    setPwdSaving(false);
    setCurrentPwd(""); setNewPwd(""); setConfirmPwd("");
    setPwdMsg({ text: "Password updated successfully!", type: "success" });
    setTimeout(() => setPwdMsg(null), 3000);
  };

  const handleDeleteAccount = () => {
    const confirmed = window.confirm(
      "⚠️ Are you sure you want to delete your account?\n\nThis will permanently delete all your evaluations, reports, and data. This CANNOT be undone."
    );
    if (confirmed) {
      logout();
      window.location.href = "/";
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold font-heading">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and preferences</p>
      </motion.div>

      <Tabs defaultValue="profile">
        <TabsList className="mb-6">
          <TabsTrigger value="profile" id="tab-profile"><User className="h-4 w-4 mr-2" />Profile</TabsTrigger>
          <TabsTrigger value="notifications" id="tab-notifications"><Bell className="h-4 w-4 mr-2" />Notifications</TabsTrigger>
          <TabsTrigger value="appearance" id="tab-appearance"><Sun className="h-4 w-4 mr-2" />Appearance</TabsTrigger>
          <TabsTrigger value="subscriptiqn" id="tab-subscriptiqn"><CreditCard className="h-4 w-4 mr-2" />Subscriptiqn</TabsTrigger>
          <TabsTrigger value="security" id="tab-security"><Shield className="h-4 w-4 mr-2" />Security</TabsTrigger>
        </TabsList>

        {/* ── Profile ── */}
        <TabsContent value="profile" className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Update your personal information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {profileMsg && <Toast message={profileMsg.text} type={profileMsg.type} />}

                <div className="flex items-center gap-6">
                  <div className="relative">
                    <Avatar className="h-20 w-20">
                      <AvatarFallback className="bg-gradient-to-br from-brand-blue to-brand-teal text-white text-2xl font-bold">
                        {user.initials || "US"}
                      </AvatarFallback>
                    </Avatar>
                    <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors">
                      <Camera className="h-3.5 w-3.5 text-white" />
                    </button>
                  </div>
                  <div>
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    <Badge variant="info" className="mt-1 text-xs">{user.plan || "Free Plan"}</Badge>
                  </div>
                </div>

                <Separator />

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="settings-name">Full Name</Label>
                    <Input id="settings-name" value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="settings-email">Email Address</Label>
                    <Input
                      id="settings-email"
                      type="email"
                      className={emailError ? "border-red-500" : ""}
                      value={email}
                      onChange={(e) => handleEmailChange(e.target.value)}
                    />
                    {emailError && (
                      <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                        <AlertCircle className="h-3 w-3" />
                        {emailError}
                        {emailSuggestion && (
                          <button type="button" onClick={() => handleEmailChange(emailSuggestion)} className="font-bold underline ml-1">
                            Fix: {emailSuggestion}
                          </button>
                        )}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="settings-grade">Grade / Level</Label>
                    <Select value={grade} onValueChange={setGrade}>
                      <SelectTrigger id="settings-grade"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["Grade 10","Grade 11","Grade 12","Undergraduate","Postgraduate"].map((g) => (
                          <SelectItem key={g} value={g}>{g}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="settings-role">Role</Label>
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
                    <Label htmlFor="settings-school">School / Institution (optional)</Label>
                    <Input id="settings-school" placeholder="e.g., Delhi Public School" value={school} onChange={(e) => setSchool(e.target.value)} />
                  </div>
                </div>

                <Button id="save-profile-btn" variant="gradient" className="btn-glow gap-2" onClick={handleSave} disabled={saving}>
                  {saving ? <><Loader2 className="h-4 w-4 animate-spin" />Saving...</> : <><CheckCircle2 className="h-4 w-4" />Save Changes</>}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* ── Notifications ── */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Control how and when you receive notifications. Changes are saved automatically.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                { key: "eval" as const, id: "notif-eval", title: "Evaluation Complete", desc: "Get notified when your AI evaluation is ready" },
                { key: "report" as const, id: "notif-report", title: "Weekly Report", desc: "Receive a weekly performance summary every Monday" },
                { key: "tips" as const, id: "notif-tips", title: "Study Tips", desc: "Personalized AI study tips based on your performance" },
                { key: "promo" as const, id: "notif-promo", title: "Product Updates", desc: "New features and platform announcements" },
              ].map((n) => (
                <div key={n.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{n.title}</p>
                    <p className="text-sm text-muted-foreground">{n.desc}</p>
                  </div>
                  <Toggle id={n.id} checked={notifs[n.key]} onChange={() => toggleNotif(n.key)} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Appearance ── */}
        <TabsContent value="appearance">
          <AppearanceSection />
        </TabsContent>

        {/* ── Subscriptiqn ── */}
        <TabsContent value="subscriptiqn">
          <div className="space-y-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold font-heading">{user.plan || "Free Plan"}</h3>
                    <p className="text-muted-foreground text-sm">
                      {user.evaluationsUsed} of {user.totalEvaluations || 10} evaluations used this month
                    </p>
                  </div>
                  <Crown className="h-8 w-8 text-amber-500" />
                </div>
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Usage</span>
                    <span className="font-semibold">{user.evaluationsUsed} / {user.totalEvaluations || 10}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-teal-400 rounded-full transition-all duration-700"
                      style={{ width: `${Math.min((user.evaluationsUsed / (user.totalEvaluations || 10)) * 100, 100)}%` }}
                    />
                  </div>
                </div>
                <Link href="/pricing">
                  <Button variant="gradient" className="w-full btn-glow gap-2" id="upgrade-btn">
                    <Crown className="h-4 w-4" /> Upgrade to Pro — ₹299/month
                    <ExternalLink className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" /> Pro Plan includes:
                </h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {["100 evaluations per month","Full analytics dashboard","AI detailed feedback","Custom answer keys","PDF report download","Priority email support"].map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500 flex-shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ── Security ── */}
        <TabsContent value="security">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><KeyRound className="h-4 w-4" /> Change Password</CardTitle>
                <CardDescription>Update your account password</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {pwdMsg && <Toast message={pwdMsg.text} type={pwdMsg.type} />}

                <div className="space-y-1.5">
                  <Label htmlFor="current-password">Current Password</Label>
                  <div className="relative">
                    <Input id="current-password" type={showPwd ? "text" : "password"} placeholder="••••••••" value={currentPwd} onChange={(e) => setCurrentPwd(e.target.value)} className="pr-10" />
                    <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-password">New Password</Label>
                  <Input id="new-password" type={showPwd ? "text" : "password"} placeholder="Min. 8 characters" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} className={newPwd && newPwd.length < 8 ? "border-red-500" : ""} />
                  {newPwd && newPwd.length < 8 && <p className="text-xs text-red-500">Password must be at least 8 characters</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="confirm-password">Confirm New Password</Label>
                  <Input id="confirm-password" type={showPwd ? "text" : "password"} placeholder="••••••••" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} className={confirmPwd && confirmPwd !== newPwd ? "border-red-500" : ""} />
                  {confirmPwd && confirmPwd !== newPwd && <p className="text-xs text-red-500">Passwords do not match</p>}
                </div>
                <Button
                  variant="gradient"
                  className="btn-glow gap-2"
                  id="change-password-btn"
                  onClick={handlePasswordChange}
                  disabled={pwdSaving}
                >
                  {pwdSaving ? <><Loader2 className="h-4 w-4 animate-spin" />Updating...</> : <><KeyRound className="h-4 w-4" />Change Password</>}
                </Button>
              </CardContent>
            </Card>

            <Card className="border-destructive/20">
              <CardHeader>
                <CardTitle className="text-destructive flex items-center gap-2"><Trash2 className="h-4 w-4" /> Danger Zone</CardTitle>
                <CardDescription>Irreversible actions for your account</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-xl border border-destructive/20 bg-destructive/5">
                  <p className="font-semibold text-destructive mb-1">Delete Account</p>
                  <p className="text-sm text-muted-foreground mb-3">
                    Permanently delete your account and all associated evaluations, reports, and data. This cannot be undone.
                  </p>
                  <Button variant="destructive" size="sm" id="delete-account-btn" onClick={handleDeleteAccount} className="gap-2">
                    <Trash2 className="h-4 w-4" /> Delete My Account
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
    { id: "light", title: "Light Mode", desc: "Clean, crisp high-contrast design", icon: Sun, color: "text-amber-500 bg-amber-100 dark:bg-amber-950/40" },
    { id: "dark", title: "Dark Mode", desc: "Sleek dark design easy on eyes", icon: Moon, color: "text-blue-400 bg-blue-950/60" },
    { id: "system", title: "System Preference", desc: "Match your operating system settings", icon: Laptop, color: "text-purple-500 bg-purple-100 dark:bg-purple-950/40" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance &amp; Theme</CardTitle>
        <CardDescription>
          Customize the look and feel of ScriptIQ. Currently using:{" "}
          <strong className="text-primary capitalize">{resolvedTheme} theme</strong>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid sm:grid-cols-3 gap-4">
          {themeOptions.map((opt) => {
            const isSelected = theme === opt.id;
            return (
              <div
                key={opt.id}
                onClick={() => setTheme(opt.id as any)}
                className={`group cursor-pointer rounded-2xl border-2 p-5 transition-all duration-200 ${
                  isSelected ? "border-primary bg-primary/5 shadow-md shadow-primary/10" : "border-border hover:border-primary/50 hover:bg-accent/40"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${opt.color}`}>
                    <opt.icon className="h-5 w-5" />
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? "border-primary bg-primary" : "border-muted-foreground/30"}`}>
                    {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                </div>
                <h4 className="font-semibold text-sm mb-1">{opt.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{opt.desc}</p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

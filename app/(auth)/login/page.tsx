"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Mail, Lock, ArrowRight, Loader2, AlertCircle, CheckCircle2, CheckCircle, Shield } from "lucide-react";
import { useUserStore } from "@/lib/user-store";
import { validateGmail } from "@/lib/email-validator";
import { GoogleAuthModal } from "@/components/auth/GoogleAuthModal";
import { signIn, getSession } from "next-auth/react";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function LoginContent() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSuggestion, setEmailSuggestion] = useState<string | undefined>(undefined);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const searchParams = useSearchParams();
  const justRegistered = searchParams.get("registered") === "true";

  const setSessionUser = useUserStore((state) => state.setSessionUser);

  const handleEmailChange = (val: string) => {
    setEmail(val);
    if (val.trim()) {
      const res = validateGmail(val);
      if (!res.isValid) {
        setEmailError(res.error);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const valRes = validateGmail(email);
    if (!valRes.isValid) {
      setEmailError(valRes.error);
      setEmailSuggestion(valRes.suggestion);
      return;
    }

    const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) {
      setPasswordError("Password must be at least 8 characters, containing at least one uppercase letter and one number.");
      return;
    }

    setLoading(true);
    setPasswordError(null);

    const result = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    if (result?.error) {
      const errorMsg =
        result.error === "No user found with this email"
          ? "No account found with this email. Please sign up first."
          : result.error === "Incorrect password"
          ? "Incorrect password. Please try again."
          : "Invalid email or password. Please try again.";
      setPasswordError(errorMsg);
      setLoading(false);
      return;
    }

    const session = await getSession();
    if (session?.user) {
      setSessionUser(
        session.user.name ?? email.split("@")[0],
        session.user.email ?? email,
        (session.user as any).role ?? "STUDENT"
      );
    }

    setLoading(false);
    window.location.href = "/dashboard";
  };

  const handleGoogleSuccess = (gmail: string, name: string) => {
    setSessionUser(name, gmail, "STUDENT");
    window.location.href = "/dashboard";
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-7 flex justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-tight mb-1.5">
            Sign in to ScriptIQ
          </h1>
          <p className="text-muted-foreground text-sm">
            Access your evaluation workspace and paper studio.
          </p>
        </div>
        <Link
          href="/admin"
          title="Admin Control Center"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border bg-card hover:bg-accent text-xs font-medium text-muted-foreground hover:text-foreground transition-colors shrink-0"
        >
          <Shield className="h-3.5 w-3.5 text-primary" />
          <span>Admin</span>
        </Link>
      </div>

      {justRegistered && (
        <div className="flex items-center gap-2.5 p-3 mb-5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span>Account created successfully. Sign in with your email and password.</span>
        </div>
      )}

      <Button
        variant="outline"
        className="w-full gap-2.5 h-11 mb-5"
        type="button"
        onClick={() => setGoogleModalOpen(true)}
        disabled={loading}
      >
        <GoogleIcon />
        Continue with Google
      </Button>

      <GoogleAuthModal
        isOpen={googleModalOpen}
        onClose={() => setGoogleModalOpen(false)}
        onSuccess={handleGoogleSuccess}
      />

      <div className="relative mb-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs text-muted-foreground">
          <span className="bg-card px-3 font-mono uppercase tracking-wider text-[11px]">
            or with email
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="login-email">Email address</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="login-email"
              type="email"
              placeholder="you@gmail.com"
              className={`pl-10 ${emailError ? "border-destructive focus-visible:ring-destructive/30" : email && !emailError ? "border-emerald-500/60" : ""}`}
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              required
            />
            {email && !emailError && (
              <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-600" />
            )}
          </div>
          {emailError && (
            <div className="p-2.5 rounded-lg bg-destructive/10 border border-destructive/20 text-xs text-destructive flex items-start gap-2 mt-1">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <div>
                <span>{emailError}</span>
                {emailSuggestion && (
                  <button
                    type="button"
                    onClick={() => handleEmailChange(emailSuggestion)}
                    className="mt-1 font-semibold underline block"
                  >
                    Use {emailSuggestion}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">Password</Label>
            <Link href="/forgot-password" className="text-xs text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className={`pl-10 pr-10 ${passwordError ? "border-destructive focus-visible:ring-destructive/30" : ""}`}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError(null);
              }}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {passwordError && (
            <div className="flex items-start gap-2 mt-1.5 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>{passwordError}</span>
            </div>
          )}
        </div>

        <Button type="submit" className="w-full h-11" disabled={loading || !!emailError}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="text-primary font-medium hover:underline">
          Create a free account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-96 bg-muted/60 rounded-xl animate-pulse" />}>
      <LoginContent />
    </Suspense>
  );
}

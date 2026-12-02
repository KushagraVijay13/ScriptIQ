"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, ArrowRight, Loader2, CheckCircle2, ArrowLeft, AlertCircle } from "lucide-react";
import { validateGmail } from "@/lib/email-validator";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleEmailChange = (val: string) => {
    setEmail(val);
    if (val.trim()) {
      const res = validateGmail(val);
      setEmailError(res.isValid ? null : (res.error ?? null));
    } else {
      setEmailError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateGmail(email);
    if (!res.isValid) {
      setEmailError(res.error ?? "Invalid email");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    setLoading(false);
    setSent(true);
  };

  return (
    <div className="animate-fade-in">
      {!sent ? (
        <div>
          <div className="mb-7">
            <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-tight mb-1.5">
              Reset password
            </h1>
            <p className="text-sm text-muted-foreground">
              Enter your email address and we&apos;ll send you a reset link.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="forgot-email">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="forgot-email"
                  type="email"
                  placeholder="you@gmail.com"
                  className={`pl-10 ${emailError ? "border-destructive" : email && !emailError ? "border-emerald-500/60" : ""}`}
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  required
                />
                {email && !emailError && (
                  <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-600" />
                )}
              </div>
              {emailError && (
                <p className="text-xs text-destructive flex items-center gap-1.5 mt-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {emailError}
                </p>
              )}
            </div>

            <Button type="submit" className="w-full h-11" disabled={loading || !!emailError}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending link...
                </>
              ) : (
                <>
                  Send reset link <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            <Link href="/login" className="text-primary font-medium hover:underline inline-flex items-center gap-1.5">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
            </Link>
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold font-heading mb-2">Check your inbox</h2>
          <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
            We sent password reset instructions to <strong className="text-foreground">{email}</strong>.
          </p>
          <Button variant="outline" size="sm" onClick={() => { setSent(false); setEmail(""); }}>
            Try a different email
          </Button>
          <div className="mt-6 pt-5 border-t border-border">
            <Link href="/login" className="text-sm text-primary font-medium hover:underline inline-flex items-center gap-1.5">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

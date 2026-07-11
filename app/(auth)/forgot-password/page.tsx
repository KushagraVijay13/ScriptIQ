"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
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
    if (!res.isValid) { setEmailError(res.error ?? "Invalid email"); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    setSent(true);
  };

  return (
    <div className="animate-scale-in">
      <AnimatePresence mode="wait">
        {!sent ? (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="mb-8">
              <h1 className="text-3xl font-bold font-heading mb-2">Forgot password?</h1>
              <p className="text-muted-foreground">
                Enter your email and we&apos;ll send you a reset link.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="forgot-email">Email address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="forgot-email"
                    type="email"
                    placeholder="you@gmail.com"
                    className={`pl-10 ${emailError ? "border-red-500" : email && !emailError ? "border-green-500" : ""}`}
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    required
                  />
                  {email && !emailError && (
                    <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
                  )}
                </div>
                {emailError && (
                  <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                    <AlertCircle className="h-3 w-3" /> {emailError}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                variant="gradient"
                className="w-full h-12 btn-glow"
                disabled={loading || !!emailError}
              >
                {loading ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</>
                ) : (
                  <>Send Reset Link <ArrowRight className="ml-2 h-4 w-4" /></>
                )}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              <Link href="/login" className="text-primary font-medium hover:underline flex items-center justify-center gap-1">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
              </Link>
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
            <div className="relative inline-flex mb-6">
              <div className="absolute inset-0 bg-green-500/20 rounded-full blur-xl" />
              <div className="relative w-16 h-16 rounded-full bg-green-500/15 border-2 border-green-500 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-8 w-8 text-green-500" />
              </div>
            </div>
            <h2 className="text-2xl font-bold font-heading mb-2">Check your email</h2>
            <p className="text-muted-foreground text-sm mb-6">
              We&apos;ve sent a password reset link to<br />
              <strong className="text-foreground">{email}</strong>
            </p>
            <p className="text-xs text-muted-foreground mb-4">Didn&apos;t receive it? Check your spam folder or</p>
            <Button variant="outline" onClick={() => { setSent(false); setEmail(""); }}>
              Try a different email
            </Button>
            <p className="mt-6 text-sm">
              <Link href="/login" className="text-primary font-medium hover:underline flex items-center justify-center gap-1">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
              </Link>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

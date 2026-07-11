"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Mail, Loader2, CheckCircle2, AlertCircle, Sparkles, UserCheck } from "lucide-react";
import { validateGmail } from "@/lib/email-validator";
import { useUserStore } from "@/lib/user-store";

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (email: string, name: string) => void;
}

export function GoogleAuthModal({ isOpen, onClose, onSuccess }: GoogleAuthModalProps) {
  const currentUser = useUserStore((state) => state.user);

  const defaultEmail = currentUser?.email && currentUser.email.includes("@") ? currentUser.email : "alex.johnson@gmail.com";
  const defaultName = currentUser?.name || "Alex Johnson";

  const [email, setEmail] = useState(defaultEmail);
  const [name, setName] = useState(defaultName);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<string | undefined>(undefined);

  const handleEmailChange = (val: string) => {
    setEmail(val);
    const res = validateGmail(val);
    if (!res.isValid) {
      setErrorMsg(res.error);
      setSuggestion(res.suggestion);
    } else {
      setErrorMsg(null);
      setSuggestion(undefined);
    }
  };

  const handleSelectQuickAccount = (accEmail: string, accName: string) => {
    setEmail(accEmail);
    setName(accName);
    setErrorMsg(null);
    setSuggestion(undefined);
  };

  const handleProceed = async () => {
    const res = validateGmail(email);
    if (!res.isValid) {
      setErrorMsg(res.error);
      setSuggestion(res.suggestion);
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    setLoading(false);

    // Deriving full name from email if name not updated
    const finalName = name || email.split("@")[0].replace(/[._-]/g, " ");
    onSuccess(email, finalName);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent className="sm:max-w-[440px] p-6 rounded-2xl border border-border shadow-2xl">
        <DialogHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center shadow-inner border border-slate-200">
            <GoogleLogo />
          </div>
          <DialogTitle className="text-2xl font-bold font-heading">
            Sign in with Google
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Choose your Google Account or enter your Gmail address to log in to ScriptIQ
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 my-2">
          {/* Quick Account Suggestions */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Select Google Account
            </p>
            <div
              onClick={() => handleSelectQuickAccount(defaultEmail, defaultName)}
              className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                email === defaultEmail
                  ? "border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 ring-1 ring-blue-500"
                  : "border-border hover:border-slate-400 hover:bg-muted/50"
              }`}
            >
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-xs">
                  {defaultName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{defaultName}</p>
                <p className="text-xs text-muted-foreground truncate">{defaultEmail}</p>
              </div>
              {email === defaultEmail && (
                <UserCheck className="h-4 w-4 text-blue-600 flex-shrink-0" />
              )}
            </div>
          </div>

          <div className="relative flex justify-center text-xs text-muted-foreground">
            <div className="w-full border-t border-border absolute top-1/2 -translate-y-1/2" />
            <span className="relative bg-background px-2 text-[11px] font-medium uppercase">
              Or enter Gmail address
            </span>
          </div>

          {/* Manual Input */}
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="google-modal-email" className="text-xs">
                Gmail Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="google-modal-email"
                  type="email"
                  placeholder="your.name@gmail.com"
                  className={`pl-10 text-sm ${
                    errorMsg
                      ? "border-red-500 focus-visible:ring-red-500"
                      : email && !errorMsg
                      ? "border-green-500 focus-visible:ring-green-500"
                      : ""
                  }`}
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                />
                {email && !errorMsg && (
                  <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
                )}
              </div>
            </div>

            {/* Validation Error / Suggestion */}
            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p>{errorMsg}</p>
                  {suggestion && (
                    <button
                      type="button"
                      onClick={() => handleEmailChange(suggestion)}
                      className="mt-1 font-bold text-red-800 underline hover:text-red-900 block"
                    >
                      Use {suggestion}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-2">
          <Button variant="outline" className="flex-1 h-11" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant="gradient"
            className="flex-1 h-11 gap-2 btn-glow"
            onClick={handleProceed}
            disabled={loading || !!errorMsg || !email}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Authenticating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Continue as {name || "User"}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

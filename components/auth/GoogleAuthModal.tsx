"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Mail, Loader2, CheckCircle2, AlertCircle, UserCheck } from "lucide-react";
import { validateGmail } from "@/lib/email-validator";
import { useUserStore } from "@/lib/user-store";

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" xmlns="http://www.w3.org/2000/svg">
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
  const defaultName = currentUser?.name && currentUser.name !== "User" ? currentUser.name : "Alex Johnson";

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
    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);

    const finalName = name || email.split("@")[0].replace(/[._-]/g, " ");
    onSuccess(email, finalName);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent className="sm:max-w-[420px] p-6 rounded-xl border border-border shadow-elevated">
        <DialogHeader className="text-center space-y-2">
          <div className="mx-auto w-10 h-10 rounded-full bg-secondary flex items-center justify-center border border-border">
            <GoogleLogo />
          </div>
          <DialogTitle className="text-xl font-bold font-heading">
            Sign in with Google
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Choose an account or enter your Gmail address to continue to ScriptIQ.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 my-2">
          <div className="space-y-2">
            <p className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">
              Select Account
            </p>
            <div
              onClick={() => handleSelectQuickAccount(defaultEmail, defaultName)}
              className={`p-3 rounded-lg border flex items-center gap-3 cursor-pointer transition-colors ${
                email === defaultEmail
                  ? "border-primary bg-primary/5"
                  : "border-border hover:bg-secondary/60"
              }`}
            >
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-primary text-primary-foreground font-mono font-semibold text-xs">
                  {defaultName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{defaultName}</p>
                <p className="text-xs text-muted-foreground truncate">{defaultEmail}</p>
              </div>
              {email === defaultEmail && (
                <UserCheck className="h-4 w-4 text-primary shrink-0" />
              )}
            </div>
          </div>

          <div className="relative flex justify-center text-xs text-muted-foreground">
            <div className="w-full border-t border-border absolute top-1/2 -translate-y-1/2" />
            <span className="relative bg-background px-2.5 text-[11px] font-mono uppercase">
              Or enter Gmail
            </span>
          </div>

          <div className="space-y-2">
            <Label htmlFor="google-modal-email" className="text-xs">
              Gmail Address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="google-modal-email"
                type="email"
                placeholder="your.name@gmail.com"
                className={`pl-10 text-sm ${errorMsg ? "border-destructive" : email && !errorMsg ? "border-emerald-500/60" : ""}`}
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
              />
              {email && !errorMsg && (
                <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-600" />
              )}
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-destructive/10 border border-destructive/20 text-xs text-destructive flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p>{errorMsg}</p>
                  {suggestion && (
                    <button
                      type="button"
                      onClick={() => handleEmailChange(suggestion)}
                      className="mt-1 font-semibold underline block"
                    >
                      Use {suggestion}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <Button variant="outline" className="flex-1 h-10" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            className="flex-1 h-10"
            onClick={handleProceed}
            disabled={loading || !!errorMsg || !email}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>Continue</>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AuthForm() {
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  function switchMode(next: typeof mode) {
    setMode(next);
    setError("");
    setMessage("");
    setPassword("");
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "forgot") {
        const result = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (result.error) throw result.error;
        setMessage("If an account exists for this email, you’ll receive a password reset link.");
      } else if (mode === "signup") {
        const result = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (result.error) throw result.error;
        setMessage("Check your email to confirm your account before signing in.");
        setPassword("");
      } else {
        const result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (result.error) throw result.error;
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to continue. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) throw result.error;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sign-in could not be completed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-5">
      {mode !== "forgot" && (
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Account access">
          <Button
            variant={mode === "signin" ? "tabActive" : "tab"}
            aria-pressed={mode === "signin"}
            disabled={busy}
            onClick={() => switchMode("signin")}
          >
            Sign in
          </Button>
          <Button
            variant={mode === "signup" ? "tabActive" : "tab"}
            aria-pressed={mode === "signup"}
            disabled={busy}
            onClick={() => switchMode("signup")}
          >
            Sign up
          </Button>
        </div>
      )}
      {mode === "forgot" && (
        <h2 className="font-display text-lg font-semibold">Reset your password</h2>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="rounded-xl bg-accent p-4 text-sm text-foreground">
          {message}
        </p>
      )}
      <form onSubmit={submit} className="space-y-4">
        <label className="block space-y-2 text-sm font-medium">
          Email
          <Input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={busy}
            className="h-11 bg-card"
          />
        </label>
        {mode !== "forgot" && (
          <label className="block space-y-2 text-sm font-medium">
            Password
            <div className="relative">
              <Input
                type={visible ? "text" : "password"}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                minLength={mode === "signup" ? 8 : undefined}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
                className="h-11 bg-card pr-12"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0"
                aria-label={visible ? "Hide password" : "Show password"}
                title={visible ? "Hide password" : "Show password"}
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff /> : <Eye />}
              </Button>
            </div>
            {mode === "signup" && (
              <span className="text-xs font-normal text-muted-foreground">
                At least 8 characters
              </span>
            )}
          </label>
        )}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy && <LoaderCircle className="animate-spin motion-reduce:animate-none" />}
          {mode === "signup"
            ? "Create account"
            : mode === "forgot"
              ? "Send reset link"
              : "Sign in with email"}
        </Button>
      </form>
      <Button
        variant="link"
        size="sm"
        className="h-auto px-0"
        disabled={busy}
        onClick={() => switchMode(mode === "forgot" ? "signin" : "forgot")}
      >
        {mode === "forgot" ? "Back to sign in" : "Forgot password?"}
      </Button>
      {mode !== "forgot" && (
        <>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>
          <div className="space-y-2">
            <Button
              type="button"
              variant="outline"
              className="google-sign-in w-full"
              disabled={busy}
              onClick={() => social("google")}
            >
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              Continue with Google
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full [&_svg]:size-[18px]"
              disabled={busy}
              onClick={() => social("lovable")}
            >
              <LovableMark />
              Continue with Lovable
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — Glowmo" },
      { name: "description", content: "Securely reset your Glowmo account password." },
      { property: "og:title", content: "Reset your Glowmo password" },
      { property: "og:description", content: "Choose a new password for your Glowmo account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});
function ResetPassword() {
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    setValid(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery");
  }, []);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const { data } = await supabase.auth.getUser();
      if (!data.user) throw new Error("This reset link has expired. Request a new one.");
      const result = await supabase.auth.updateUser({ password });
      if (result.error) throw result.error;
      setDone(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to reset password.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto min-h-screen w-full max-w-md px-6 py-12">
      <Link to="/" className="wordmark mb-10">
        Glowmo
      </Link>
      <h1 className="mb-6 text-2xl font-semibold">A fresh start</h1>
      {done ? (
        <div className="space-y-5">
          <p role="status">Your password has been updated.</p>
          <Button asChild>
            <Link to="/">Back to Glowmo</Link>
          </Button>
        </div>
      ) : valid ? (
        <form onSubmit={submit} className="space-y-5">
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <label className="block space-y-2 text-sm">
            New password
            <Input
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <label className="block space-y-2 text-sm">
            Confirm new password
            <Input
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </label>
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "Updating…" : "Update password"}
          </Button>
        </form>
      ) : (
        <div className="space-y-5">
          <p className="text-sm text-muted-foreground">
            Open the password reset link from your email to choose a new password.
          </p>
          <Button asChild>
            <Link to="/auth">Back to sign in</Link>
          </Button>
        </div>
      )}
    </main>
  );
}

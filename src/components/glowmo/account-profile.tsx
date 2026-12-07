import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { readOwnProfile, updateOwnProfile } from "@/data/profile";
import { useAuth } from "@/components/glowmo/auth-context";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function AccountProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [name, setName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const profile = useQuery({
    queryKey: ["profile", user?.id],
    enabled: Boolean(user),
    queryFn: () => {
      if (!user) throw new Error("Sign in to access your profile.");
      return readOwnProfile(user.id);
    },
  });
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const data = await updateOwnProfile(user.id, name ?? profile.data?.display_name ?? "");
      queryClient.setQueryData(["profile", user.id], data);
      setSaved(true);
    } catch {
      setError("Your profile could not be saved. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  if (profile.isPending)
    return (
      <p role="status" className="text-sm">
        Loading your profile…
      </p>
    );
  if (profile.isError)
    return (
      <div className="space-y-3">
        <p role="alert" className="text-sm text-destructive">
          Your profile could not be loaded.
        </p>
        <Button variant="outline" onClick={() => profile.refetch()}>
          Try again
        </Button>
      </div>
    );
  return (
    <form className="space-y-4" onSubmit={submit}>
      <label className="block space-y-2 text-sm font-medium">
        Display name
        <Input
          value={name ?? profile.data.display_name}
          maxLength={100}
          onChange={(e) => {
            setName(e.target.value);
            setSaved(false);
          }}
          className="h-11 bg-card"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm text-primary">
          Profile saved.
        </p>
      )}
      <Button type="submit" disabled={busy}>
        {busy ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthForm } from "@/components/glowmo/auth-form";
import { useAuth } from "@/components/glowmo/auth-context";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in or sign up — Glowmo" },
      {
        name: "description",
        content: "Create your Glowmo account or sign in to your beauty marketplace.",
      },
      { property: "og:title", content: "Your Glowmo account" },
      { property: "og:description", content: "Sign in or join Glowmo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});
function AuthPage() {
  const { user, loading } = useAuth();
  return (
    <main className="mx-auto min-h-screen w-full max-w-md px-6 py-12">
      <Link to="/" className="wordmark mb-10">
        Glowmo
      </Link>
      <h1 className="mb-2 text-2xl font-semibold">Your glow belongs here</h1>
      <p className="mb-8 text-sm text-muted-foreground">A little beauty. A lot of you.</p>
      {loading ? (
        <p role="status">Loading your account…</p>
      ) : user ? (
        <div className="space-y-5">
          <p className="break-all text-sm">Signed in as {user.email}</p>
          <Button asChild>
            <Link to="/">Back to Glowmo</Link>
          </Button>
        </div>
      ) : (
        <AuthForm />
      )}
    </main>
  );
}

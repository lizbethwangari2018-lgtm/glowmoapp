import { z } from "zod";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  Globe,
  Instagram,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useAuth } from "@/components/glowmo/auth-context";
import { ThemeToggle, useTheme } from "@/components/glowmo/theme";
import { Button } from "@/components/ui/button";
import {
  applicationStatuses,
  readApplicationsForReview,
  readApplicationCounts,
  readOwnAdminRole,
  reviewApplication,
  type ApplicationStatus,
} from "@/data/admin";
import { usd } from "@/data/catalog";
import { approvedProfessionalsQueryOptions } from "@/data/professionals";
import { applicationSchema } from "@/data/applications";

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: z.object({ status: z.string().optional(), page: z.number().optional() }),
  head: () => ({
    meta: [
      { title: "Seller application review — Glowmo Admin" },
      {
        name: "description",
        content: "Review Glowmo seller applications and approve salons, freelancers, and brands.",
      },
      { property: "og:title", content: "Glowmo seller application review" },
      {
        property: "og:description",
        content: "Admin-only review of businesses applying to join Glowmo.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { user, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const adminRole = useQuery({
    queryKey: ["admin-role", user?.id],
    enabled: Boolean(user),
    queryFn: () => {
      if (!user) throw new Error("Sign in to check administrator access.");
      return readOwnAdminRole(user.id);
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="site-header">
        <div className="page-width header-inner admin-header">
          <Link to="/" className="wordmark" aria-label="Glowmo home">
            Glowmo
            <Sparkles className="size-6" strokeWidth={1.7} />
          </Link>
          <span className="admin-label">
            <ShieldCheck /> Admin
          </span>
          <nav className="ml-auto flex items-center gap-2" aria-label="Admin navigation">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <Button asChild variant="outline" size="sm">
              <Link to="/">
                <ArrowLeft /> Marketplace
              </Link>
            </Button>
          </nav>
        </div>
      </header>
      {loading || adminRole.isPending ? (
        <main className="page-width admin-main">
          <p role="status" className="empty-state">
            Checking administrator access…
          </p>
        </main>
      ) : adminRole.isError ? (
        <main className="page-width admin-main">
          <div className="empty-state space-y-4">
            <p role="alert">Administrator access could not be checked.</p>
            <Button variant="outline" onClick={() => adminRole.refetch()}>
              Try again
            </Button>
          </div>
        </main>
      ) : !adminRole.data ? (
        <main className="page-width admin-main">
          <div className="access-denied">
            <ShieldCheck />
            <h1>Admin access only</h1>
            <p>Your account does not have permission to review seller applications.</p>
            <Button asChild>
              <Link to="/">Back to Glowmo</Link>
            </Button>
          </div>
        </main>
      ) : (
        <ReviewDashboard />
      )}
    </div>
  );
}

function ReviewDashboard() {
  const queryClient = useQueryClient();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const filter =
    search.status === "all" || search.status === "approved" || search.status === "rejected"
      ? search.status
      : "pending";
  const page = Math.max(1, Math.floor(search.page ?? 1));
  const applications = useQuery({
    queryKey: ["admin-applications", filter, page],
    queryFn: () => readApplicationsForReview(filter, page),
  });
  const totals = useQuery({
    queryKey: ["admin-application-counts"],
    queryFn: readApplicationCounts,
  });
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function review(id: string, status: "approved" | "rejected") {
    setBusyId(id);
    setError("");
    try {
      await reviewApplication(id, status);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-applications"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-application-counts"] }),
        queryClient.invalidateQueries({ queryKey: ["business-application"] }),
        queryClient.invalidateQueries({ queryKey: approvedProfessionalsQueryOptions.queryKey }),
      ]);
    } catch {
      setError("The review could not be saved. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  const visible = applications.data?.rows ?? [];
  const counts = totals.data ?? {};
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  return (
    <main className="page-width admin-main">
      <section className="admin-intro" aria-labelledby="review-heading">
        <div>
          <p className="admin-eyebrow">
            <Sparkles /> Seller applications
          </p>
          <h1 id="review-heading">Review, then help them glow.</h1>
          <p>
            Approve trusted beauty businesses or reject applications that are not ready. Approved
            salons and freelancers join the public pro directory.
          </p>
        </div>
        <div className="review-total">
          <strong>{counts["pending"] ?? 0}</strong>
          <span>Pending review</span>
        </div>
      </section>

      <div className="review-tabs" role="group" aria-label="Filter applications by status">
        {(["all", ...applicationStatuses] as const).map((status) => (
          <Button
            key={status}
            size="sm"
            variant={filter === status ? "tabActive" : "tab"}
            aria-pressed={filter === status}
            onClick={() => navigate({ search: { status, page: 1 } })}
          >
            {status === "all" ? "All" : status.charAt(0).toUpperCase() + status.slice(1)}
            <span>{status === "all" ? total : (counts[status] ?? 0)}</span>
          </Button>
        ))}
      </div>

      {totals.isError && (
        <p role="alert" className="review-error">
          Application counts could not be loaded.
        </p>
      )}
      {error && (
        <p role="alert" className="review-error">
          {error}
        </p>
      )}
      {applications.isPending ? (
        <p role="status" className="empty-state">
          Loading applications…
        </p>
      ) : applications.isError ? (
        <div className="empty-state space-y-4">
          <p role="alert">Applications could not be loaded.</p>
          <Button variant="outline" onClick={() => applications.refetch()}>
            Try again
          </Button>
        </div>
      ) : visible.length === 0 ? (
        <p className="empty-state">No {filter === "all" ? "" : `${filter} `}applications yet.</p>
      ) : (
        <div className="review-list">
          {visible.map((application) => {
            const services = applicationSchema.shape.services.safeParse(application.services);
            const busy = busyId === application.id;
            return (
              <article className="review-card" key={application.id}>
                <div className="review-card-heading">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2>{application.business_name}</h2>
                      <span className={`review-status status-${application.status}`}>
                        {application.status}
                      </span>
                    </div>
                    <p className="review-meta">
                      <span className="capitalize">{application.business_type}</span>
                      <span>
                        <MapPin /> {application.city}, {application.zip}
                      </span>
                    </p>
                  </div>
                  <time dateTime={application.created_at}>
                    Applied{" "}
                    {new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
                      new Date(application.created_at),
                    )}
                  </time>
                </div>
                <p className="review-bio">{application.bio}</p>
                <div className="review-services">
                  {services.success ? (
                    services.data.map((service) => (
                      <span key={service.name}>
                        {service.name} <strong>from {usd(service.starting_price)}</strong>
                      </span>
                    ))
                  ) : (
                    <span>Service details could not be displayed.</span>
                  )}
                </div>
                <div className="review-contact">
                  <a href={`mailto:${application.email}`}>
                    <Mail /> {application.email}
                  </a>
                  {application.phone && (
                    <a href={`tel:${application.phone}`}>
                      <Phone /> {application.phone}
                    </a>
                  )}
                  {application.instagram && (
                    <span>
                      <Instagram /> {application.instagram}
                    </span>
                  )}
                  {application.website && (
                    <span>
                      <Globe /> Website provided
                    </span>
                  )}
                </div>
                <div className="review-actions">
                  <Button
                    variant="outline"
                    disabled={busy || application.status === "rejected"}
                    onClick={() => review(application.id, "rejected")}
                    aria-label={`Reject ${application.business_name}`}
                  >
                    <X /> Reject
                  </Button>
                  <Button
                    disabled={busy || application.status === "approved"}
                    onClick={() => review(application.id, "approved")}
                    aria-label={`Approve ${application.business_name}`}
                  >
                    {busy ? (
                      <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                    ) : (
                      <Check />
                    )}
                    Approve
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {!applications.isPending && !applications.isError && (
        <div className="review-actions">
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => navigate({ search: { status: filter, page: page - 1 } })}
          >
            Previous page
          </Button>
          <span className="self-center text-sm text-muted-foreground">Page {page}</span>
          <Button
            variant="outline"
            disabled={page * 20 >= (applications.data?.count ?? 0)}
            onClick={() => navigate({ search: { status: filter, page: page + 1 } })}
          >
            Next page
          </Button>
        </div>
      )}
    </main>
  );
}

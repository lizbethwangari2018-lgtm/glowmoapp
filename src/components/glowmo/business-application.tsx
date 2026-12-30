import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, LoaderCircle } from "lucide-react";
import { useAuth } from "@/components/glowmo/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  applicationSchema,
  businessTypes,
  readOwnApplication,
  saveOwnApplication,
  type BusinessType,
} from "@/data/applications";

export function BusinessApplication({
  initialType,
  onSignIn,
}: {
  initialType: BusinessType;
  onSignIn: () => void;
}) {
  const { user, loading } = useAuth();
  const application = useQuery({
    queryKey: ["business-application", user?.id],
    enabled: Boolean(user),
    queryFn: () => {
      if (!user) throw new Error("Sign in to access your application.");
      return readOwnApplication(user.id);
    },
  });
  if (loading) return <p role="status">Loading your account…</p>;
  if (!user)
    return (
      <div className="space-y-4 py-4">
        <p className="text-sm text-muted-foreground">Sign in to submit your business for review.</p>
        <Button onClick={onSignIn}>Sign in to apply</Button>
      </div>
    );
  if (application.isPending) return <p role="status">Loading your application…</p>;
  if (application.isError)
    return (
      <div className="space-y-3">
        <p role="alert" className="text-sm text-destructive">
          Your application could not be loaded.
        </p>
        <Button variant="outline" onClick={() => application.refetch()}>
          Try again
        </Button>
      </div>
    );
  return (
    <ApplicationEditor
      key={user.id}
      userId={user.id}
      initialType={initialType}
      existing={application.data}
      email={user.email ?? ""}
    />
  );
}

type ExistingApplication = Awaited<ReturnType<typeof readOwnApplication>>;
function ApplicationEditor({
  userId,
  initialType,
  existing,
  email,
}: {
  userId: string;
  initialType: BusinessType;
  existing: ExistingApplication;
  email: string;
}) {
  const queryClient = useQueryClient();
  const parsed = existing ? applicationSchema.safeParse(existing) : null;
  const [values, setValues] = useState(() =>
    parsed?.success
      ? parsed.data
      : {
          business_name: "",
          business_type: initialType,
          city: "",
          zip: "",
          bio: "",
          email,
          phone: "",
          website: "",
          instagram: "",
          services: [{ name: "", starting_price: undefined }],
        },
  );
  const [services, setServices] = useState(() =>
    values.services.map((service) => ({
      name: service.name,
      price: service.starting_price === undefined ? "" : String(service.starting_price),
    })),
  );
  const [id, setId] = useState(existing?.id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const status = existing?.status ?? (id ? "pending" : null);
  const change = (field: Exclude<keyof typeof values, "services">, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    setSaved(false);
  };
  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSaved(false);
    const result = applicationSchema.safeParse({
      ...values,
      services: services.map((service) => ({
        name: service.name,
        starting_price: service.price.trim() ? Number(service.price) : NaN,
      })),
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check your application details.");
      return;
    }
    setBusy(true);
    try {
      const data = await saveOwnApplication(userId, result.data, id);
      setId(data.id);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["business-application", userId] }),
        queryClient.invalidateQueries({ queryKey: ["approved-professionals"] }),
      ]);
      setSaved(true);
    } catch {
      setError("Your application could not be saved. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  const fields = [
    { key: "business_name", label: "Business name", max: 100, required: true },
    { key: "city", label: "City", max: 100, required: true },
    { key: "zip", label: "ZIP code", max: 10, required: true },
    { key: "email", label: "Contact email", max: 255, required: true, type: "email" },
    { key: "phone", label: "Phone (optional)", max: 30, type: "tel" },
    { key: "website", label: "Website (optional)", max: 500, type: "url" },
    { key: "instagram", label: "Instagram username (optional)", max: 31 },
  ] as const;
  return (
    <form onSubmit={submit} className="space-y-5 py-2">
      {status && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-medium">Your application</span>
          <span
            className="rounded-md bg-accent px-3 py-1 capitalize text-accent-foreground"
            role="status"
          >
            {status === "pending" ? "Pending review" : status}
          </span>
        </div>
      )}
      <fieldset disabled={busy} className="min-w-0 space-y-5">
        <legend className="mb-2 text-sm font-medium">Business type</legend>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Business type">
          {businessTypes.map((type) => (
            <Button
              key={type}
              type="button"
              variant={values.business_type === type ? "tabActive" : "tab"}
              size="sm"
              aria-pressed={values.business_type === type}
              onClick={() => change("business_type", type)}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <label
              key={field.key}
              className={`block min-w-0 space-y-2 text-sm font-medium ${field.key === "business_name" ? "sm:col-span-2" : ""}`}
            >
              {field.label}
              <Input
                value={values[field.key]}
                onChange={(event) => change(field.key, event.target.value)}
                maxLength={field.max}
                required={"required" in field && field.required}
                type={"type" in field ? field.type : "text"}
                className="h-11 bg-card"
              />
            </label>
          ))}
        </div>
        <div className="space-y-3">
          <h3 className="text-sm font-medium">Services & starting prices (USD)</h3>
          {services.map((service, index) => (
            <div key={index} className="flex items-end gap-2">
              <label className="min-w-0 flex-1 space-y-2 text-sm">
                Service {index + 1}
                <Input
                  required
                  maxLength={100}
                  value={service.name}
                  className="h-11 bg-card"
                  onChange={(event) => {
                    setServices((previous) =>
                      previous.map((item, position) =>
                        position === index ? { ...item, name: event.target.value } : item,
                      ),
                    );
                    setSaved(false);
                  }}
                />
              </label>
              <label className="w-28 shrink-0 space-y-2 text-sm">
                Starting price
                <Input
                  type="number"
                  required
                  min="0.01"
                  max="100000"
                  step="0.01"
                  value={service.price}
                  className="h-11 bg-card"
                  onChange={(event) => {
                    setServices((previous) =>
                      previous.map((item, position) =>
                        position === index ? { ...item, price: event.target.value } : item,
                      ),
                    );
                    setSaved(false);
                  }}
                />
              </label>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={services.length === 1}
                aria-label={`Remove service ${index + 1}`}
                title={`Remove service ${index + 1}`}
                onClick={() => {
                  setServices((previous) => previous.filter((_, position) => position !== index));
                  setSaved(false);
                }}
              >
                <Trash2 />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={services.length >= 20}
            onClick={() => {
              setServices((previous) => [...previous, { name: "", price: "" }]);
              setSaved(false);
            }}
          >
            <Plus />
            Add service
          </Button>
        </div>
        <label className="block space-y-2 text-sm font-medium">
          Business bio
          <Textarea
            required
            maxLength={2000}
            rows={4}
            value={values.bio}
            onChange={(event) => change("bio", event.target.value)}
            className="bg-card"
          />
        </label>
      </fieldset>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm text-primary">
          Application saved. {status === "pending" ? "Pending review." : ""}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={busy}>
        {busy && <LoaderCircle className="animate-spin motion-reduce:animate-none" />}
        {busy ? "Saving…" : id ? "Save changes" : "Submit application"}
      </Button>
    </form>
  );
}

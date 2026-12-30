import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const applicationStatuses = ["pending", "approved", "rejected"] as const;
export type ApplicationStatus = (typeof applicationStatuses)[number];

const reviewFields =
  "id, business_name, business_type, city, zip, services, bio, email, phone, website, instagram, status, created_at, updated_at";

export async function readOwnAdminRole(userId: string) {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) throw error;
  return data?.role === "admin";
}

export async function readApplicationsForReview(
  status: "all" | ApplicationStatus = "pending",
  page = 1,
) {
  const offset = (page - 1) * 20;
  const rows = [];
  let count = 0;
  while (rows.length < 20) {
    let request = supabase.from("business_applications").select(reviewFields, { count: "exact" });
    if (status !== "all") request = request.eq("status", status);
    const result = await request
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(offset + rows.length, offset + 19);
    if (result.error) throw result.error;
    count = result.count ?? 0;
    rows.push(...result.data);
    if (result.data.length === 0 || offset + rows.length >= count) break;
  }
  return { rows, count };
}

export async function readApplicationCounts() {
  const entries = await Promise.all(
    applicationStatuses.map(async (status) => {
      const { count, error } = await supabase
        .from("business_applications")
        .select("id", { count: "exact", head: true })
        .eq("status", status);
      if (error) throw error;
      return [status, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(entries);
}

export async function reviewApplication(id: string, status: Exclude<ApplicationStatus, "pending">) {
  const { data, error } = await supabase
    .from("business_applications")
    .update({ status: z.enum(["approved", "rejected"]).parse(status) })
    .eq("id", id)
    .select("id, status")
    .single();
  if (error) throw error;
  return data;
}

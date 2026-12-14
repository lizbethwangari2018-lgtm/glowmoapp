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

export async function readApplicationsForReview() {
  const { data, error } = await supabase
    .from("business_applications")
    .select(reviewFields)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function reviewApplication(id: string, status: Exclude<ApplicationStatus, "pending">) {
  const { data, error } = await supabase
    .from("business_applications")
    .update({ status })
    .eq("id", id)
    .select("id, status")
    .single();
  if (error) throw error;
  return data;
}

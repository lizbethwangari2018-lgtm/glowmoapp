import { queryOptions } from "@tanstack/react-query";
import { applicationSchema } from "@/data/applications";
import type { Pro } from "@/data/catalog";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type ApplicationRow = Database["public"]["Tables"]["business_applications"]["Row"];
export type ApprovedApplication = Pick<
  ApplicationRow,
  | "id"
  | "business_name"
  | "business_type"
  | "city"
  | "zip"
  | "services"
  | "bio"
  | "email"
  | "phone"
  | "website"
  | "instagram"
>;

export function approvedApplicationToPro(application: ApprovedApplication): Pro {
  if (application.business_type !== "salon" && application.business_type !== "freelancer") {
    throw new Error("Only salons and freelancers can appear in the professional directory.");
  }
  const services = applicationSchema.shape.services.parse(application.services);
  return {
    id: application.id,
    name: application.business_name,
    type: application.business_type === "salon" ? "Salon" : "Freelancer",
    city: application.city,
    zip: application.zip,
    bio: application.bio,
    services: services.map((service) => ({
      name: service.name,
      price: service.starting_price,
    })),
    isDemo: false,
    contact: {
      email: application.email,
      phone: application.phone,
      website: application.website,
      instagram: application.instagram,
    },
  };
}

export async function readApprovedProfessionals() {
  const { data, error } = await supabase
    .from("business_applications")
    .select(
      "id, business_name, business_type, city, zip, services, bio, email, phone, website, instagram",
    )
    .eq("status", "approved")
    .in("business_type", ["salon", "freelancer"])
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data.map(approvedApplicationToPro);
}

export const approvedProfessionalsQueryOptions = queryOptions({
  queryKey: ["approved-professionals"],
  queryFn: readApprovedProfessionals,
  staleTime: 30_000,
});

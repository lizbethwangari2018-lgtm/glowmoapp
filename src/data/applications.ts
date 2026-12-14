import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const businessTypes = ["brand", "salon", "freelancer"] as const;
export type BusinessType = (typeof businessTypes)[number];
export const applicationSchema = z.object({
  business_name: z.string().trim().min(1, "Enter your business name.").max(100),
  business_type: z.enum(businessTypes),
  city: z.string().trim().min(1, "Enter your city.").max(100),
  zip: z
    .string()
    .trim()
    .regex(/^\d{5}(-\d{4})?$/, "Enter a valid US ZIP code."),
  services: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Enter a service name.").max(100),
        starting_price: z
          .number()
          .positive("Enter a starting price above 0.")
          .max(100000)
          .refine(
            (value) => Math.abs(value * 100 - Math.round(value * 100)) < 0.000001,
            "Use at most two decimal places.",
          ),
      }),
    )
    .min(1)
    .max(20),
  bio: z.string().trim().min(1, "Add your business bio.").max(2000),
  email: z.string().trim().email("Enter a valid contact email.").max(255),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (value) => value === "" || /^[\d+().\s-]{7,30}$/.test(value),
      "Enter a valid phone number.",
    ),
  website: z
    .string()
    .trim()
    .max(500)
    .refine((value) => {
      if (!value) return true;
      try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol) && !/\s/.test(value);
      } catch {
        return false;
      }
    }, "Enter a website starting with https:// or http://."),
  instagram: z
    .string()
    .trim()
    .regex(/^(@?[A-Za-z0-9_.]{1,30})?$/, "Enter your Instagram username."),
});
export type ApplicationInput = z.infer<typeof applicationSchema>;

export async function readOwnApplication(userId: string) {
  const { data, error } = await supabase
    .from("business_applications")
    .select(
      "id, business_name, business_type, city, zip, services, bio, email, phone, website, instagram, status",
    )
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}
export async function saveOwnApplication(userId: string, input: unknown, existingId?: string) {
  const values = applicationSchema.parse(input);
  const query = existingId
    ? supabase
        .from("business_applications")
        .update(values)
        .eq("id", existingId)
        .eq("user_id", userId)
    : supabase.from("business_applications").insert({ ...values, user_id: userId });
  const { data, error } = await query.select("id, status").single();
  if (error) throw error;
  return data;
}

import { supabase } from "@/integrations/supabase/client";

export async function readOwnProfile(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data;
}
export async function updateOwnProfile(userId: string, displayName: string) {
  const { data, error } = await supabase
    .from("profiles")
    .update({ display_name: displayName.trim() })
    .eq("id", userId)
    .select("id, display_name")
    .single();
  if (error) throw error;
  return data;
}

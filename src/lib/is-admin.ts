import "server-only";
import { createClient } from "@/lib/supabase/server";

// True only when the logged-in user's verified email equals ADMIN_EMAIL.
export async function isAdmin(): Promise<boolean> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail) return false;

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.email?.toLowerCase() === adminEmail;
}
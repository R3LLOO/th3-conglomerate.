// A Supabase client that uses the secret key. It skips every security rule, so only server code may use it

import "server-only";
import { createClient } from "@supabase/supabase-js";

// Uses the SECRET key: it skips every RLS rule.
// "server-only" above makes the build fail if browser code imports this file.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
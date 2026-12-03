import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!, // The ! tells TypeScript "trust me, this value exists"
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}
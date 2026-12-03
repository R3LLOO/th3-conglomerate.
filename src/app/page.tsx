import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  return (
    <main className="space-y-4 p-8">
      <p>Logged in as {data?.claims?.email ?? "unknown"}</p>
      <Link href="/admin/requests" className="underline">Access requests</Link>
      <form action="/auth/signout" method="post">
        <button className="underline">Sign out</button>
      </form>
    </main>
  );
}
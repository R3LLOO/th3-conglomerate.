import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { parseAvatarConfig } from "@/lib/avatar";
import { ProfileForm } from "./ProfileForm";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  const { data: me } = await supabase
    .from("profiles")
    .select("display_name, vibe_status, avatar_config")
    .eq("id", userId)
    .maybeSingle();
  if (!me) redirect("/onboarding");

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <Link href="/" className="text-sm text-neutral-400 hover:text-neutral-100">
        ← Back to the hub
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">Your profile</h1>
      <ProfileForm
        initialName={me.display_name}
        initialVibe={me.vibe_status}
        initialAvatar={parseAvatarConfig(me.avatar_config)}
      />
    </main>
  );
}
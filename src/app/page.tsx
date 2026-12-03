import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { parseAvatarConfig } from "@/lib/avatar";
import type { Member } from "@/lib/types";
import { HubHeader } from "@/components/HubHeader";
import { GymPanel } from "@/components/GymPanel";
import { EventsPanel } from "@/components/EventsPanel";
import { PhotosPanel } from "@/components/PhotoPanel";

type ProfileRow = {
  id: string;
  display_name: string;
  vibe_status: string;
  avatar_config: unknown;
};

export default async function HubPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  const { data: rows, error } = await supabase
    .from("profiles")
    .select("id, display_name, vibe_status, avatar_config")
    .order("display_name");
  if (error) console.error("Loading profiles failed", error);

  const members: Member[] = ((rows ?? []) as ProfileRow[]).map((r) => ({
    id: r.id,
    displayName: r.display_name,
    vibeStatus: r.vibe_status,
    avatar: parseAvatarConfig(r.avatar_config),
  }));

  // No profile yet: go design one.
  const me = members.find((m) => m.id === userId);
  if (!me) redirect("/onboarding");

  // Has a profile but was removed from the invite list: sign out.
  const { data: isMember } = await supabase.rpc("is_hub_member");
  if (!isMember) redirect("/auth/signout?reason=invite");

  return (
    <main className="mx-auto max-w-5xl space-y-10 p-6">
      <HubHeader me={me} />
      <GymPanel members={members} />
      <EventsPanel members={members} currentUserId={userId} />
      <PhotosPanel members={members} currentUserId={userId} />
    </main>
  );
}
// This Server Component loads the last 24 hours of check-ins and draws one lifting card per check-in

import { createClient } from "@/lib/supabase/server";
import { formatHubDate } from "@/lib/constants";
import type { Member } from "@/lib/types";
import { GymCheckInForm } from "@/components/GymCheckInForm";
import { LiftingAvatarCard } from "@/components/LiftingAvatarCard";

type GymLogRow = {
  id: string;
  user_id: string;
  focus_area: string;
  notes: string;
  created_at: string;
};

export async function GymPanel({ members }: { members: Member[] }) {
  const supabase = await createClient();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from("gym_logs")
    .select("id, user_id, focus_area, notes, created_at")
    .gte("created_at", since)
    .order("created_at", { ascending: false });
  if (error) console.error("Loading gym logs failed", error);

  const logs = (data ?? []) as GymLogRow[];
  const memberById = new Map(members.map((m) => [m.id, m]));

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Gym check-ins</h2>
        <p className="text-sm text-neutral-400">Who trained in the last 24 hours.</p>
      </div>

      <GymCheckInForm />

      {logs.length === 0 ? (
        <p className="text-sm text-neutral-500">Nobody has checked in yet. Be first.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {logs.map((log) => {
            const member = memberById.get(log.user_id);
            if (!member) return null;
            return (
              <LiftingAvatarCard
                key={log.id}
                displayName={member.displayName}
                vibeStatus={member.vibeStatus}
                focusArea={log.focus_area}
                notes={log.notes}
                timeLabel={formatHubDate(log.created_at)}
                avatarConfig={member.avatar}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
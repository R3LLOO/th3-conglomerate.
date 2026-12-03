import { createClient } from "@/lib/supabase/server";
import { formatHubDate } from "@/lib/constants";
import type { Member, RsvpStatus } from "@/lib/types";
import { EventsSection, type HubEvent } from "@/components/EventsSection";

type EventRow = {
  id: string;
  created_by: string;
  title: string;
  event_date: string;
  location: string;
  notes: string;
  image_path: string | null;
  event_rsvps: { user_id: string; status: RsvpStatus }[];
};

export async function EventsPanel({
  members,
  currentUserId,
}: {
  members: Member[];
  currentUserId: string;
}) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("events")
    .select("id, created_by, title, event_date, location, notes, image_path, event_rsvps(user_id, status)")
    .eq("pinned", true)
    .gte("event_date", new Date().toISOString())
    .order("event_date", { ascending: true })
    .limit(20);
  if (error) console.error("Loading events failed", error);

  const rows = (data ?? []) as EventRow[];

  // One request for all image links instead of one per event.
  const imagePaths = rows
    .map((r) => r.image_path)
    .filter((p): p is string => Boolean(p));
  const urlByPath = new Map<string, string>();
  if (imagePaths.length > 0) {
    const { data: signed } = await supabase.storage
      .from("hub-media")
      .createSignedUrls(imagePaths, 3600);
    signed?.forEach((s) => {
      if (s.path && s.signedUrl) urlByPath.set(s.path, s.signedUrl);
    });
  }

  const memberById = new Map(members.map((m) => [m.id, m]));

  const events: HubEvent[] = rows.map((r) => ({
    id: r.id,
    title: r.title,
    dateLabel: formatHubDate(r.event_date),
    location: r.location,
    notes: r.notes,
    imageUrl: r.image_path ? urlByPath.get(r.image_path) ?? null : null,
    hostName: memberById.get(r.created_by)?.displayName ?? "A friend",
    rsvps: r.event_rsvps.map((x) => ({ userId: x.user_id, status: x.status })),
  }));

  return <EventsSection events={events} members={members} currentUserId={currentUserId} />;
}
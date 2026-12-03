import { createClient } from "@/lib/supabase/server";
import { formatHubDate } from "@/lib/constants";
import type { Member } from "@/lib/types";
import { PhotoDumpSection, type HubPhoto } from "@/components/PhotoDumpSection";

type PhotoRow = {
  id: string;
  user_id: string;
  storage_path: string;
  caption: string;
  created_at: string;
};

export async function PhotosPanel({
  members,
  currentUserId,
}: {
  members: Member[];
  currentUserId: string;
}) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("photos")
    .select("id, user_id, storage_path, caption, created_at")
    .order("created_at", { ascending: false })
    .limit(40);
  if (error) console.error("Loading photos failed", error);

  const rows = (data ?? []) as PhotoRow[];

  const urlByPath = new Map<string, string>();
  if (rows.length > 0) {
    const { data: signed } = await supabase.storage
      .from("hub-media")
      .createSignedUrls(rows.map((r) => r.storage_path), 3600);
    signed?.forEach((s) => {
      if (s.path && s.signedUrl) urlByPath.set(s.path, s.signedUrl);
    });
  }

  const memberById = new Map(members.map((m) => [m.id, m]));

  const photos: HubPhoto[] = rows
    .filter((r) => urlByPath.has(r.storage_path)) // skip any file that went missing
    .map((r) => ({
      id: r.id,
      url: urlByPath.get(r.storage_path)!,
      caption: r.caption,
      authorName: memberById.get(r.user_id)?.displayName ?? "A friend",
      dateLabel: formatHubDate(r.created_at),
    }));

  return <PhotoDumpSection photos={photos} currentUserId={currentUserId} />;
}
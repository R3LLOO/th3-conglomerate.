import imageCompression from "browser-image-compression";
import { createClient } from "@/lib/supabase/client";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function uploadImage(
  file: File,
  folder: string // for example "<userId>/events"
): Promise<{ path: string } | { error: string }> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { error: "Only JPG, PNG or WebP images." };
  }

  // Shrink to max 1 MB and 1600 px, and convert to WebP.
  const compressed = await imageCompression(file, {
    maxSizeMB: 1,
    maxWidthOrHeight: 1600,
    fileType: "image/webp",
    useWebWorker: false, // keeps it working with the strict security headers in Phase 13
  });

  const path = `${folder}/${crypto.randomUUID()}.webp`;
  const supabase = createClient();
  const { error } = await supabase.storage
    .from("hub-media")
    .upload(path, compressed, { contentType: "image/webp", upsert: false });

  if (error) return { error: "Upload failed. Try a smaller image." };
  return { path };
}
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { FOCUS_AREAS, RSVP_STATUSES } from "@/lib/constants";

type ActionResult = { error?: string };

async function getAuthed() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub ?? null;
  return { supabase, userId };
}

function fail(message: string, detail?: unknown): ActionResult {
  if (detail) console.error(message, detail); // shows in your terminal, not to users
  return { error: message };
}

const SIGNED_OUT = "You're signed out. Log in again.";

// ---------- Gym check-ins ----------

const gymLogSchema = z.object({
  focusArea: z.enum(FOCUS_AREAS),
  notes: z.string().trim().max(280, "Notes can be 280 characters max."),
});

export async function createGymLog(input: {
  focusArea: string;
  notes: string;
}): Promise<ActionResult> {
  const parsed = gymLogSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  const { supabase, userId } = await getAuthed();
  if (!userId) return fail(SIGNED_OUT);

  const { error } = await supabase.from("gym_logs").insert({
    user_id: userId,
    focus_area: parsed.data.focusArea,
    notes: parsed.data.notes,
  });
  if (error) return fail("Couldn't save your check-in.", error);

  revalidatePath("/");
  return {};
}

// ---------- Events ----------

const eventSchema = z.object({
  title: z.string().trim().min(1, "Give the event a title.").max(80, "Title is too long."),
  eventDate: z.iso
    .datetime({ error: "Pick a valid date and time." })
    .refine((v) => new Date(v).getTime() > Date.now() - 60_000, "Pick a time in the future."),
  location: z.string().trim().max(120, "Location is too long."),
  notes: z.string().trim().max(500, "Notes are too long."),
  imagePath: z.string().max(200).nullable(),
});

export async function createEvent(input: {
  title: string;
  eventDate: string;
  location: string;
  notes: string;
  imagePath: string | null;
}): Promise<ActionResult> {
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  const { supabase, userId } = await getAuthed();
  if (!userId) return fail(SIGNED_OUT);

  const { imagePath } = parsed.data;
  if (imagePath && !isOwnPath(imagePath, userId, "events")) {
    return fail("Invalid image.");
  }

  const { error } = await supabase.from("events").insert({
    created_by: userId,
    title: parsed.data.title,
    event_date: parsed.data.eventDate,
    location: parsed.data.location,
    notes: parsed.data.notes,
    image_path: imagePath,
  });
  if (error) return fail("Couldn't create the event.", error);

  revalidatePath("/");
  return {};
}

const rsvpSchema = z.object({
  eventId: z.uuid(),
  status: z.enum(RSVP_STATUSES),
});

export async function setEventRsvp(input: {
  eventId: string;
  status: string;
}): Promise<ActionResult> {
  const parsed = rsvpSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid RSVP.");

  const { supabase, userId } = await getAuthed();
  if (!userId) return fail(SIGNED_OUT);

  // upsert = insert, or update if this person already answered this event.
  const { error } = await supabase.from("event_rsvps").upsert(
    {
      event_id: parsed.data.eventId,
      user_id: userId,
      status: parsed.data.status,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "event_id,user_id" }
  );
  if (error) return fail("Couldn't save your RSVP.", error);

  revalidatePath("/");
  return {};
}

// ---------- Photos ----------

const photoSchema = z.object({
  storagePath: z.string().min(1).max(200),
  caption: z.string().trim().max(200, "Caption can be 200 characters max."),
});

export async function createPhotoRecord(input: {
  storagePath: string;
  caption: string;
}): Promise<ActionResult> {
  const parsed = photoSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  const { supabase, userId } = await getAuthed();
  if (!userId) return fail(SIGNED_OUT);

  if (!isOwnPath(parsed.data.storagePath, userId, "dump")) {
    return fail("Invalid photo.");
  }

  const { error } = await supabase.from("photos").insert({
    user_id: userId,
    storage_path: parsed.data.storagePath,
    caption: parsed.data.caption,
  });
  if (error) return fail("Couldn't save the photo.", error);

  revalidatePath("/");
  return {};
}

// A file path is only accepted if it sits in the user's own folder,
// in the expected sub-folder, as a .webp file, with no ".." tricks.
function isOwnPath(path: string, userId: string, folder: "events" | "dump") {
  return (
    path.startsWith(`${userId}/${folder}/`) &&
    path.endsWith(".webp") &&
    !path.includes("..")
  );
}
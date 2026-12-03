// Server Actions are functions that run on the server but can be called from a button in the browser. "use server" at the top marks every export in the file as one

"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { avatarConfigSchema, type AvatarConfig } from "@/lib/avatar";
import { VIBES } from "@/lib/constants";

const displayNameSchema = z
  .string()
  .trim()
  .min(1, "Enter a name.")
  .max(30, "Keep your name under 30 characters.");

const createProfileSchema = z.object({
  displayName: displayNameSchema,
  avatarConfig: avatarConfigSchema,
});

const updateProfileSchema = createProfileSchema.extend({
  vibeStatus: z.enum(VIBES),
});

function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Check your inputs.";
}

export async function createProfile(input: {
  displayName: string;
  avatarConfig: AvatarConfig;
}) {
  const parsed = createProfileSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  const email = data?.claims?.email;
  if (!userId || !email) return { error: "You're signed out. Log in again." };

  const { error } = await supabase.from("profiles").insert({
    id: userId,
    email: email.toLowerCase(),
    display_name: parsed.data.displayName,
    avatar_config: parsed.data.avatarConfig,
  });

  if (error) {
    console.error("createProfile failed", error);
    return { error: "Couldn't create your profile. Is your email on the invite list?" };
  }

  redirect("/");
}

export async function updateProfile(input: {
  displayName: string;
  vibeStatus: string;
  avatarConfig: AvatarConfig;
}) {
  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { error: "You're signed out. Log in again." };

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: parsed.data.displayName,
      vibe_status: parsed.data.vibeStatus,
      avatar_config: parsed.data.avatarConfig,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) {
    console.error("updateProfile failed", error);
    return { error: "Couldn't save your profile. Try again." };
  }

  revalidatePath("/");
  redirect("/");
}

// The action never trusts the browser for the user id or email. It reads both from the verified login token. redirect() sends the user to the hub after a successful save
"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyAdminOfRequest } from "@/lib/email";
import { sendSetPasswordEmail } from "@/lib/account-email";

const emailSchema = z.email().max(254);
const passwordSchema = z
  .string()
  .min(10, "Use at least 10 characters.")
  .max(72, "Use 72 characters or fewer.");

const MAX_REQUEST_EMAILS_PER_HOUR = 10;
const DOUBLE_CLICK_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

type Result = { error?: string };

function parseEmail(raw: string) {
  return emailSchema.safeParse(raw.trim().toLowerCase());
}

async function isInvited(email: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("invited_emails")
    .select("email")
    .eq("email", email)
    .maybeSingle();
  return Boolean(data);
}

// /request-access: strangers ask to join. Members get no email from here.
// Same answer either way, so nobody can test which emails are members.
export async function requestAccess(rawEmail: string): Promise<Result> {
  const parsed = parseEmail(rawEmail);
  if (!parsed.success) return { error: "Enter a valid email address." };

  if (!(await isInvited(parsed.data))) {
    await recordAccessRequest(parsed.data);
  }
  return {};
}

// /forgot-password: only members get an email. Same answer either way.
export async function requestPasswordReset(rawEmail: string): Promise<Result> {
  const parsed = parseEmail(rawEmail);
  if (!parsed.success) return { error: "Enter a valid email address." };

  if (await isInvited(parsed.data)) {
    await sendSetPasswordEmail(parsed.data);
  }
  return {};
}

// /set-password: the logged-in member chooses a password.
export async function setPassword(password: string, confirm: string): Promise<Result> {
  const parsed = passwordSchema.safeParse(password);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (password !== confirm) return { error: "The two passwords don't match." };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) {
    return { error: "Your link has expired. Use \"Forgot password?\" to get a new one." };
  }

  const { error } = await supabase.auth.updateUser({
    password,
    data: { password_set: true }, // tells the proxy this member has a password
  });
  if (error) {
    if (error.code === "weak_password") {
      return { error: "That password is too easy to guess. Try a longer one." };
    }
    if (error.code === "same_password") {
      return { error: "Choose a different password from your current one." };
    }
    console.error("Setting password failed", error);
    return { error: "Couldn't save your password. Try again." };
  }

  // Get a fresh login token that includes password_set, then continue.
  await supabase.auth.refreshSession();
  redirect("/auth/continue");
}

async function recordAccessRequest(email: string) {
  const admin = createAdminClient();
  const now = Date.now();

  const { data: existing } = await admin
    .from("access_requests")
    .select("status, created_at")
    .eq("email", email)
    .maybeSingle();

  // Same person pressed the button twice in a row: one email is enough.
  if (
    existing?.status === "pending" &&
    now - new Date(existing.created_at).getTime() < DOUBLE_CLICK_WINDOW_MS
  ) {
    return;
  }

  // New request, or someone asking again (after a rejection, after being
  // removed, or a pending request you haven't answered): open it as pending.
  const { error } = await admin.from("access_requests").upsert(
    {
      email,
      status: "pending",
      created_at: new Date(now).toISOString(), // "last asked" time
      decided_at: null,
    },
    { onConflict: "email" }
  );
  if (error) {
    console.error("Saving access request failed", error);
    return;
  }

  // Stop a flood of fake requests from filling your inbox.
  const since = new Date(now - 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from("access_requests")
    .select("id", { count: "exact", head: true })
    .gte("created_at", since);
  if ((count ?? 0) > MAX_REQUEST_EMAILS_PER_HOUR) return;

  await notifyAdminOfRequest(email, Boolean(existing));
}

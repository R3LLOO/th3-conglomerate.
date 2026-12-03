// The Server Action the login form calls. It decides between "send a login link" and "save a request and email the owner", and always answers the same way.

"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyAdminOfRequest } from "@/lib/email";

const emailSchema = z.email().max(254);
const MAX_REQUEST_EMAILS_PER_HOUR = 10;
const DOUBLE_CLICK_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export async function requestLogin(rawEmail: string): Promise<{ error?: string }> {
  const parsed = emailSchema.safeParse(rawEmail.trim().toLowerCase());
  if (!parsed.success) return { error: "Enter a valid email address." };
  const email = parsed.data;

  const admin = createAdminClient();
  const { data: invited } = await admin
    .from("invited_emails")
    .select("email")
    .eq("email", email)
    .maybeSingle();

  if (invited) {
    await sendLoginLink(email);
  } else {
    await recordAccessRequest(email);
  }

  // Same answer either way, so nobody can test which emails are members.
  return {};
}

async function sendLoginLink(email: string) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false }, // never create accounts from the login page
  });
  if (!error) return;

  // On the invite list but no account yet (for example you, on your first login,
  // or a friend you added straight to invited_emails): create the account and
  // send the "Invite user" email instead.
  const admin = createAdminClient();
  const { error: inviteError } = await admin.auth.admin.inviteUserByEmail(email);
  if (inviteError) {
    console.error("Sending login link failed", {
      otp: error.message,
      invite: inviteError.message,
    });
  }
}

async function recordAccessRequest(email: string) {
  const admin = createAdminClient();
  const now = Date.now();

  const { data: existing } = await admin
    .from("access_requests")
    .select("status, created_at")
    .eq("email", email)
    .maybeSingle();

  // Same person pressed Continue twice in a row: one email is enough.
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
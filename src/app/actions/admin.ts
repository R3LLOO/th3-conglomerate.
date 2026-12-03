// The approve and reject actions. Both check that you're the admin before doing anything.

"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isAdmin } from "@/lib/is-admin";
import { createAdminClient } from "@/lib/supabase/admin";

const idSchema = z.uuid();

export async function approveRequest(requestId: string): Promise<void> {
  if (!(await isAdmin())) return;
  const parsed = idSchema.safeParse(requestId);
  if (!parsed.success) return;

  const admin = createAdminClient();
  const { data: request } = await admin
    .from("access_requests")
    .select("email")
    .eq("id", parsed.data)
    .maybeSingle();
  if (!request) return;

  // 1. Add them to the invite list, so the database rules let them in.
  const { error: listError } = await admin
    .from("invited_emails")
    .upsert({ email: request.email }, { onConflict: "email", ignoreDuplicates: true });
  if (listError) {
    console.error("Approve: adding to invite list failed", listError);
    return;
  }

  // 2. Create their account and send the "You're in" (Invite user) email.
  const { error: inviteError } = await admin.auth.admin.inviteUserByEmail(request.email);
  if (inviteError) console.error("Approve: invite email failed", inviteError);

  // 3. Mark the request as approved.
  await admin
    .from("access_requests")
    .update({ status: "approved", decided_at: new Date().toISOString() })
    .eq("id", parsed.data);

  revalidatePath("/admin/requests");
}

export async function rejectRequest(requestId: string): Promise<void> {
  if (!(await isAdmin())) return;
  const parsed = idSchema.safeParse(requestId);
  if (!parsed.success) return;

  // Only the status changes. No email is sent, so they're never told.
  const admin = createAdminClient();
  await admin
    .from("access_requests")
    .update({ status: "rejected", decided_at: new Date().toISOString() })
    .eq("id", parsed.data)
    .eq("status", "pending");

  revalidatePath("/admin/requests");
}
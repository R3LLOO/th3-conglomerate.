import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

// Sends the email that lets a member set their password.
// New account: the "You're in" (Invite user) email.
// Existing account: the "Reset password" email.
// Both links lead to /set-password.
export async function sendSetPasswordEmail(email: string) {
  const admin = createAdminClient();

  const { error: inviteError } = await admin.auth.admin.inviteUserByEmail(email);
  if (!inviteError) return;

  if (inviteError.code !== "email_exists") {
    console.error("Invite email failed", inviteError);
    return;
  }

  const { error: resetError } = await admin.auth.resetPasswordForEmail(email);
  if (resetError) console.error("Set-password email failed", resetError);
}

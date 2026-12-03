import "server-only";
import { Resend } from "resend";

export async function notifyAdminOfRequest(
  requesterEmail: string,
  askedBefore: boolean
) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const reviewUrl = `${process.env.SITE_URL}/admin/requests`;

  const intro = askedBefore
    ? `${requesterEmail} is asking to join Th3 Conglomerate again. You decided on an earlier request from them.`
    : `${requesterEmail} wants to join Th3 Conglomerate.`;

  const { error } = await resend.emails.send({
    from: "Th3 Conglomerate <onboarding@resend.dev>",
    to: process.env.ADMIN_EMAIL!,
    subject: `${askedBefore ? "Repeat" : "New"} access request: ${requesterEmail}`,
    text:
      `${intro}\n\n` +
      `Approve or reject them here (log in first if asked):\n${reviewUrl}\n\n` +
      `If you do nothing, they get nothing.`,
  });

  if (error) console.error("Admin notification email failed", error);
}

// onboarding@resend.dev is Resend's shared sender address. It works without setting up your own domain.
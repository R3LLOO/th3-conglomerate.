import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <AuthCard subtitle="Members only. We'll email you a link to set a new password.">
      <ForgotPasswordForm />
      <p className="text-center text-sm text-neutral-400">
        <Link href="/login" className="hover:text-neutral-100">
          ← Back to log in
        </Link>
      </p>
    </AuthCard>
  );
}

import { AuthCard } from "@/components/AuthCard";
import { SetPasswordForm } from "./SetPasswordForm";

// The proxy only lets logged-in people reach this page.
export default function SetPasswordPage() {
  return (
    <AuthCard subtitle="Choose a password. You'll use it with your email to log in.">
      <SetPasswordForm />
    </AuthCard>
  );
}

import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { LoginForm } from "./LoginForm";

const ERRORS: Record<string, string> = {
  invite: "You've been signed out.",
  link: "That link has expired or was already used. Use \"Forgot password?\" to get a new one.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const errorMessage = error ? ERRORS[error] : undefined;

  return (
    <AuthCard subtitle="Members only. Log in with your email and password.">
      {errorMessage ? (
        <p
          role="alert"
          className="rounded-md border border-red-900 bg-red-950/50 p-3 text-sm text-red-300"
        >
          {errorMessage}
        </p>
      ) : null}
      <LoginForm />
      <div className="flex justify-between text-sm text-neutral-400">
        <Link href="/forgot-password" className="hover:text-neutral-100">
          Forgot password?
        </Link>
        <Link href="/request-access" className="hover:text-neutral-100">
          New here? Request access
        </Link>
      </div>
    </AuthCard>
  );
}

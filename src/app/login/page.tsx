import { LoginForm } from "./LoginForm";

const ERRORS: Record<string, string> = {
  invite: "You've been signed out.",
  link: "That login link has expired or was already used. Request a new one.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const errorMessage = error ? ERRORS[error] : undefined;

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Th3 Conglomerate</h1>
          <p className="text-sm text-neutral-400">Members only. Enter your email to continue.</p>
        </div>
        {errorMessage ? (
          <p
            role="alert"
            className="rounded-md border border-red-900 bg-red-950/50 p-3 text-sm text-red-300"
          >
            {errorMessage}
          </p>
        ) : null}
        <LoginForm />
      </div>
    </main>
  );
}
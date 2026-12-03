// The centred card used by the login, request-access, forgot-password and set-password pages.
export function AuthCard({
  subtitle,
  children,
}: {
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Th3 Conglomerate</h1>
          <p className="text-sm text-neutral-400">{subtitle}</p>
        </div>
        {children}
      </div>
    </main>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-md border border-neutral-800 bg-neutral-900 p-4 text-sm text-neutral-300">
      {children}
    </p>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-red-400">
      {message}
    </p>
  );
}

// The approval page. Anyone who isn't you is sent back to the hub

import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { approveRequest, rejectRequest } from "@/app/actions/admin";
import { isAdmin } from "@/lib/is-admin";
import { createAdminClient } from "@/lib/supabase/admin";

type RequestRow = {
  id: string;
  email: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

function when(iso: string) {
  return new Intl.DateTimeFormat("en-ZA", {
    timeZone: "Africa/Johannesburg",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export default async function AccessRequestsPage() {
  if (!(await isAdmin())) redirect("/");

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("access_requests")
    .select("id, email, status, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) console.error("Loading access requests failed", error);

  const rows = (data ?? []) as RequestRow[];
  const pending = rows.filter((r) => r.status === "pending");
  const decided = rows.filter((r) => r.status !== "pending");

  return (
    <main className="mx-auto max-w-2xl space-y-8 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">Access requests</h1>
        <Link href="/" className="text-sm text-neutral-400 hover:text-neutral-100">
          ← Back to the hub
        </Link>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wider text-neutral-400">
          Waiting ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <p className="text-sm text-neutral-500">Nobody is waiting.</p>
        ) : null}
        {pending.map((r) => (
          <div
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-800 bg-neutral-950 p-3"
          >
            <div>
              <p className="font-medium">{r.email}</p>
              <p className="text-xs text-neutral-500">Asked {when(r.created_at)}</p>
            </div>
            <div className="flex gap-2">
              <form action={approveRequest.bind(null, r.id)}>
                <Button type="submit" size="sm" className="bg-amber-400 text-neutral-950 hover:bg-amber-300">
                  Approve
                </Button>
              </form>
              <form action={rejectRequest.bind(null, r.id)}>
                <Button type="submit" size="sm" variant="outline">
                  Reject
                </Button>
              </form>
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wider text-neutral-400">
          Decided
        </h2>
        {decided.length === 0 ? (
          <p className="text-sm text-neutral-500">Nothing yet.</p>
        ) : null}
        {decided.map((r) => (
          <div
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-800 p-3"
          >
            <div>
              <p className="font-medium">{r.email}</p>
              <p className="text-xs text-neutral-500">
                {r.status === "approved" ? "Approved" : "Rejected"} · asked {when(r.created_at)}
              </p>
            </div>
            {r.status === "rejected" ? (
              <form action={approveRequest.bind(null, r.id)}>
                <Button type="submit" size="sm" variant="outline">
                  Approve instead
                </Button>
              </form>
            ) : null}
          </div>
        ))}
      </section>
    </main>
  );
}

// approveRequest.bind(null, r.id) makes a copy of the action with this request's id filled in, so each button acts on its own row.

// To remove someone after approving them, delete their email from invited_emails. They're signed out the next time they open the hub.


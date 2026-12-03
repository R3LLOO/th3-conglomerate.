import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OnboardingForm } from "./OnboardingForm";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  // Not on the invite list? Sign them out with an "invite only" message.
  const { data: invited } = await supabase.rpc("is_invited");
  if (!invited) redirect("/auth/signout?reason=invite");

  // Already has a profile? Skip onboarding.
  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle();
  if (profile) redirect("/");

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome to the hub</h1>
        <p className="text-sm text-neutral-400">
          Pick a name and build your character. You can change both later.
        </p>
      </div>
      <OnboardingForm />
    </main>
  );
}

// supabase.rpc("is_invited") calls the database function from Phase 5. This is the step the original guide couldn't do, because the invite table was locked
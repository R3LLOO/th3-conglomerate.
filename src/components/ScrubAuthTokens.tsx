"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

// Safety net: if a login link ever lands with tokens in the address
// (#access_token=...), remove them from the address bar and browser history
// straight away, and cancel that login so a copied link is useless.
export function ScrubAuthTokens() {
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.includes("access_token") && !hash.includes("refresh_token")) return;

    const params = new URLSearchParams(hash.slice(1));
    const access_token = params.get("access_token");
    const refresh_token = params.get("refresh_token");

    // Remove the tokens from the address bar and this history entry first.
    window.history.replaceState(null, "", window.location.pathname + window.location.search);

    if (!access_token || !refresh_token) return;

    // Cancel that login on Supabase's side, then show the "link expired" message.
    const supabase = createClient();
    supabase.auth
      .setSession({ access_token, refresh_token })
      .then(() => supabase.auth.signOut({ scope: "local" }))
      .finally(() => window.location.replace("/login?error=link"));
  }, []);

  return null;
}
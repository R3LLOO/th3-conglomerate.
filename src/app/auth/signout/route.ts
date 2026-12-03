import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function signOut(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut();

  const url = new URL("/login", request.url);
  if (request.nextUrl.searchParams.get("reason") === "invite") {
    url.searchParams.set("error", "invite");
  }
  // 303 tells the browser to load /login with a normal GET.
  return NextResponse.redirect(url, { status: 303 });
}

export const GET = signOut; // used when a removed member is signed out
export const POST = signOut; // used by the Sign out button
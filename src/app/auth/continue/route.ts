import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

// After logging in, go back to the page the person wanted (saved by the proxy),
// or to the hub.
export async function GET(request: NextRequest) {
  const { origin } = new URL(request.url);
  const cookieStore = await cookies();
  const saved = cookieStore.get("after_login")?.value;
  cookieStore.delete("after_login");

  // Only allow paths on this site, never another website.
  const isSafe =
    saved && saved.startsWith("/") && !saved.startsWith("//") && !saved.startsWith("/\\");
  return NextResponse.redirect(`${origin}${isSafe ? saved : "/"}`);
}

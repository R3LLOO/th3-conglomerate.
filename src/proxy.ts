import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Pages anyone can open without logging in.
// "/auth" must be here, or the magic link can never finish logging you in.
const PUBLIC_PATHS = ["/login", "/auth", "/request-access", "/forgot-password"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // getClaims() checks the login token's signature and refreshes it if needed.
  // Never use getSession() here: it trusts the cookie without checking it.
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims);

  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC_PATHS.some((p) => path.startsWith(p));

  if (!isLoggedIn && !isPublic) {
    const redirect = redirectWithCookies(request, response, "/login");
    // Remember where they were going, so the login link brings them back here
    // (for example the approval page link in a request email).
    if (request.method === "GET") {
      redirect.cookies.set("after_login", path + request.nextUrl.search, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 30, // 30 minutes
        path: "/",
      });
    }
    return redirect;
  }

  // Only redirect normal page loads (GET). A form submitted from an old
  // login tab is a POST; redirecting it breaks the form with an error.
  if (isLoggedIn && path.startsWith("/login") && request.method === "GET") {
    return redirectWithCookies(request, response, "/");
  }

  // Members set a password once (from their "You're in" or "Reset password"
  // link) before they can use the hub.
  const claims = data?.claims as { user_metadata?: { password_set?: boolean } } | undefined;
  const passwordSet = claims?.user_metadata?.password_set === true;
  if (
    isLoggedIn &&
    !passwordSet &&
    !isPublic &&
    !path.startsWith("/set-password") &&
    request.method === "GET"
  ) {
    return redirectWithCookies(request, response, "/set-password");
  }

  return response;
}

// A redirect is a new response, so copy over any refreshed login cookies.
// Without this, a user can get logged out right after a token refresh.
function redirectWithCookies(
  request: NextRequest,
  response: NextResponse,
  pathname: string
) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  const redirect = NextResponse.redirect(url);
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export const config = {
  matcher: [
    // Run on every path except Next.js internals and image files.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
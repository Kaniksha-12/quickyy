import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, authConfigured, userForToken } from "@/lib/auth";

/**
 * Everything that shows or edits a guide sits behind a real session, and the
 * check happens here, on the server, so a typed-in URL cannot skip it. The
 * cookie is not believed on its own: Supabase is asked whose token it is.
 *
 * Only the browser refreshes a session. If the access token has run out, the
 * visitor is sent to the sign-in screen, which finds the session still alive
 * on that phone, refreshes it, and goes straight back to the page they wanted.
 */
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const params = request.nextUrl.searchParams;

  // A magic link still carries its one-time code. The browser has to finish
  // that exchange before there is a session to check, so let it through.
  if (params.has("code") || params.has("token_hash") || params.has("error")) {
    return NextResponse.next();
  }

  // No cloud in this build: there is nothing to check a session against, and
  // the app behaves exactly as it did before sign-in existed.
  if (!authConfigured()) return NextResponse.next();

  const token = request.cookies.get(ACCESS_COOKIE)?.value ?? "";
  const user = token ? await userForToken(token) : null;
  if (user) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "sign-in-required" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const signIn = request.nextUrl.clone();
  signIn.pathname = "/signin";
  signIn.search = "";
  signIn.searchParams.set("next", `${pathname}${search}`);

  return NextResponse.redirect(signIn);
}

export const config = {
  matcher: [
    "/create/:path*",
    "/guide/:path*",
    "/demo/:path*",
    "/g/:path*",
    "/account/:path*",
    "/api/ask",
  ],
};


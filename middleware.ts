import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, authConfigured, userForToken } from "@/lib/auth";

/**
 * Reading a guide is open to anyone: someone sent a link to their mother should
 * not meet a sign-in wall, and a person looking at the project should be able
 * to see what a guide looks like. That covers /guide and a shared /g link too;
 * what a shared link can read is decided by the database policy, not here.
 * What stays behind a session is anything that writes or belongs to one person:
 * making a guide, the account screen, and the ask endpoint that spends a key.
 *
 * The check happens here, on the server, so a typed-in URL cannot skip it, and
 * the cookie is not believed on its own: Supabase is asked whose token it is.
 * Only the browser refreshes a session, so a visitor whose access token ran out
 * is sent to the sign-in screen, which finds the session still alive on that
 * phone and goes straight back to the page they wanted.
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
    "/account/:path*",
    "/api/ask",
  ],
};


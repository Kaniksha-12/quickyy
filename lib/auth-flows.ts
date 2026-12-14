import { mirrorSession, supabase } from "@/lib/supabase/client";

/**
 * Making an account, proving the mail is yours, and coming back later.
 *
 * This file is the only place that knows what each of the three screens asks
 * Supabase for: signUp sends the password and the mail with the code,
 * verifyOtp trades that code for a session, and signInWithPassword is every
 * visit after that. Nothing here holds state; the screens do.
 *
 * What comes out of a failure is a kind, not a sentence. The words a person
 * reads live in lib/ui-copy.ts, so the same problem reads the same on every
 * screen and in both languages.
 */

/** Supabase asks for six characters by default, and so does this app. */
export const MIN_PASSWORD = 6;

/** The code in the mail is six digits unless the project says otherwise. */
export const CODE_DIGITS = 6;

export type AuthKind =
  | "wrong-password"
  | "unverified"
  | "exists"
  | "weak"
  | "busy"
  | "old-code"
  | "off"
  | "other";

export class AuthError extends Error {
  kind: AuthKind;

  constructor(kind: AuthKind) {
    super(kind);
    this.name = "AuthError";
    this.kind = kind;
  }
}

type AuthFailure = { code?: string | null; message?: string | null };

function kindOf(error: AuthFailure): AuthKind {
  const code = (error.code ?? "").toLowerCase();
  const message = (error.message ?? "").toLowerCase();

  if (code === "invalid_credentials" || message.includes("invalid login credentials")) {
    return "wrong-password";
  }
  if (code === "email_not_confirmed" || message.includes("email not confirmed")) {
    return "unverified";
  }
  if (
    code === "user_already_exists" ||
    code === "email_exists" ||
    message.includes("already registered")
  ) {
    return "exists";
  }
  if (code === "weak_password" || message.includes("password should be at least")) {
    return "weak";
  }
  if (
    code === "otp_expired" ||
    message.includes("token has expired") ||
    message.includes("invalid token")
  ) {
    return "old-code";
  }
  if (
    code === "over_email_send_rate_limit" ||
    code === "over_request_rate_limit" ||
    message.includes("rate limit") ||
    message.includes("only request this after") ||
    message.includes("for security purposes")
  ) {
    return "busy";
  }
  if (code === "signup_disabled" || code === "email_provider_disabled") {
    return "off";
  }
  return "other";
}

function failed(error: AuthFailure): never {
  // The person gets one plain line; the real reason is for whoever is debugging.
  console.warn("quickyy auth:", error.code ?? "", error.message ?? "");
  throw new AuthError(kindOf(error));
}

function client() {
  const made = supabase();
  if (!made) throw new AuthError("off");
  return made;
}

/** "code-sent" means a code is in their mail; "signed-in" means no code is needed. */
export type SignUpOutcome = "code-sent" | "signed-in";

export async function signUpWithPassword(
  email: string,
  password: string,
): Promise<SignUpOutcome> {
  const auth = client();
  const { data, error } = await auth.auth.signUp({ email, password });
  if (error) failed(error);

  // A session straight away means this project has mail confirmation switched
  // off, so there is no code to type. The screen sends them in.
  if (data.session) {
    mirrorSession(data.session);
    return "signed-in";
  }

  // Supabase hides whether an email is already used: the reply looks like a
  // new account with no identity behind it. Saying so beats a code that never
  // arrives and a person waiting for it.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new AuthError("exists");
  }

  return "code-sent";
}

/** The code from the mail, traded for a session. Throws when it is not right. */
export async function verifySignupCode(email: string, code: string): Promise<void> {
  const auth = client();
  const { data, error } = await auth.auth.verifyOtp({ email, token: code, type: "signup" });
  if (error) failed(error);
  if (!data.session) throw new AuthError("other");

  mirrorSession(data.session);
}

/** The everyday way in. Throws AuthError("unverified") for an account with no code typed yet. */
export async function signInWithPasswordNow(email: string, password: string): Promise<void> {
  const auth = client();
  const { data, error } = await auth.auth.signInWithPassword({ email, password });
  if (error) failed(error);

  mirrorSession(data.session ?? null);
}

/** A fresh code, for a mail that never arrived or a code that went stale. */
export async function sendCodeAgain(email: string): Promise<void> {
  const auth = client();
  const { error } = await auth.auth.resend({ type: "signup", email });
  if (error) failed(error);
}

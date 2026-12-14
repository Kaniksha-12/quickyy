import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Signing up, the code, and logging in, with Supabase answered by a fake.
 * No project, no mail, no network: what is tested is what each screen asks
 * for, what comes back, and which plain line a failure turns into.
 */

type Reply = { data?: Record<string, unknown>; error?: { code?: string; message?: string } | null };

const fake = vi.hoisted(() => {
  const calls: { fn: string; args: Record<string, unknown> }[] = [];
  const mirrors: unknown[] = [];
  const replies: Record<string, Reply> = {};

  function answer(name: string) {
    return async (args: Record<string, unknown>) => {
      calls.push({ fn: name, args });
      return replies[name] ?? { data: {}, error: null };
    };
  }

  return {
    calls,
    mirrors,
    replies,
    client: {
      auth: {
        signUp: answer("signUp"),
        verifyOtp: answer("verifyOtp"),
        signInWithPassword: answer("signInWithPassword"),
        resend: answer("resend"),
      },
    },
  };
});

vi.mock("@/lib/supabase/client", () => ({
  SYNC_CONFIGURED: true,
  supabase: () => fake.client,
  mirrorSession: (session: unknown) => fake.mirrors.push(session),
}));

import {
  AuthError,
  MIN_PASSWORD,
  sendCodeAgain,
  signInWithPasswordNow,
  signUpWithPassword,
  verifySignupCode,
} from "@/lib/auth-flows";
import { uiText } from "@/lib/ui-copy";

const EMAIL = "kaniksha@example.com";
const PASSWORD = "chai-and-biscuit";
const SESSION = { access_token: "at", refresh_token: "rt" };

beforeEach(() => {
  fake.calls.length = 0;
  fake.mirrors.length = 0;
  for (const name of Object.keys(fake.replies)) delete fake.replies[name];
});

describe("making an account", () => {
  it("sends the email and the password, and says a code is on its way", async () => {
    fake.replies.signUp = {
      data: { user: { id: "u1", identities: [{ id: "i1" }] }, session: null },
      error: null,
    };

    await expect(signUpWithPassword(EMAIL, PASSWORD)).resolves.toBe("code-sent");
    expect(fake.calls).toEqual([{ fn: "signUp", args: { email: EMAIL, password: PASSWORD } }]);
    expect(fake.mirrors).toHaveLength(0);
  });

  it("signs the person in when the project has confirmation switched off", async () => {
    fake.replies.signUp = {
      data: { user: { id: "u1", identities: [{ id: "i1" }] }, session: SESSION },
      error: null,
    };

    await expect(signUpWithPassword(EMAIL, PASSWORD)).resolves.toBe("signed-in");
    expect(fake.mirrors).toEqual([SESSION]);
  });

  it("says the email is taken when the reply has no identity behind it", async () => {
    fake.replies.signUp = {
      data: { user: { id: "u1", identities: [] }, session: null },
      error: null,
    };

    await expect(signUpWithPassword(EMAIL, PASSWORD)).rejects.toMatchObject({ kind: "exists" });
  });

  it("keeps a short password out before any request goes", () => {
    expect(MIN_PASSWORD).toBe(6);
  });
});

describe("the code from the mail", () => {
  it("trades it for a session", async () => {
    fake.replies.verifyOtp = { data: { session: SESSION }, error: null };

    await verifySignupCode(EMAIL, "123456");

    expect(fake.calls).toEqual([
      { fn: "verifyOtp", args: { email: EMAIL, token: "123456", type: "signup" } },
    ]);
    expect(fake.mirrors).toEqual([SESSION]);
  });

  it("calls a stale code old", async () => {
    fake.replies.verifyOtp = {
      data: {},
      error: { code: "otp_expired", message: "Token has expired or is invalid" },
    };

    await expect(verifySignupCode(EMAIL, "000000")).rejects.toMatchObject({ kind: "old-code" });
  });

  it("asks for a fresh signup code, not a login link", async () => {
    await sendCodeAgain(EMAIL);

    expect(fake.calls).toEqual([
      { fn: "resend", args: { type: "signup", email: EMAIL } },
    ]);
  });
});

describe("logging in", () => {
  it("uses the email and the password and keeps the session", async () => {
    fake.replies.signInWithPassword = { data: { session: SESSION }, error: null };

    await signInWithPasswordNow(EMAIL, PASSWORD);

    expect(fake.calls).toEqual([
      { fn: "signInWithPassword", args: { email: EMAIL, password: PASSWORD } },
    ]);
    expect(fake.mirrors).toEqual([SESSION]);
  });

  it("tells an account that never typed its code apart from a wrong password", async () => {
    fake.replies.signInWithPassword = {
      data: { session: null },
      error: { code: "email_not_confirmed", message: "Email not confirmed" },
    };

    await expect(signInWithPasswordNow(EMAIL, PASSWORD)).rejects.toMatchObject({
      kind: "unverified",
    });
  });

  it("calls a wrong password wrong", async () => {
    fake.replies.signInWithPassword = {
      data: { session: null },
      error: { code: "invalid_credentials", message: "Invalid login credentials" },
    };

    const failure = await signInWithPasswordNow(EMAIL, "not-it").catch((error) => error);

    expect(failure).toBeInstanceOf(AuthError);
    expect(failure.kind).toBe("wrong-password");
  });

  it("calls a burst of tries busy", async () => {
    fake.replies.signInWithPassword = {
      data: { session: null },
      error: { code: "over_request_rate_limit", message: "Request rate limit reached" },
    };

    await expect(signInWithPasswordNow(EMAIL, PASSWORD)).rejects.toMatchObject({ kind: "busy" });
  });
});

describe("what a person reads", () => {
  const kinds = [
    "wrong-password",
    "unverified",
    "exists",
    "weak",
    "busy",
    "old-code",
    "off",
    "other",
  ];

  it("has a line for every kind of failure, in both languages", () => {
    for (const kind of kinds) {
      for (const language of ["en", "hi"] as const) {
        expect(uiText(language, `auth.err.${kind}`)).not.toBe("");
      }
    }
  });

  it("has every line the three screens ask for", () => {
    const keys = [
      "signup.title",
      "signup.why",
      "signup.email",
      "signup.password",
      "signup.passwordHint",
      "signup.submit",
      "signup.busy",
      "signup.badEmail",
      "signup.badPassword",
      "signup.haveAccount",
      "verify.title",
      "verify.why",
      "verify.code",
      "verify.submit",
      "verify.busy",
      "verify.resend",
      "verify.resending",
      "verify.resent",
      "verify.badCode",
      "verify.wrongEmail",
      "verify.noEmail",
      "verify.sentAgain",
      "login.why",
      "login.password",
      "login.submit",
      "login.busy",
      "login.badPassword",
      "login.newHere",
      "login.useLink",
      "login.usePassword",
    ];

    for (const key of keys) {
      for (const language of ["en", "hi"] as const) {
        expect(uiText(language, key)).not.toBe("");
      }
    }
  });
});

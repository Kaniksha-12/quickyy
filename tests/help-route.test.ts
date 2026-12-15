import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The stuck button's route, run in Node with Supabase and Brevo answered by a
 * fake fetch. No project, no mail, no network: what is tested is who the mail
 * goes to, what is in it, and what a refusal turns into.
 */

const SUPABASE_URL = "https://test-project.supabase.co";
const SUPABASE_KEY = "sb_publishable_test";
const BREVO_HOST = "https://api.brevo.com";

const USER = { id: "6b1c9d3e-0000-4000-8000-000000000001", email: "kaniksha@example.com" };
const GOOD_TOKEN = "good-token";

const jar = vi.hoisted(() => ({ cookies: {} as Record<string, string> }));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      jar.cookies[name] ? { name, value: jar.cookies[name] } : undefined,
  }),
}));

type Call = { url: string; init: RequestInit | undefined };
let calls: Call[] = [];

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function fakeFetch(options: { brevo?: (init: RequestInit) => Response } = {}) {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url =
      typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    calls.push({ url, init });

    if (url.startsWith(`${SUPABASE_URL}/auth/v1/user`)) {
      const sent = new Headers(init?.headers).get("Authorization") ?? "";
      if (sent !== `Bearer ${GOOD_TOKEN}`) return json(401, { message: "invalid token" });
      return json(200, USER);
    }

    if (url.startsWith(BREVO_HOST)) {
      return options.brevo ? options.brevo(init ?? {}) : json(201, { messageId: "<x@brevo>" });
    }

    throw new Error(`unexpected request to ${url}`);
  });
}

function signedIn(): void {
  jar.cookies = { qy_at: GOOD_TOKEN };
}

async function route() {
  vi.resetModules();
  return import("@/app/api/help/route");
}

const STUCK = {
  guideTitle: "Paisa bhejna",
  stepNumber: 2,
  stepTitle: "Rakam",
  language: "en",
  sharePath: "/g/abc123",
};

function stuck(body: unknown = STUCK): Request {
  return new Request("https://quickyy.test/api/help", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function brevoCalls(): Call[] {
  return calls.filter((call) => call.url.startsWith(BREVO_HOST));
}

function mailOf(call: Call): {
  sender: { name: string; email: string };
  to: { email: string }[];
  subject: string;
  textContent: string;
  htmlContent: string;
} {
  return JSON.parse(String(call.init?.body));
}

beforeEach(() => {
  jar.cookies = {};
  calls = [];
  process.env.NEXT_PUBLIC_SUPABASE_URL = SUPABASE_URL;
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = SUPABASE_KEY;
  process.env.BREVO_API_KEY = "brevo-test-key";
  process.env.HELP_FROM_EMAIL = "kanikshanand_252026@aitpune.edu.in";
  process.env.HELP_FROM_NAME = "quickyy";
  delete process.env.SITE_URL;
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("who gets the mail", () => {
  it("sends nothing without a session", async () => {
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    const response = await POST(stuck());

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "sign-in-required" });
    expect(brevoCalls()).toHaveLength(0);
  });

  it("sends nothing for a cookie Supabase does not know", async () => {
    jar.cookies = { qy_at: "forged" };
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    expect((await POST(stuck())).status).toBe(401);
    expect(brevoCalls()).toHaveLength(0);
  });

  it("sends to the address on the session, never one from the request", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    const response = await POST(stuck({ ...STUCK, to: "someone.else@example.com", email: "someone.else@example.com" }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ sent: true });
    const mail = mailOf(brevoCalls()[0]);
    expect(mail.to).toEqual([{ email: "kaniksha@example.com" }]);
  });

  it("says so when the session has no email address", async () => {
    signedIn();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = typeof input === "string" ? input : String(input);
        calls.push({ url, init: undefined });
        if (url.includes("/auth/v1/user")) return json(200, { id: "u1", email: "" });
        return json(201, {});
      }),
    );
    const { POST } = await route();

    const response = await POST(stuck());

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "no-email" });
    expect(brevoCalls()).toHaveLength(0);
  });
});

describe("the mail itself", () => {
  it("carries the guide, the step and the link", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    await POST(stuck());

    const mail = mailOf(brevoCalls()[0]);
    expect(mail.sender.email).toBe("kanikshanand_252026@aitpune.edu.in");
    expect(mail.subject).toContain("Paisa bhejna");
    expect(mail.textContent).toContain("step 2, Rakam");
    expect(mail.textContent).toContain("https://quickyy.test/g/abc123");
    expect(mail.htmlContent).toContain("https://quickyy.test/g/abc123");
    expect(new Headers(brevoCalls()[0].init?.headers).get("api-key")).toBe("brevo-test-key");
  });

  it("uses the site address when one is set", async () => {
    signedIn();
    process.env.SITE_URL = "https://quickyy-omega.vercel.app/";
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    await POST(stuck());

    expect(mailOf(brevoCalls()[0]).textContent).toContain(
      "https://quickyy-omega.vercel.app/g/abc123",
    );
  });

  it("drops a link that is not a guide path on this site", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    await POST(stuck({ ...STUCK, sharePath: "https://evil.example.com/g/abc" }));

    const mail = mailOf(brevoCalls()[0]);
    expect(mail.textContent).not.toContain("evil.example.com");
    expect(mail.textContent).toContain("not shared yet");
  });

  it("points at the sample guide, so a stuck person has an example", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    await POST(stuck());

    const mail = mailOf(brevoCalls()[0]);
    expect(mail.textContent).toContain("https://quickyy.test/guide?guide=send-money-upi");
    expect(mail.htmlContent).toContain("https://quickyy.test/guide?guide=send-money-upi");
  });

  it("puts the sample guide on the site address too", async () => {
    signedIn();
    process.env.SITE_URL = "https://quickyy-omega.vercel.app/";
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    await POST(stuck());

    expect(mailOf(brevoCalls()[0]).textContent).toContain(
      "https://quickyy-omega.vercel.app/guide?guide=send-money-upi",
    );
  });

  it("keeps the sample line when the guide itself is not shared", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    await POST(stuck({ ...STUCK, sharePath: undefined }));

    const mail = mailOf(brevoCalls()[0]);
    expect(mail.textContent).toContain("not shared yet");
    expect(mail.textContent).toContain("/guide?guide=send-money-upi");
  });

  it("carries nothing of the person it goes to", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    await POST(stuck());

    const mail = mailOf(brevoCalls()[0]);
    for (const body of [mail.textContent, mail.htmlContent]) {
      expect(body).not.toContain("kaniksha@example.com");
      expect(body).not.toContain(USER.id);
    }
  });

  it("writes to a Hinglish reader in Hinglish", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    await POST(stuck({ ...STUCK, language: "hi" }));

    const mail = mailOf(brevoCalls()[0]);
    expect(mail.subject).toContain("atak gaye");
    expect(mail.textContent).toContain("Guide kholne ke liye");
    expect(mail.textContent).toContain("sample guide");
    expect(mail.htmlContent).toContain("/guide?guide=send-money-upi");
  });

  it("escapes a guide title so the mail cannot carry markup", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    await POST(stuck({ ...STUCK, guideTitle: '<script>alert(1)</script>' }));

    const mail = mailOf(brevoCalls()[0]);
    expect(mail.htmlContent).not.toContain("<script>");
    expect(mail.htmlContent).toContain("&lt;script&gt;");
  });
});

describe("what a refusal turns into", () => {
  it("is not-configured without a key or a sender", async () => {
    signedIn();
    delete process.env.BREVO_API_KEY;
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    expect((await POST(stuck())).status).toBe(503);
  });

  it("is bad-json for a body that is not JSON", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    expect((await POST(stuck("not json"))).status).toBe(400);
  });

  it("is no-guide when the guide has no name", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    const response = await POST(stuck({ ...STUCK, guideTitle: "  " }));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "no-guide" });
    expect(brevoCalls()).toHaveLength(0);
  });

  it("tells a refused key from a refused sender", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch({ brevo: () => json(401, { message: "bad key" }) }));
    const { POST } = await route();
    expect(await (await POST(stuck())).json()).toEqual({ error: "key-refused" });

    vi.resetModules();
    vi.stubGlobal("fetch", fakeFetch({ brevo: () => json(400, { message: "sender not valid" }) }));
    const second = await route();
    expect(await (await second.POST(stuck())).json()).toEqual({ error: "sender-refused" });
  });

  it("is send-failed when Brevo breaks", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch({ brevo: () => json(500, { message: "down" }) }));
    const { POST } = await route();

    const response = await POST(stuck());

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "send-failed" });
  });

  it("stops a burst at five an hour", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    for (let i = 0; i < 5; i += 1) {
      expect((await POST(stuck())).status).toBe(200);
    }

    const sixth = await POST(stuck());
    expect(sixth.status).toBe(429);
    expect(await sixth.json()).toEqual({ error: "rate-limited" });
    expect(brevoCalls()).toHaveLength(5);
  });
});

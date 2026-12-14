import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The ask route, run in Node with the two services it talks to answered by a
 * fake fetch. No Supabase project, no Gemini key, no network: what is tested is
 * the guard in front of the money and the words that go into the question.
 */

const SUPABASE_URL = "https://test-project.supabase.co";
const SUPABASE_KEY = "sb_publishable_test";
const GEMINI_HOST = "https://generativelanguage.googleapis.com";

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

function fakeFetch(options: { gemini?: (init: RequestInit) => Response } = {}) {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url =
      typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    calls.push({ url, init });

    if (url.startsWith(`${SUPABASE_URL}/auth/v1/user`)) {
      const sent = new Headers(init?.headers).get("Authorization") ?? "";
      if (sent !== `Bearer ${GOOD_TOKEN}`) return json(401, { message: "invalid token" });
      return json(200, USER);
    }

    if (url.startsWith(GEMINI_HOST)) {
      return options.gemini
        ? options.gemini(init ?? {})
        : json(200, { candidates: [{ content: { parts: [{ text: "Yeh khaana neeche hai." }] } }] });
    }

    throw new Error(`unexpected request to ${url}`);
  });
}

function signedIn(): void {
  jar.cookies = { qy_at: GOOD_TOKEN };
}

async function route() {
  vi.resetModules();
  return import("@/app/api/ask/route");
}

const QUESTION = {
  question: "Yeh khaana kahan hai?",
  language: "hi",
  guideTitle: "Paisa bhejna",
  stepNumber: 2,
  stepTitle: "Rakam",
  stepInstruction: "Rakam wale khaane mein likho",
};

function ask(body: unknown = QUESTION): Request {
  return new Request("https://quickyy.test/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.7" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function geminiCalls(): Call[] {
  return calls.filter((call) => call.url.startsWith(GEMINI_HOST));
}

function promptOf(call: Call): string {
  const body = JSON.parse(String(call.init?.body)) as {
    contents: { parts: { text: string }[] }[];
  };
  return body.contents[0].parts[0].text;
}

beforeEach(() => {
  jar.cookies = {};
  calls = [];
  process.env.NEXT_PUBLIC_SUPABASE_URL = SUPABASE_URL;
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = SUPABASE_KEY;
  process.env.GEMINI_API_KEY = "test-key";
  delete process.env.GEMINI_MODEL;
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("the sign-in guard", () => {
  it("answers 401 and never reaches Gemini when there is no cookie", async () => {
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    const response = await POST(ask());

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "sign-in-required" });
    expect(geminiCalls()).toHaveLength(0);
  });

  it("answers 401 for a cookie Supabase does not recognise", async () => {
    jar.cookies = { qy_at: "forged-token" };
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    const response = await POST(ask());

    expect(response.status).toBe(401);
    expect(geminiCalls()).toHaveLength(0);
  });

  it("answers 401 when the cookie is the wrong shape", async () => {
    jar.cookies = { qy_at: "" };
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    const response = await POST(ask());

    expect(response.status).toBe(401);
    expect(geminiCalls()).toHaveLength(0);
  });
});

describe("the refusals", () => {
  it("answers 503 when the server has no key of its own", async () => {
    signedIn();
    delete process.env.GEMINI_API_KEY;
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    const response = await POST(ask());

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "not-configured" });
    expect(geminiCalls()).toHaveLength(0);
  });

  it("answers 400 when the body is not JSON", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    const response = await POST(ask("{not json"));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "bad-json" });
  });

  it("answers 400 when the question is empty or only spaces", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    const response = await POST(ask({ ...QUESTION, question: "   " }));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "empty-question" });
    expect(geminiCalls()).toHaveLength(0);
  });

  it("stops at 30 questions from one address in an hour", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    for (let i = 0; i < 30; i += 1) {
      const allowed = await POST(ask());
      expect(allowed.status, `question ${i + 1}`).toBe(200);
    }

    const blocked = await POST(ask());

    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({ error: "rate-limited" });
    expect(geminiCalls()).toHaveLength(30);
  });
});

describe("the answer", () => {
  it("comes back when the session is real", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    const response = await POST(ask());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ answer: "Yeh khaana neeche hai." });
  });

  it("is asked for with the step, the guide and the language", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    await POST(ask());

    const [call] = geminiCalls();
    const prompt = promptOf(call);

    expect(prompt).toContain("Guide: Paisa bhejna");
    expect(prompt).toContain("Step 2");
    expect(prompt).toContain("Step name: Rakam");
    expect(prompt).toContain("What this step says: Rakam wale khaane mein likho");
    expect(prompt).toContain("Their question: Yeh khaana kahan hai?");
    expect(prompt).toContain("Hinglish");
  });

  it("carries the rules that keep an amount, a name or a credential out of it", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    await POST(ask());

    const prompt = promptOf(geminiCalls()[0]);

    expect(prompt).toContain("Never write an amount");
    expect(prompt).toContain("UPI ID");
    expect(prompt).toContain("OTP, a PIN or a password");
    expect(prompt).toContain("Never tell them to enter, type, choose or confirm a particular value");
    expect(prompt).toContain("Never ask for a PIN, OTP, password or card number");
    expect(prompt).toContain("ask the person who made the guide");
  });

  it("sends the key in a header and never in the URL", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    await POST(ask());

    const [call] = geminiCalls();

    expect(new Headers(call.init?.headers).get("x-goog-api-key")).toBe("test-key");
    expect(call.url).not.toContain("test-key");
  });

  it("uses the default model, and the one named in the environment when there is one", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const first = await route();
    await first.POST(ask());
    expect(geminiCalls()[0].url).toContain("/models/gemini-3.5-flash-lite:generateContent");

    calls = [];
    process.env.GEMINI_MODEL = "gemini-other";
    const second = await route();
    await second.POST(ask());
    expect(geminiCalls()[0].url).toContain("/models/gemini-other:generateContent");
  });

  it("cuts a question off at 500 characters", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch());
    const { POST } = await route();

    const long = "a".repeat(400) + "b".repeat(400);
    await POST(ask({ ...QUESTION, question: long }));

    const prompt = promptOf(geminiCalls()[0]);

    expect(prompt).toContain("a".repeat(400) + "b".repeat(100));
    expect(prompt).not.toContain("b".repeat(101));
  });
});

describe("what Gemini says back", () => {
  it("becomes busy when Gemini is busy", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch({ gemini: () => json(429, {}) }));
    const { POST } = await route();

    const response = await POST(ask());

    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ error: "busy" });
  });

  it("becomes key-refused when the key or the model is rejected", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch({ gemini: () => json(403, {}) }));
    const { POST } = await route();

    const response = await POST(ask());

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "key-refused" });
  });

  it("becomes gemini-failed on any other bad answer", async () => {
    signedIn();
    vi.stubGlobal("fetch", fakeFetch({ gemini: () => json(500, {}) }));
    const { POST } = await route();

    const response = await POST(ask());

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "gemini-failed" });
  });

  it("becomes no-answer when the reply has no words in it", async () => {
    signedIn();
    vi.stubGlobal(
      "fetch",
      fakeFetch({ gemini: () => json(200, { candidates: [{ content: { parts: [] } }] }) }),
    );
    const { POST } = await route();

    const response = await POST(ask());

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "no-answer" });
  });

  it("becomes unreachable when the network is down, and never leaks the key", async () => {
    signedIn();
    const fetchStub = fakeFetch();
    fetchStub.mockImplementationOnce(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      calls.push({ url, init });
      return json(200, USER);
    });
    fetchStub.mockImplementationOnce(async () => {
      throw new TypeError("fetch failed");
    });
    vi.stubGlobal("fetch", fetchStub);
    const { POST } = await route();

    const response = await POST(ask());
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body).toEqual({ error: "unreachable" });
    expect(JSON.stringify(body)).not.toContain("test-key");
  });
});

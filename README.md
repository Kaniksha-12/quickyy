# 📱 quickyy

**Step-by-step phone help for older adults, in the language they think in.**

**Live:** https://quickyy-omega.vercel.app

---

## 🚩 The problem

**Someone in every family ends up showing the same button again.**

- The bill button moved two screens deeper, and the person holding the phone is alone with it.
- One screen, one ring, one line works better than a twenty minute tutorial.
- So she calls, you talk her through four taps, and next month you do it again.

## 💡 What quickyy does

**One step fills the phone, and the phone says it out loud.**

- A step is a screenshot with a ring on the spot to tap, one short line, and a voice reading that line.
- The person taps the button themselves. Nothing is tapped for them and no money moves on its own.

## 🌟 What is in it

- Nine sample guides in six languages: UPI, electricity bill, recharge, gas cylinder, train ticket, Aadhaar download, FASTag, doctor appointment, filling a form. 42 steps.
- Every step is spoken by the device voice in its own language. No voice for that language, and the app says so instead of reading the line in some other one.
- Voice control: "aage", "peeche", "phir se bolo", "ruko".
- "Main atak gayi" opens WhatsApp with a message already written for whoever made the guide.
- An editor at `/create`: add screenshots, put the ring on the spot, write the line in each language.
- Paste steps for a name, an address or a number, with a Copy button.
- A shared link at `/g/<id>`, and sync so the same guide opens on another phone.
- Sample guides say the screen in the picture is an example, not your phone.

## 🧠 How it is built

**Next.js App Router, TypeScript, Tailwind and Supabase.**

- `data/steps.json` holds the languages and the nine samples. Adding a language is a data change, not a code change.
- Her own guides sit in IndexedDB, with the screenshots in a `screens` store, so a reload keeps both.
- The cloud is three Postgres tables with row level security on all three, plus a storage bucket for screenshots over 2 MB.
- `app/api/ask/route.ts` is the only code that talks to Gemini, and the key never leaves the server.
- `middleware.ts` and `lib/auth.ts` own the gate; `lib/auth-flows.ts` owns the sign-up, the code and the password login. Vercel builds `main`.

## 🔐 Sign-in and the Ask box

**Every page that shows or edits a guide needs a real session.**

- `/guide`, `/demo`, `/create`, `/account` and `/g/<id>` send a signed-out visitor to the sign-in screen. Typing the URL does not skip it.
- Signing up is three screens: email and password, then the 6-digit code from that mail, then in. After that it is email and password at `/signin`.
- The email link still works, one tap down from the password box, so anyone who signed in that way before is not shut out.
- The cookie is not believed on its own: Supabase is asked whose token it is, so a forged one gets a 401.
- `/api/ask` checks the same way before it calls Gemini, so a request with no session never costs anything.
- Ask refuses to write an amount, a name, a phone number, an account number, a UPI ID, a consumer number, an OTP, a PIN or a password, even one that is in the step above it. Asked for a value, it says plainly that it cannot give one.
- The details block never leaves the phone, and the shared page never asks for it.
- The landing page stays public on purpose, so someone can read what the app is before making an account.

## 🛠 Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # the tests, no browser needed
npm run build
```

The cloud parts need `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `GEMINI_API_KEY` in `.env.local`, and `Docs/supabase-schema.sql` run once in the Supabase SQL editor. With no keys at all the app still runs: the sign-in gate is off and Ask answers `not-configured`.

## 🚧 Not built yet

- No recorded voice. The device voice does the talking, and a recorded line per step is the next thing.
- No merge when two devices edit the same guide. Local wins and the other edit is gone.
- The account screen is the email and Sign out. No profile, no "delete my account".
- The Supabase edge function in `supabase/functions/poochho` is an earlier draft. It is not deployed and nothing calls it.
- Someone opening a shared guide has to make an account first.

## 📁 Where things live

```
app/            pages: landing, demo, guide, editor, shared guide, sign-up, code, log-in, account, /api/ask
components/     phone frame, ring, editor, ask box, share, language switch, account
hooks/          step speech, voice commands
lib/            guides, local storage, sync, screens, dates, sharing, auth, sign-up and login, UI copy
data/steps.json the nine sample guides and the six languages
tests/          vitest: the dates, the guide data, the ask route, the screenshot bucket
Docs/           how it works, the schema, the ask box notes
middleware.ts   the server-side sign-in gate
```

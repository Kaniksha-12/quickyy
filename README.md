# 📱 quickyy

**Step-by-step phone guidance for older adults, in the language they think in.**

**Live:** https://quickyy-omega.vercel.app

![A guide, one step at a time](Docs/demo.gif)

---

## 🚩 The problem

**Every family has one person who ends up explaining the same button again.**

- My mother can use her phone. What stops her is an app that moved the bill button two screens deeper, with nobody sitting next to her to point at it.
- So she calls me, and I talk her through four taps. A few weeks later we do the same four taps again.
- Adults over 65 finished 55.3% of web tasks in a Nielsen Norman Group study, against 74.5% for adults aged 21 to 55 (2013). Pew Research found that 77% of adults over 65 say they would need someone to help them learn a new device (2014).
- A twenty minute tutorial is the wrong answer to "where is the button". One screen, one ring, one line is the right answer.

## 💡 What quickyy does

**One step fills the screen, and the phone says it out loud.**

- A guide is a list of steps. A step is a screenshot with a ring around the spot to tap, one short line of text, and a voice that reads that line.
- The person taps the button themselves. Nothing is tapped for them and no money moves on its own.
- The screenshots in the sample guides are drawn for this app. No bank or company logo is anywhere in the repo.
- Someone in the family sets a guide up once. After that it plays as many times as needed, in the language the person reads.

## 🌟 What is in the app today

- **Nine guides in six languages.** Sending money with UPI, paying an electricity bill, a mobile recharge, booking a gas cylinder, a train ticket, downloading Aadhaar, a FASTag recharge, a doctor appointment, and filling a form. 42 steps in all, every one written in Hinglish, English, Marathi, Punjabi, Gujarati and Bengali.
- **Spoken steps.** Each step is read with the browser's own voice, in that language only. When the device has no such voice the app says so and leaves the line on screen, instead of reading it in some other language.
- **Hinglish keeps two lines.** The screen shows Roman letters because that is what she reads. The voice gets Devanagari, because a Hindi voice reading Roman words says them with English sounds.
- **Voice control.** Say "aage", "peeche", "phir se bolo", "ruko" or "madad". Matching is loose, so "aagay" still counts as next. A sentence that is not a command never moves the step, and the panel shows what it heard.
- **"Main atak gayi".** A large button on every step, for the moment the guide is not enough. It asks once, then opens WhatsApp with a message already written for the person who made the guide: the guide's name, the step number and title, and a plain request for help. The app says the message is ready, never that it was sent.
- **An editor at `/create`.** Add screenshots in order, tap the screenshot to place the ring, drag to move it, slide for the ring size, then write the line in each language. The guide is saved in the browser and plays through the same runner as the samples.
- **Paste steps.** A step can ask for a value to be copied rather than typed, taken from the details saved on the guide: name, date of birth, address, and up to four labels of her own. Big Copy button, and a plain line when the clipboard is not available.
- **Sharing.** Publishing a guide gives it a short link at `/g/<id>`. Unpublishing closes it for everyone at the next load.
- **Sync.** Sign in with an email link and the guides follow you to another device. The phone stays the source of truth.
- **The Ask box.** A question about the step in front of you, answered in two or three sentences in the language you are reading.
- **Samples are labelled.** Every sample guide says the screen in the picture is an example, not your phone.

## 🎯 Choices that shaped it

**Each one came from a bug or an awkward moment in testing.**

- The ring is data, not something painted into the image. Its position is stored as two percentages of the picture, and the runner measures the picture's real box on screen before drawing it. That is why the same guide rings the right spot on a laptop and on a phone.
- A language only gets a button when every step of that guide has a line in it. A button that leads to an empty step is worse than no button at all.
- The device comes first. Guides, screenshots and speech all work with no internet, because the screenshots are blobs in IndexedDB and the runner turns them into object URLs while the guide plays.
- Who can see a guide is decided by the database, not by the app. Anyone can call the Supabase API with the publishable key, so the rule has to live in row level security policies.
- The details block never leaves the phone. That is why a shared guide can be opened by someone else without leaking the name, date of birth or address of the person it was made for.

## 🧠 How it is built

**Next.js App Router, TypeScript and Tailwind, with Supabase for the cloud parts.**

- There is no UI kit. The phone frame, the ring overlay, the editor and the landing page are all in this repo.
- `data/steps.json` holds the language list, the default language and the nine sample guides. Adding a language is a data change, not a code change.
- Guides she makes herself live in IndexedDB, in a `guides` store and a `screens` store, so a reload keeps both the steps and the screenshots.
- The cloud is three Postgres tables (`guides`, `guide_steps`, `guide_details`) with row level security switched on for all three. `Docs/supabase-schema.sql` creates them.
- `app/api/ask/route.ts` is the only server code that talks to Gemini. It reads the key from the deployment's environment, caps the question at 500 characters, times out after 20 seconds, and gives each failure its own short line in the box.
- `middleware.ts` and `lib/auth.ts` own sign-in. The browser keeps its session in local storage, where a server cannot see it, so the two tokens are mirrored into cookies and Supabase is asked whose token it is on every request.
- Vercel builds and deploys `main`. The live link at the top is that build.

## 🔐 Sign-in, privacy and the Ask box

**Every page that shows or edits a guide needs a real session, checked on the server.**

- `/guide`, `/demo`, `/create` and `/g/<id>` all send a signed-out visitor to the sign-in screen. Typing the URL does not skip it.
- The cookie is not believed on its own. `lib/auth.ts` asks Supabase's `/auth/v1/user` whose token it is, so a forged cookie gets a 401 like any other stranger.
- `/api/ask` runs the same check before it does anything else, so a request with no session never reaches Gemini.
- The Gemini key is not a `NEXT_PUBLIC_` variable, so it is not in the browser bundle and never reaches the phone.
- The Ask prompt refuses to write an amount, a person's name, a phone number, an account number, a UPI ID, a consumer number, an OTP, a PIN or a password, even one that appears in the step above it. It names the box and leaves the value to the person. Asked for a value, it says plainly that it cannot give one.
- Ask sends the question, the guide's name, the step number, the step title, the step's line and the language. It does not send the screenshot. Nothing is sent until the person has read that list and tapped "Got it".
- The details block (name, date of birth, address, helper's number) never syncs, and the shared page never asks for it. A paste step in a shared guide shows its instruction and no value.
- The landing page stays public on purpose, so someone can read what the app is before making an account.

## 🗺 How a guide moves through the app

**One person makes it, another person follows it.**

1. She opens `/create`, adds the screenshots and puts a ring on the spot to tap. The form guide uses two paste steps, so a form can be filled without typing.
2. The guide is saved in the browser straight away. With an email sign-in it also goes to Supabase, so it opens on her mother's phone.
3. Her mother opens `/guide`, picks the guide, and gets one step at a time with the line read out. If she is stuck, the "Main atak gayi" button writes the WhatsApp message.
4. To send a guide to someone else, she publishes it and shares `/g/<id>`. The person who opens it signs in with their own email first.

## 🛠 Run it locally

```bash
npm install
npm run dev
```

- Landing page: `http://localhost:3000`
- Phone demo: `http://localhost:3000/demo`
- Guided demo: `http://localhost:3000/guide`
- Make a guide: `http://localhost:3000/create`

For the cloud parts, make a Supabase project, run `Docs/supabase-schema.sql` in its SQL editor, and put these in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
GEMINI_API_KEY=...
```

Only the publishable key belongs in the browser. A service role key must never go in `.env.local` or anywhere in this repo. With no keys at all the app still runs, but there is no session to check, so the sign-in gate is off and Ask answers `not-configured`.

Production build:

```bash
npm run build
npm start
```

## 🚧 What is not built yet

**The parts that are missing are listed here on purpose.**

- No recorded voice. The device voice does the talking, and a recorded line per step is the next thing.
- No merge when two devices edit the same guide. Local wins and the other edit is gone.
- No storage bucket, so screenshots travel inside the database row and a screenshot over 2 MB does not sync.
- No account screen beyond the email link: no password, no profile, no "delete my account" button.
- No automated tests. The checks are manual, in a browser, and they live outside this repo.
- The Supabase edge function in `supabase/functions/poochho` is an earlier draft. It is not deployed and the app does not call it.
- Sharing a guide now means the person receiving it has to sign in with an email before it opens.

## 📁 Where things live

```
app/            pages: landing, demo, guide runner, editor, shared guide, sign-in, /api/ask
components/     phone frame, ring overlay, editor, ask box, share control, language switch
hooks/          step speech, voice commands
lib/            guides, local storage, sync, sharing, auth, UI copy, help message
data/steps.json the nine sample guides and the six languages
Docs/           how it works, the schema, the ask box notes, interview notes, demo GIF
middleware.ts   the server-side sign-in gate
```

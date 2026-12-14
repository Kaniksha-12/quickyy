# quickyy

Step-by-step phone help for parents, in the language they read.

Live: https://quickyy-omega.vercel.app

## The problem

A parent has to pay a bill on her phone. The button is there somewhere, three screens in, and there is nobody around to point at it. So she calls her daughter, who talks her through it: tap that, no, the other one, scroll down. It works. Next month it happens again.

Websites are built for people who already know where things are. For everyone else a phone is a wall of small text, and the person who ends up explaining it is tired of explaining it.

## What quickyy does

A guide is a set of screenshots of one phone task, made once by someone who knows it.

On each step a ring sits on the exact button to tap, one short line says what to do, and the phone reads that line out loud. The person taps the button themselves. Nothing is tapped for them, and no money moves on its own.

When they get stuck, one button emails them the step they are on, with a link to the guide.

## What is in it

- Nine ready guides: money transfer, electricity bill, mobile recharge, gas cylinder, train ticket, Aadhaar, FASTag, doctor appointment, filling a form.
- Six languages: Hinglish, English, Marathi, Punjabi, Gujarati, Bengali.
- A ring on the exact spot to tap, at any screen size.
- Every line read out loud in the guide's language.
- Voice control: move forward and back, hear a line again, stop.
- "I am stuck" emails the current step and the guide link.
- An editor at `/create` for screenshots, the ring and the line in each language.
- A saved value with a Copy button, so an address or a number is never typed wrong.
- A share link at `/g/<id>`, so the same guide opens on another phone.
- Sign-in by email link, before any guide is shown.

## How it is built

Next.js, App Router, TypeScript, Tailwind, Supabase, Gemini, Brevo.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm test
npm run build
```

Copy `.env.local.example` to `.env.local` and fill in the Supabase, Gemini and Brevo values. Without them the app still runs: sign-in is off and the two API routes answer not-configured.

## Not built yet

- No recorded voice. The device voice does the talking.
- No merge when two devices edit the same guide. The local copy wins.
- No way to set a password. The email link is the only way in.
- No way to delete an account.
- The edge function in `supabase/functions` is an old draft. Nothing calls it.

# How quickyy works

A short tour of the parts, and the reason behind each one.

## The idea

Someone who is learning a phone task gets one screen at a time. Each screen is a
real screenshot with a ring around the spot to tap, one line of text, and a voice
that reads the line out. That is the whole product.

## A guide and its steps

A guide has a title, a list of languages, and a list of steps. One step holds:

- a screenshot
- the spot to ring on that screenshot
- a short title, like "Rakam"
- one line of instruction per language
- a spoken line for languages whose writing differs from what the voice reads
- for a paste step, either a saved detail to copy or a fixed value

The nine sample guides live in `data/steps.json`. Guides she makes herself live in
the browser, in IndexedDB. Both end up in the same shape, so the runner does not
care where a guide came from.

## The runner and the ring

The screenshot is drawn inside a phone frame with `object-contain`, so the picture
keeps its own proportions and is never stretched. The ring's position is stored as
two percentages of the picture itself, and the runner measures the picture's real
box on screen before placing the ring. That is why the same guide rings the right
spot on a laptop and on a phone, at any size.

The ring is data, not something painted into the image. One screenshot can be
reused, the spot can move without touching the picture, and a step whose spot was
never marked draws no ring at all. The editor refuses to save a step with no spot,
so a guide cannot end up pointing at the middle of a screen by accident.

## Two lines per step: what she reads and what she hears

Hinglish is written in Roman letters on screen because that is what she reads
easily. The phone's voice needs Devanagari to say the same sentence properly, so a
step stores a second line in Devanagari and the speech engine gets that one. Only
Hinglish needs this. Marathi, Punjabi, Gujarati and Bengali are written in their own
script already, so their on-screen line is also the spoken line.

A language only gets a button when it has a line on every step of that guide. A
button that leads to an empty step is worse than no button.

## Why the device first

Everything works with no internet: the guides, the screenshots, the voice. The
screenshots are stored as blobs in IndexedDB, and the runner turns them into object
URLs while it plays. A guide she makes on the phone works on that phone straight
away, without waiting for a server.

## Signing up, the code, and coming back

There are three screens, in this order.

1. `/signup` asks for an email and a password and calls `signUp`. Supabase makes
   the account and mails a 6-digit code.
2. `/verify` takes that code and calls `verifyOtp` with type `signup`. A right
   code comes back as a session, and the person lands on the guide they were
   opening.
3. `/signin` is every visit after that: email and password, `signInWithPassword`.
   An account that never had its code typed gets a fresh code and the `/verify`
   screen instead of a dead end.

The email link is still there, one tap below the password box, for anyone who
signed in that way before. Both ways end in the same session, and the gate in
`middleware.ts` cannot tell them apart.

One thing lives in the Supabase dashboard, not in this repo: the **Confirm
signup** mail template has to show `{{ .Token }}`. The stock template only has
`{{ .ConfirmationURL }}`, which is a link, so a project left on the stock
template sends a mail with no code in it and screen 2 has nothing to take.
Project Settings, Authentication, Email Templates, Confirm signup. The Magic
Link template is the one the email link uses and stays as it is.

If a project has "Confirm email" switched off, `signUp` returns a session
straight away. `signUpWithPassword` notices that and sends the person in rather
than parking them on a code screen for a mail that was never sent.

## Sync, and who wins

Signing in with an email link turns sync on. Local stays the source of truth. On
opening the guide list the app pulls what changed in the cloud, then pushes what
changed here, comparing `updated_at` against a last-synced stamp kept beside the
guides.

When both sides changed, the local copy wins and is pushed up. There is no merge.
For one person using one phone at a time that never comes up, and when it does the
honest answer is that the other edit is gone.

Saving a guide writes to the device first. The push to the cloud happens after, and
a failed push never undoes the save.

## Why the details block stays on the device

The name, date of birth, address and helper number are personal. They are never
sent to the cloud, and the shared page never asks for them. That is why a shared
guide can be opened by anyone without leaking anything about the person it was made
for. It is also why a paste step in a shared guide shows its instruction but no
value to copy.

## Sharing, and why the database decides

A guide can be published, which gives it a short link at `/g/<id>`. Unpublishing
closes it for everyone at the next load, because the page only reads rows where
`published` is true.

The rule that keeps private guides private lives in the database, as row level
security policies, not in the app. The app's own code is not a guard: anyone can
call the database API directly with the publishable key. So the database allows a
signed-in person to touch only rows they own, and allows anyone at all to read only
the rows marked published. The details table has no public policy at all.

## The ask box and Gemini

The ask box sends one question plus the step in front of her to `app/api/ask`, a
route handler that runs on the server beside the pages. That route holds the
Gemini key in the deployment's environment, calls Gemini, and returns two or three
short sentences in the language the guide is being read in. The key is never in
the app, never in the repo, and never sent to the phone: it is not a
`NEXT_PUBLIC_` variable, so it cannot end up in the browser bundle.

Nothing is asked until the person has read what leaves the phone and tapped
"Got it". What leaves is the question, the guide's name, the step number, the step
title, the step's line and the chosen language; the screenshot stays put.

When the route cannot answer it says so: no key set, the key refused, Gemini rate
limiting, and a slow answer each get their own short line in the box, so it never
sits there blank. The route also counts questions per address as a best-effort
brake on a burst, and the question itself is capped at 500 characters.

## What is not built

No recorded voice, so the device voice does the talking. No merge for conflicting
edits. No storage bucket, so screenshots travel inside the database row as data URLs
and a screenshot over 2 MB is not synced. No reset-password screen yet: a forgotten password means asking for a link on the
sign-in screen and setting one from there, which is not built.
The browser checks I run live outside the repo today.

# quickyy

![quickyy: a guide, one step at a time](Docs/demo.gif)

Step-by-step phone guidance for older adults, in their own language.

A younger family member sets the steps up once. The older person then follows them on a phone screen: one step highlighted at a time, each one spoken out loud in the language they think in.

## What is in this build

Day 1 is the shell of the product.

- A phone frame component that renders a realistic handset on a dark page
- Three mock UPI screens inside it: enter amount, enter UPI PIN, payment success
- Navigation between the three screens
- A landing page that links into the demo

Day 2 is the guide engine. It does not care what the phone task is.

- `data/steps.json` holds everything: the language list, the default language,
  and the guides. A guide has an id, a title, the languages it is written in,
  and an ordered list of steps. Each step points at a screenshot in `public/`,
  marks the spot to look at as a percentage of that screenshot (`x`, `y` and an
  optional `radius`), and carries the short title and the spoken instruction
- Adding a language is a data change: add an entry to `languages` (code, button
  label, speech tag, and the line shown when the device has no such voice) and
  the text for it to each step
- Hinglish is written the way the family speaks: the line on screen is Roman,
  and each step also carries `spoken` in Devanagari, because a Hindi voice
  reading Roman letters says them with English sounds. The screen shows one
  string and the voice reads the other. A language whose voice reads the same
  script it is written in needs no `spoken` entry
- `components/guide/GuideSession.tsx` walks the guide: next, back, "Step 2 of 4",
  a finish state, mute, repeat, and a language button for every language in the
  data, one tap away
- `components/guide/HighlightOverlay.tsx` rings the marked spot and dims the
  rest of the screenshot. The ring is a percentage of the image, so it lands on
  the same place at any phone size. The pulse turns itself off under
  `prefers-reduced-motion`
- `hooks/useStepSpeech.ts` speaks each step with the browser's `speechSynthesis`
  using a voice for the chosen language only. No voice for that language means
  no speech and a plain line saying so, never a different language. A step can
  also carry `audio` per language, and a recorded file then replaces the device
  voice
- Nine sample guides ship: sending money with UPI, paying an electricity bill,
  a mobile recharge, booking a gas cylinder, a train ticket, downloading Aadhaar
  from the document wallet, a FASTag recharge, a doctor appointment, and a form
  filled with a name and an address. Each one
  has its own mock screens in `public/guides/`, drawn from a small screen
  template: a clear label, the real-looking number or amount, and one primary
  button. No bank or company branding anywhere. The first two are written in all
  six languages; the six newer ones carry Hinglish and English

Day 6 is the escape hatch: "Main atak gayi", the button for the moment the
guide is not enough.

- Every step carries a large "Main atak gayi" button. It asks once, in plain
  Hinglish, whether to message the helper who set the guide up, and it never
  does anything without that yes
- On confirm it opens a `wa.me` link for the helper's number with a short
  message ready: the guide's name, the step number and title, the person's name
  and a plain request for help. There is no backend and no account: WhatsApp
  opens with the text in the box and she presses Send. The app says the message
  is ready, never that it was sent
- The helper's name and number are saved once in the guide's details, on this
  device only. Without a number the button says so plainly and points at the
  editor, with a note that the number never leaves the phone
- `lib/help-message.ts` holds the message, the Indian mobile number check and
  the wa.me link; `components/guide/HelpRequest.tsx` owns the asking, the
  opening and the honest wording

Day 5 is hands-free control: someone stuck on a step can say what they need.

- A microphone button on the guide screen turns on voice commands. It is off by
  default, and while it listens the panel says so and offers a big Stop
- The words it acts on are `phir se bolo` / `say that again` / `repeat`,
  `aage` / `next`, `peeche` / `back`, `ruko` / `stop` and `madad` / `help`.
  Matching is tolerant, so "phir se", "again" or "aagay" still land on the
  right command, and a phrase that is not a command never moves the step: the
  panel just says it did not understand and shows what it heard
- It uses the browser's own speech recognition in hi-IN, or en-IN when the
  guide is being read in English. A browser without recognition shows a plain
  line saying so, and every button keeps working
- `lib/voice-commands.ts` holds the words, the tolerant matcher and the lines;
  `hooks/useVoiceCommands.ts` owns the microphone, restarts the engine when it
  stops itself, and never leaves it running without the panel on screen

Day 4 is typing, so a guide can fill a form and not only point at buttons.

- A step is either a tap step, which rings a spot on the screenshot, or a type
  step, which asks for a value to be pasted into a field. A type step carries
  `type: "type"` and either `detail` (the key of a saved detail) or `value`
  (literal text)
- A guide can carry a `details` block: name, date of birth, address, and up to
  four of her own labelled values. They live in IndexedDB with the guide and
  never leave the device, except inside a guide file she chooses to export
- On a type step the runner shows the value in large type with a big Copy
  button and the Hinglish line that says to paste it, not type it. If the
  clipboard API is unavailable it selects the value on screen and says so,
  instead of claiming it copied
- A ninth sample guide, "Form mein naam aur address bharna", uses typing: it
  carries the name and address as details and two type steps that paste them

Day 3 is the editor, so a new task never needs a code change.

- `/create` is one screen: name the guide, add the screenshots in order, tap the
  screenshot to place the marker (drag to move it, a slider for the ring size),
  and write the line in each of the six languages. Hindi and English are the two
  that must be filled in; the rest can wait
- A saved guide lives in the browser, in IndexedDB: `guides` holds the guide
  (title, languages, steps, timestamps) and `screens` holds the screenshot blobs,
  so both survive a reload. Steps keep the exact shape the runner already reads,
  with the screenshot as a `screen:<id>` reference that becomes a blob URL while
  the guide is on screen
- Her guides show up in the same picker as the samples, marked "mine", and play
  through the same `GuideSession`. Edit and delete only touch her own copy; the
  two sample guides stay server-side in `data/steps.json`
- A step missing a language falls back to the English line, and to any language
  that was filled in, so a half-written guide never shows a blank step. For
  Hinglish the editor has two boxes, what she reads on screen and what the voice
  says, and the second one uses the first when left empty
- Export writes one JSON file with the screenshots inlined, and import reads it
  back on another device: a guide made on a laptop plays on the phone

Everything is dummy data. No payments, no bank, no backend.

## Run it

```bash
npm install
npm run dev
```

- Landing page: http://localhost:3000
- Phone demo: http://localhost:3000/demo
- Guided demo: http://localhost:3000/guide (two sample guides, six languages)
- Make a guide: http://localhost:3000/create

Production build:

```bash
npm run build
npm start
```

## How a step is wired

Each step carries a screenshot and a spot on it, as percentages of the picture
itself. The runner draws the picture with `object-contain`, works out the
picture's own box inside the phone screen, and puts the ring at that percentage,
so the ring lands in the same place at any screen size. The editor uses the same
maths: a pointer position becomes a percentage of the image's own box, which is
why a marker placed on a laptop rings the right spot on a phone.

## Cloud sync (optional)

With no environment variables the app runs exactly as before: every guide lives
in this browser's IndexedDB and nothing leaves the device. To sync guides
between devices, make a Supabase project, run `Docs/supabase-schema.sql` in its
SQL Editor, then put the project URL and the publishable key in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
```

Sign-in is an email magic link, no passwords. Without signing in, sync is off
and a plain line says so. The guide's details block (name, date of birth,
address) never syncs: it stays in this browser, which is what the app promises.

Only the publishable key belongs in the browser. A service role key must never
be put in `.env.local` or anywhere in this repo.

## The app's own language

The words around the guides (headings, buttons, the shared-guide messages) live
in `lib/ui-copy.ts`, in English and Hinglish. English is the default. The switch
in the header of every page sets the other one, and the choice is remembered in
this browser by `lib/ui-language.ts`. Guide text is separate: it comes from
`data/steps.json`, one line per language, and the language buttons under the
phone switch that.

A page or component reads the choice with `useUiLang()` and asks for a line with
`uiText(language, "key")`. Adding a line means adding the key to both
dictionaries in `lib/ui-copy.ts`; a key missing from one of them falls back to
English rather than showing a blank.

## The look

Paper, ink and one accent, with hard borders and offset shadows instead of blur
and glass. The colours are theme tokens in `app/globals.css` (`paper`,
`paper-2`, `ink`, `accent`, `accent-deep`, `butter`), so a page asks for
`bg-paper` or `text-ink` and never for a raw hex.

The one 3D moment is the hero phone: it leans towards the pointer and settles
flat when the pointer leaves (`HeroPhone` in `app/page.tsx`). Everything that
moves sits inside `prefers-reduced-motion: no-preference`, so a device that asks
for less motion gets a still page with no transitions.


## What comes next

- A shareable link so the guide opens on the parent's phone without a file
- Recording her own voice for a step instead of the device voice

## Stack

Next.js (App Router), TypeScript, Tailwind CSS.


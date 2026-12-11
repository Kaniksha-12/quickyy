# quickyy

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
- Two sample guides ship: sending money with UPI (screenshots of the three mock
  screens) and paying an electricity bill (placeholder screenshots). The engine
  treats both the same way

Everything is dummy data. No payments, no bank, no backend.

## Run it

```bash
npm install
npm run dev
```

- Landing page: http://localhost:3000
- Phone demo: http://localhost:3000/demo
- Guided demo: http://localhost:3000/guide (two sample guides, six languages)

Production build:

```bash
npm run build
npm start
```

## How the guide is wired

A step finds its target by the `data-guide-target` attribute on the mock
screen, so the guide data never has to know about CSS classes or element order.
The runner also drives which mock screen is showing, and tapping a real button
inside the phone moves the guide to the matching step.

## What comes next

- A setup view where the family member records the steps
- A shareable link so the guide opens on the parent's phone

## Stack

Next.js (App Router), TypeScript, Tailwind CSS.

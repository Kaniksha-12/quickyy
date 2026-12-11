# quickyy

Step-by-step phone guidance for older adults, in their own language.

A younger family member sets the steps up once. The older person then follows them on a phone screen: one step highlighted at a time, each one spoken out loud in the language they think in.

## What is in this build

Day 1 is the shell of the product.

- A phone frame component that renders a realistic handset on a dark page
- Three mock UPI screens inside it: enter amount, enter UPI PIN, payment success
- Navigation between the three screens
- A landing page that links into the demo

Day 2 is the guided walk through those screens.

- `data/steps.json` holds a guide: an id, a title, its languages, and an ordered
  list of steps. Each step names its screen, the element it points at, a short
  title and the instruction in Hindi and in English
- `components/guide/GuideRunner.tsx` walks the guide: next, back, "Step 2 of 5",
  and a finish state
- `components/guide/HighlightOverlay.tsx` rings the current target and dims the
  rest of the phone screen. The overlay takes no pointer events, so the target
  stays tappable. The pulse turns itself off under `prefers-reduced-motion`
- `hooks/useStepSpeech.ts` speaks each step with the browser's
  `speechSynthesis`: a Hindi voice (`hi-IN`) when the device has one, Indian
  English (`en-IN`) as the fallback, and a plain line in the UI when there is
  no usable voice at all
- Mute and Repeat buttons, and a Hindi / English toggle that changes both the
  words on screen and the words spoken

Everything is dummy data. No payments, no bank, no backend.

## Run it

```bash
npm install
npm run dev
```

- Landing page: http://localhost:3000
- Phone demo: http://localhost:3000/demo
- Guided demo: http://localhost:3000/guide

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

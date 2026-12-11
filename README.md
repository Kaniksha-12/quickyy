# quickyy

Step-by-step phone guidance for older adults, in their own language.

A younger family member sets the steps up once. The older person then follows them on a phone screen: one step highlighted at a time, each one spoken out loud in the language they think in.

## What is in this build

Day 1 is the shell of the product.

- A phone frame component that renders a realistic handset on a dark page
- Three mock UPI screens inside it: enter amount, enter UPI PIN, payment success
- Navigation between the three screens
- A landing page that links into the demo

Everything is dummy data. No payments, no bank, no backend.

## Run it

```bash
npm install
npm run dev
```

- Landing page: http://localhost:3000
- Phone demo: http://localhost:3000/demo

Production build:

```bash
npm run build
npm start
```

## What comes next

- Steps engine: each step carries a target on the screen and an instruction in Hindi and English
- Highlight overlay plus speech out loud through the browser voice
- A setup view where the family member records the steps
- A shareable link so the guide opens on the parent's phone

## Stack

Next.js (App Router), TypeScript, Tailwind CSS.

/**
 * The copy for the landing sections, kept out of the page so the page only has
 * to decide where things go. Each entry names a key in ui-copy, so the words
 * stay translatable and the order here is the order on screen.
 */
export type CardCopy = { title: string; body: string };

export const HOW_CARDS: CardCopy[] = [1, 2, 3].map((n) => ({
  title: `how.${n}.title`,
  body: `how.${n}.body`,
}));

/** Where the demo ring sits on a card's screen, as a share of the image. */
export type CardRing = { x: number; y: number; width: number };

/**
 * Three things the app does, each shown on a real guide screen rather than
 * described in a paragraph. The ring on the first one is the same ring the
 * guide draws, so the card shows the feature instead of talking about it.
 */
export type FeatureCardCopy = CardCopy & { image: string; ring?: CardRing };

export const FEATURE_CARDS: FeatureCardCopy[] = [
  {
    title: "what.1.title",
    body: "what.1.body",
    image: "/guides/upi/3-amount.png",
    ring: { x: 50, y: 69, width: 32 },
  },
  {
    title: "what.2.title",
    body: "what.2.body",
    image: "/guides/bill/5-amount.png",
  },
  {
    title: "what.3.title",
    body: "what.3.body",
    image: "/guides/form/2-name.png",
  },
];

/**
 * The three promises about safety: the mic stays off, the PIN step stands
 * alone, and the app never taps anything itself.
 */
export const TRUST_CARDS: CardCopy[] = [4, 5, 6].map((n) => ({
  title: `what.${n}.title`,
  body: `what.${n}.body`,
}));

export type StatCardCopy = { figure: string; body: string; source: string };

export const STAT_CARDS: StatCardCopy[] = [
  { figure: "55.3%", body: "why.stat1.body", source: "Nielsen Norman Group, 2013" },
  { figure: "77%", body: "why.stat2.body", source: "Pew Research Center, 2014" },
];

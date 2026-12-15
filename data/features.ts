/**
 * The copy for the three landing sections, kept out of the page so the page
 * only has to decide where things go. Each entry names a key in ui-copy, so the
 * words stay translatable and the order here is the order on screen.
 */
export type CardCopy = { title: string; body: string };

export const HOW_CARDS: CardCopy[] = [1, 2, 3].map((n) => ({
  title: `how.${n}.title`,
  body: `how.${n}.body`,
}));

export const FEATURE_CARDS: CardCopy[] = [1, 2, 3, 4, 5, 6].map((n) => ({
  title: `what.${n}.title`,
  body: `what.${n}.body`,
}));

export type StatCardCopy = { figure: string; body: string; source: string };

export const STAT_CARDS: StatCardCopy[] = [
  { figure: "55.3%", body: "why.stat1.body", source: "Nielsen Norman Group, 2013" },
  { figure: "77%", body: "why.stat2.body", source: "Pew Research Center, 2014" },
];

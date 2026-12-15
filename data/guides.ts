import { getGuides } from "@/lib/guides";

/**
 * The landing grid shows a guide's name and how many steps it has, nothing
 * else, so it gets its own small list instead of the whole guide object. The
 * guides themselves still come from data/steps.json through lib/guides.
 */
export type GuideCardData = {
  id: string;
  title: Record<string, string>;
  steps: number;
};

export const GUIDE_CARDS: GuideCardData[] = getGuides().map((guide) => ({
  id: guide.id,
  title: guide.title,
  steps: guide.steps.length,
}));

import { nowIso } from "@/lib/dates";
import {
  SCREEN_PREFIX,
  getScreen,
  getStoredGuide,
  newId,
  putScreen,
  saveStoredGuide,
  type StoredGuide,
} from "@/lib/local-guides";
import type { GuideStep } from "@/lib/guides";

/** What an exported guide file looks like. Screenshots travel inside it. */
export type GuideFile = {
  format: string;
  version: number;
  exportedAt: string;
  guide: StoredGuide;
  screens: Record<string, string>;
};

const FORMAT = "quickyy.guide";

export function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  return response.blob();
}

/** Reads one stored guide and its screenshots into a single JSON file body. */
export async function exportGuideFile(id: string): Promise<{ filename: string; json: string }> {
  const guide = await getStoredGuide(id);
  if (!guide) throw new Error("That guide is not on this device any more.");

  const screens: Record<string, string> = {};

  for (const step of guide.steps) {
    if (!step.image.startsWith(SCREEN_PREFIX)) continue;

    const screenId = step.image.slice(SCREEN_PREFIX.length);
    const blob = await getScreen(screenId);
    if (blob) screens[screenId] = await readAsDataUrl(blob);
  }

  const payload: GuideFile = {
    format: FORMAT,
    version: 1,
    exportedAt: nowIso(),
    guide,
    screens,
  };

  const name = Object.values(guide.title)[0] ?? "guide";
  const slug =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "guide";

  return { filename: `${slug}.quickyy.json`, json: JSON.stringify(payload, null, 2) };
}

export function downloadJson(filename: string, json: string): void {
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Stores a guide file as a new guide here, screenshots and all. */
export async function importGuideFile(text: string): Promise<string> {
  let payload: GuideFile;

  try {
    payload = JSON.parse(text) as GuideFile;
  } catch {
    throw new Error("That file is not a quickyy guide.");
  }

  if (!payload || payload.format !== FORMAT || !payload.guide || !Array.isArray(payload.guide.steps)) {
    throw new Error("That file is not a quickyy guide.");
  }

  const screens = payload.screens ?? {};
  const steps: GuideStep[] = [];

  for (const step of payload.guide.steps) {
    if (!step.image.startsWith(SCREEN_PREFIX)) {
      steps.push(step);
      continue;
    }

    const dataUrl = screens[step.image.slice(SCREEN_PREFIX.length)];
    if (!dataUrl) continue;

    const screenId = newId("screen");
    await putScreen(screenId, await dataUrlToBlob(dataUrl));
    steps.push({ ...step, image: `${SCREEN_PREFIX}${screenId}` });
  }

  if (steps.length === 0) throw new Error("That file has no screenshots in it.");

  const now = nowIso();
  const id = newId("guide");

  await saveStoredGuide({
    id,
    title: payload.guide.title ?? { hi: "Imported guide" },
    languages: payload.guide.languages ?? ["hi", "en"],
    steps,
    createdAt: now,
    updatedAt: now,
  });

  return id;
}


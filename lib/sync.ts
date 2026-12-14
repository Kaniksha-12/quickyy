import { timeOf } from "@/lib/dates";
import type { GuideStep } from "@/lib/guides";
import { dataUrlToBlob, readAsDataUrl } from "@/lib/guide-transfer";
import {
  MAX_INLINE_SCREEN_BYTES,
  downloadScreen,
  isStoredScreen,
  pathOf,
  storagePathFor,
  uploadScreen,
} from "@/lib/screens";
import {
  SCREEN_PREFIX,
  getScreen,
  getStoredGuide,
  listStoredGuides,
  putScreen,
  saveStoredGuide,
  type StoredGuide,
} from "@/lib/local-guides";
import { mirrorSession, SYNC_CONFIGURED, supabase } from "@/lib/supabase/client";

/** When each guide last agreed with the cloud, kept next to the guides. */
const LAST_SYNC_KEY = "quickyy:sync:last-synced";

/** Told to the guide list after a pull, so it can show what arrived. */
export const SYNCED_EVENT = "quickyy:synced";

export type SyncOutcome = {
  status: "off" | "signed-out" | "done" | "failed";
  pulled: number;
  pushed: number;
  /** Guides that could not be pushed, with the reason. */
  skipped: string[];
  message: string;
};

const OFF: SyncOutcome = {
  status: "off",
  pulled: 0,
  pushed: 0,
  skipped: [],
  message: "Sync is off. Guides stay on this device only.",
};

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

function readLastSynced(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(LAST_SYNC_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function writeLastSynced(map: Record<string, string>): void {
  try {
    window.localStorage.setItem(LAST_SYNC_KEY, JSON.stringify(map));
  } catch {
    // Private mode, or storage full. The guides themselves are still on disk.
  }
}

function markSynced(id: string, iso: string): void {
  const map = readLastSynced();
  map[id] = iso;
  writeLastSynced(map);
}

function forgetSynced(id: string): void {
  const map = readLastSynced();
  delete map[id];
  writeLastSynced(map);
}

export type StepRow = {
  guide_id: string;
  id: string;
  position: number;
  type: string;
  title: Record<string, string> | null;
  instruction: Record<string, string> | null;
  spoken: Record<string, string> | null;
  audio: Record<string, string> | null;
  image: string;
  detail_key: string | null;
  value: string | null;
  target: { x?: number; y?: number; radius?: number } | null;
};

type GuideRow = {
  id: string;
  title: Record<string, string> | null;
  languages: string[] | null;
  created_at: string | null;
  updated_at: string | null;
};

function filled(map: Record<string, string> | null | undefined): Record<string, string> | undefined {
  if (!map) return undefined;
  const kept = Object.entries(map).filter(([, value]) => typeof value === "string" && value.trim().length > 0);
  return kept.length > 0 ? Object.fromEntries(kept) : undefined;
}

/**
 * The cloud row for one local step. A small screenshot travels inside the row
 * as a data URL; anything bigger goes to the bucket, because a row that size is
 * slow to write and Postgres has no business holding a photograph.
 */
async function stepRow(
  guideId: string,
  owner: string,
  step: GuideStep,
  position: number,
): Promise<StepRow> {
  let image = step.image;

  if (image.startsWith(SCREEN_PREFIX)) {
    const blob = await getScreen(image.slice(SCREEN_PREFIX.length));
    if (!blob) throw new Error("A screenshot for this guide is not on this device.");

    image =
      blob.size > MAX_INLINE_SCREEN_BYTES
        ? await uploadScreen(storagePathFor(owner, guideId, step.id), blob)
        : await readAsDataUrl(blob);
  }

  return {
    guide_id: guideId,
    id: step.id,
    position,
    type: step.type === "type" ? "type" : "tap",
    title: step.title ?? {},
    instruction: step.instruction ?? {},
    spoken: filled(step.spoken) ?? {},
    audio: filled(step.audio) ?? {},
    image,
    detail_key: step.detail ?? null,
    value: step.value ?? null,
    target: step.target ? { x: step.target.x, y: step.target.y, radius: step.target.radius } : null,
  };
}

/** Sends one guide up, replacing what the cloud has for it. Throws on failure. */
export async function pushGuide(guide: StoredGuide): Promise<void> {
  const client = supabase();
  if (!client) return;

  // The owner's id is the first folder of every screenshot in the bucket, so
  // the storage policies can be one line each.
  const { data: session } = await client.auth.getSession();
  const owner = session.session?.user.id ?? "";
  if (!owner) throw new Error("Sign in first to sync a guide.");

  const rows: StepRow[] = [];
  for (const [position, step] of guide.steps.entries()) {
    rows.push(await stepRow(guide.id, owner, step, position));
  }

  const { error: guideError } = await client.from("guides").upsert({
    id: guide.id,
    title: guide.title,
    languages: guide.languages,
    created_at: guide.createdAt,
    updated_at: guide.updatedAt,
  });
  if (guideError) throw new Error(guideError.message);

  if (rows.length > 0) {
    const { error: stepError } = await client.from("guide_steps").upsert(rows);
    if (stepError) throw new Error(stepError.message);
  }

  const keep = rows.map((row) => row.id);
  const prune = client.from("guide_steps").delete().eq("guide_id", guide.id);
  const { error: pruneError } =
    keep.length === 0
      ? await prune
      : await prune.not("id", "in", `(${keep.map((id) => `"${id.replace(/"/g, "")}"`).join(",")})`);
  if (pruneError) throw new Error(pruneError.message);

  markSynced(guide.id, guide.updatedAt);
}

export function stepsFromRows(rows: StepRow[]): GuideStep[] {
  return rows
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((row) => {
      const marked =
        row.target && typeof row.target.x === "number" && typeof row.target.y === "number"
          ? {
              x: row.target.x,
              y: row.target.y,
              ...(typeof row.target.radius === "number" ? { radius: row.target.radius } : {}),
            }
          : null;
      return {
        id: row.id,
        image: row.image,
        ...(marked ? { target: marked } : {}),
        title: row.title ?? {},
        instruction: row.instruction ?? {},
        ...(filled(row.spoken) ? { spoken: filled(row.spoken) } : {}),
        ...(filled(row.audio) ? { audio: filled(row.audio) } : {}),
        ...(row.type === "type" ? { type: "type" as const } : {}),
        ...(row.detail_key ? { detail: row.detail_key } : {}),
        ...(row.value ? { value: row.value } : {}),
      };
    });
}

/**
 * Puts a screenshot carried in the cloud row, or kept in the bucket, into this
 * device's store. Null means it could not be fetched, and the caller leaves
 * that guide alone until the next sync.
 */
async function localImage(guideId: string, row: StepRow): Promise<string | null> {
  const screenId = `${guideId}-${row.id}`;

  if (isStoredScreen(row.image)) {
    const blob = await downloadScreen(pathOf(row.image));
    if (!blob) return null;

    await putScreen(screenId, blob);
    return `${SCREEN_PREFIX}${screenId}`;
  }

  if (!row.image.startsWith("data:")) return row.image;

  await putScreen(screenId, await dataUrlToBlob(row.image));
  return `${SCREEN_PREFIX}${screenId}`;
}

/**
 * Brings down every guide that changed in the cloud and this device has not
 * touched since. Local wins when both sides moved, so nothing made here is lost.
 */
export async function pullGuides(): Promise<number> {
  const client = supabase();
  if (!client) return 0;

  const { data: guides, error } = await client
    .from("guides")
    .select("id, title, languages, created_at, updated_at")
    .order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);

  const rows = (guides ?? []) as GuideRow[];
  if (rows.length === 0) return 0;

  const { data: steps, error: stepError } = await client
    .from("guide_steps")
    .select("guide_id, id, position, type, title, instruction, spoken, audio, image, detail_key, value, target")
    .in("guide_id", rows.map((row) => row.id))
    .order("position", { ascending: true });
  if (stepError) throw new Error(stepError.message);

  const allSteps = (steps ?? []) as StepRow[];
  const lastSynced = readLastSynced();
  let applied = 0;

  for (const row of rows) {
    const local = await getStoredGuide(row.id);
    const last = timeOf(lastSynced[row.id]);
    const localChanged = !local || timeOf(local.updatedAt) > last;
    const cloudChanged = timeOf(row.updated_at) > last;

    if (local && !(cloudChanged && !localChanged)) continue;

    const mine: StepRow[] = [];
    let picturesMissing = false;

    for (const step of allSteps) {
      if (step.guide_id !== row.id) continue;

      const image = await localImage(row.id, step);
      if (!image) {
        picturesMissing = true;
        break;
      }

      mine.push({ ...step, image });
    }

    // A screenshot that would not come down is not worth half a guide here.
    // The local copy stays as it is and the next sync tries again.
    if (picturesMissing) continue;

    await saveStoredGuide({
      id: row.id,
      title: row.title ?? {},
      languages: row.languages ?? Object.keys(row.title ?? {}),
      steps: stepsFromRows(mine),
      // The details block never leaves the device, so a pull keeps what is here.
      details: local?.details ?? [],
      createdAt: row.created_at ?? new Date().toISOString(),
      updatedAt: row.updated_at ?? new Date().toISOString(),
    });

    markSynced(row.id, row.updated_at ?? "");
    applied += 1;
  }

  return applied;
}

/** One full pass: pull what changed, then push what changed here. */
export async function syncNow(): Promise<SyncOutcome> {
  if (!SYNC_CONFIGURED) return OFF;

  const client = supabase();
  if (!client) return OFF;

  const { data } = await client.auth.getSession();
  if (!data.session) {
    return {
      status: "signed-out",
      pulled: 0,
      pushed: 0,
      skipped: [],
      message: "Sync is off. Sign in to get your guides on another device.",
    };
  }

  let pulled = 0;
  try {
    pulled = await pullGuides();
  } catch (error) {
    // The person gets a plain line; the reason is for whoever is debugging.
    console.warn("quickyy sync: could not reach the cloud", error);
    return {
      status: "failed",
      pulled: 0,
      pushed: 0,
      skipped: [],
      message: "Nothing came from the cloud. Guides are safe on this device.",
    };
  }

  const skipped: string[] = [];
  let pushed = 0;
  const lastSynced = readLastSynced();

  for (const guide of await listStoredGuides()) {
    if (timeOf(guide.updatedAt) <= timeOf(lastSynced[guide.id])) continue;

    try {
      await pushGuide(guide);
      pushed += 1;
    } catch (error) {
      skipped.push(`${guide.id}: ${messageOf(error)}`);
    }
  }

  const message =
    pulled === 0 && pushed === 0
      ? "Everything is synced."
      : `${pulled > 0 ? `${pulled} guides came from the cloud. ` : ""}${pushed > 0 ? `${pushed} guides went to the cloud.` : ""}`.trim();

  return { status: "done", pulled, pushed, skipped, message };
}

/** After a save: the local copy is already written, this only updates the cloud. */
export async function pushAfterSave(id: string): Promise<void> {
  if (!SYNC_CONFIGURED) return;

  const client = supabase();
  if (!client) return;

  const { data } = await client.auth.getSession();
  if (!data.session) return;

  const guide = await getStoredGuide(id);
  if (!guide) return;

  try {
    await pushGuide(guide);
  } catch {
    // The guide is saved here. The next sync will try again.
  }
}

/** When a guide is deleted here, take it off the cloud too. */
export async function deleteRemote(id: string): Promise<void> {
  if (!SYNC_CONFIGURED) return;

  const client = supabase();
  if (!client) return;

  const { data } = await client.auth.getSession();
  if (!data.session) return;

  try {
    const { error } = await client.from("guides").delete().eq("id", id);
    if (!error) forgetSynced(id);
  } catch {
    // Offline: the row stays in the cloud and the next pull would bring it back.
  }
}

/**
 * Magic link only: no passwords anywhere in this app. The link comes back to
 * the sign-in page, which finishes the sign-in and then opens `next`.
 */
export async function signInWithEmail(email: string, next = "/create"): Promise<string> {
  const client = supabase();
  if (!client) throw new Error("Cloud sync is not set up in this build.");

  const wanted = next.startsWith("/") && !next.startsWith("//") ? next : "/create";

  const { error } = await client.auth.signInWithOtp({
    email,
    options: {
      // A page of its own, so the link never lands on the form that asks for
      // the email again. It finishes the sign-in and then opens `next`.
      emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(wanted)}`,
    },
  });
  if (error) throw new Error(error.message);

  return "The link is sent. Open your mail, tap the link, and sync turns on.";
}

/** Signs out, clears the cookies the server reads, and shows the way back in. */
export async function signOutNow(): Promise<void> {
  const client = supabase();
  if (!client) return;

  await client.auth.signOut();
  mirrorSession(null);

  if (typeof window !== "undefined") window.location.assign("/signin");
}


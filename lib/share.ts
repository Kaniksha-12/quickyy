import type { Guide, GuideStep } from "@/lib/guides";
import { DEFAULT_FINISH, getStoredGuide } from "@/lib/local-guides";
import { isStoredScreen, screenUrl } from "@/lib/screens";
import { SYNC_CONFIGURED, supabase } from "@/lib/supabase/client";
import { pushGuide, stepsFromRows, type StepRow } from "@/lib/sync";

/** The link that plays a published guide for anyone, signed in or not. */
export function shareLink(id: string): string {
  return `${window.location.origin}/g/${id}`;
}

/** Puts the guide in the cloud as it is now, then opens it to anyone with the link. */
export async function publishGuide(id: string): Promise<string> {
  const client = supabase();
  if (!SYNC_CONFIGURED || !client) {
    throw new Error("Sharing needs cloud sync to be set up.");
  }

  const { data } = await client.auth.getSession();
  if (!data.session) throw new Error("Sign in first to share a guide.");

  const guide = await getStoredGuide(id);
  if (!guide) throw new Error("That guide was not found on this device.");

  // The cloud copy has to be current before anyone opens the link.
  await pushGuide(guide);

  const { error } = await client.from("guides").update({ published: true }).eq("id", id);
  if (error) throw new Error(error.message);

  return shareLink(id);
}

/** Closes the link for everyone, straight away. */
export async function unpublishGuide(id: string): Promise<void> {
  const client = supabase();
  if (!SYNC_CONFIGURED || !client) throw new Error("Cloud sync is not set up.");

  const { data } = await client.auth.getSession();
  if (!data.session) throw new Error("Sign in first to close the link.");

  const { error } = await client.from("guides").update({ published: false }).eq("id", id);
  if (error) throw new Error(error.message);
}

/** Whether this guide can be read by anyone right now. */
export async function isPublished(id: string): Promise<boolean> {
  const client = supabase();
  if (!SYNC_CONFIGURED || !client) return false;

  const { data, error } = await client.from("guides").select("published").eq("id", id).limit(1);
  if (error) return false;

  return Boolean(data?.[0]?.published);
}

export type PublicGuideResult =
  | { kind: "off" }
  | { kind: "missing" }
  | { kind: "ready"; guide: Guide };

/**
 * Reads a published guide the way a stranger's phone would: no session, only
 * what the anon policy allows. The details block is never part of this.
 */
export async function fetchPublishedGuide(id: string): Promise<PublicGuideResult> {
  const client = supabase();
  if (!SYNC_CONFIGURED || !client) return { kind: "off" };

  const { data: rows, error } = await client
    .from("guides")
    .select("id, title, languages")
    .eq("id", id)
    .eq("published", true)
    .limit(1);

  if (error) throw new Error(error.message);

  const row = rows?.[0];
  if (!row) return { kind: "missing" };

  const { data: steps, error: stepError } = await client
    .from("guide_steps")
    .select("guide_id, id, position, type, title, instruction, spoken, audio, image, detail_key, value, target")
    .eq("guide_id", id)
    .order("position", { ascending: true });

  if (stepError) throw new Error(stepError.message);

  const guide: Guide = {
    id: row.id,
    title: row.title ?? {},
    languages: (row.languages as string[] | null) ?? Object.keys(row.title ?? {}),
    steps: stepsFromRows((steps ?? []) as StepRow[]),
    finish: DEFAULT_FINISH,
    // Nothing of the owner's own details travels with a shared guide.
    details: [],
  };

  return { kind: "ready", guide: await withScreenUrls(guide) };
}

/** One pixel, for a picture that would not come down. The step still plays. */
const NO_PICTURE =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/**
 * A screenshot over 2 MB lives in the bucket, not in its row, so a shared guide
 * has to fetch it before the runner can draw it. A picture this reader is not
 * allowed to see, or cannot reach, leaves the step on screen without it.
 */
async function withScreenUrls(guide: Guide): Promise<Guide> {
  const steps: GuideStep[] = [];

  for (const step of guide.steps) {
    if (!isStoredScreen(step.image)) {
      steps.push(step);
      continue;
    }

    const url = await screenUrl(step.image);
    steps.push({ ...step, image: url ?? NO_PICTURE });
  }

  return { ...guide, steps };
}



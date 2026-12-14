/**
 * Screenshots live on the phone. The cloud copy is the awkward part: a small
 * one travels inside its step row as a data URL, and anything over 2 MB goes
 * to a storage bucket instead, because a row that size is slow and Postgres
 * has no business holding a photograph.
 *
 * The bucket path starts with the owner's id, which is what the policies in
 * `Docs/supabase-schema.sql` key on: your own screenshots are yours, and a
 * screenshot of a published guide can be read by whoever opens that guide.
 */

import { supabase } from "@/lib/supabase/client";

/** A screenshot at or under this stays inside the step row. */
export const MAX_INLINE_SCREEN_BYTES = 2_000_000;

export const SCREEN_BUCKET = "quickyy-screens";

/** A step image that lives in the bucket is written this way in its row. */
export const STORAGE_PREFIX = "storage:";

/** True for a step image that has to be fetched from the bucket. */
export function isStoredScreen(image: string): boolean {
  return image.startsWith(STORAGE_PREFIX);
}

/** The bucket path for one screenshot: owner, then guide, then step. */
export function storagePathFor(ownerId: string, guideId: string, stepId: string): string {
  return `${ownerId}/${guideId}/${stepId}`;
}

/** The bucket path behind a `storage:` step image. */
export function pathOf(image: string): string {
  return image.slice(STORAGE_PREFIX.length);
}

/** Puts one screenshot in the bucket and returns what the step row keeps. */
export async function uploadScreen(path: string, blob: Blob): Promise<string> {
  const client = supabase();
  if (!client) throw new Error("Cloud sync is not set up.");

  const { error } = await client.storage
    .from(SCREEN_BUCKET)
    .upload(path, blob, { upsert: true, contentType: blob.type || "image/png" });

  if (error) throw new Error(error.message);

  return `${STORAGE_PREFIX}${path}`;
}

/** Reads one screenshot back. Null when it is not there, or not ours to read. */
export async function downloadScreen(path: string): Promise<Blob | null> {
  const client = supabase();
  if (!client) return null;

  const { data, error } = await client.storage.from(SCREEN_BUCKET).download(path);
  if (error || !data) return null;

  return data;
}

/** A screenshot from the bucket as a URL this render can show. */
export async function screenUrl(image: string): Promise<string | null> {
  const blob = await downloadScreen(pathOf(image));
  return blob ? URL.createObjectURL(blob) : null;
}

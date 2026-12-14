/**
 * Every "which copy is newer" question in the app comes through here.
 *
 * Stored stamps are ISO strings. A missing one, or one that will not parse,
 * counts as the oldest possible moment, so a broken stamp never wins a fight
 * against a real one and never makes the app think a guide changed.
 */

/** The current moment, written the way every stamp in the app is written. */
export function nowIso(): string {
  return new Date().toISOString();
}

/** Milliseconds for a stored stamp. Missing or unreadable is 0. */
export function timeOf(value: string | null | undefined): number {
  if (!value) return 0;

  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : 0;
}

/** True only when `value` is stamped strictly later than `since`. */
export function isAfter(
  value: string | null | undefined,
  since: string | null | undefined,
): boolean {
  return timeOf(value) > timeOf(since);
}

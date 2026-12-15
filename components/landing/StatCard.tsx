/**
 * One number in the "why it matters" pair. The figure and the source are facts,
 * so they stay as written; only the sentence around them is translated.
 */
export default function StatCard({
  figure,
  body,
  source,
}: {
  figure: string;
  body: string;
  source: string;
}) {
  return (
    <article className="hard-card-sm h-full p-6">
      <p className="font-display text-5xl tracking-tight text-accent">{figure}</p>
      <p className="mt-3 text-base leading-relaxed text-ink/80">{body}</p>
      <p className="mt-3 text-sm font-medium text-ink/60">{source}</p>
    </article>
  );
}

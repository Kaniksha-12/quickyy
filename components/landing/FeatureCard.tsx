/**
 * One card in the "what it does" grid. It takes the words already translated by
 * the page, so the card itself never has to know which language is on.
 */
export default function FeatureCard({ title, body }: { title: string; body: string }) {
  return (
    <article className="hard-card-sm hard-lift h-full p-5">
      <h3 className="flex items-start gap-2.5 text-lg font-bold text-ink">
        <span aria-hidden className="mt-1.5 h-4 w-1.5 shrink-0 rounded-full bg-accent" />
        {title}
      </h3>
      <p className="mt-2 text-base leading-relaxed text-ink/75">{body}</p>
    </article>
  );
}

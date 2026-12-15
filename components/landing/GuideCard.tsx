import Link from "next/link";

/**
 * One guide in the landing grid. It links by id only, so the guide page stays
 * the one place that decides how a guide runs.
 */
export default function GuideCard({
  id,
  title,
  stepsLabel,
  scriptLang,
}: {
  id: string;
  title: string;
  stepsLabel: string;
  scriptLang: string;
}) {
  return (
    <Link
      href={`/guide?guide=${id}`}
      className="hard-card-sm hard-lift flex h-full items-center justify-between gap-3 px-4 py-4"
    >
      <span lang={scriptLang} className="text-base font-bold text-ink">
        {title}
      </span>
      <span className="shrink-0 text-sm font-semibold text-ink/65">{stepsLabel}</span>
    </Link>
  );
}

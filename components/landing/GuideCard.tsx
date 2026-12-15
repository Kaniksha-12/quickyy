import Image from "next/image";
import Link from "next/link";

/**
 * One guide in the landing grid: the guide's own first screen as the picture,
 * so a visitor sees the thing before reading about it. It links by id only, so
 * the guide page stays the one place that decides how a guide runs.
 */
export default function GuideCard({
  id,
  title,
  stepsLabel,
  scriptLang,
  image,
  sampleLabel,
}: {
  id: string;
  title: string;
  stepsLabel: string;
  scriptLang: string;
  image: string;
  sampleLabel: string;
}) {
  return (
    <Link
      href={`/guide?guide=${id}`}
      className="hard-card-sm hard-lift flex h-full flex-col gap-3 p-3.5"
    >
      <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-[20px] border-2 border-ink/10 bg-paper-2">
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="(max-width: 640px) 45vw, 260px"
            className="object-cover object-top"
          />
        ) : null}
        <span className="absolute right-2 top-2 rounded-full border border-ink/15 bg-paper/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/60">
          {sampleLabel}
        </span>
      </span>
      <span lang={scriptLang} className="px-1 text-base font-bold leading-snug text-ink">
        {title}
      </span>
      <span className="px-1 pb-1 text-sm font-semibold text-ink/65">{stepsLabel}</span>
    </Link>
  );
}

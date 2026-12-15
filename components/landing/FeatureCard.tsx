import Image from "next/image";
import type { CardRing } from "@/data/features";

/**
 * One card in the "what it does" row: the guide screen that shows the feature,
 * with the same ring the guide draws when a ring is the point. The words are
 * already translated by the page, so the card never has to know the language.
 */
export default function FeatureCard({
  title,
  body,
  image,
  ring,
}: {
  title: string;
  body: string;
  image: string;
  ring?: CardRing;
}) {
  return (
    <article className="hard-card-sm hard-lift flex h-full flex-col gap-4 p-3.5">
      <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-[20px] border-2 border-ink/10 bg-paper-2">
        <Image
          src={image}
          alt=""
          fill
          sizes="(max-width: 640px) 45vw, 320px"
          className="object-cover object-top"
        />
        {ring ? (
          <span
            aria-hidden
            className="absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-accent bg-accent/20"
            style={{ left: `${ring.x}%`, top: `${ring.y}%`, width: `${ring.width}%` }}
          />
        ) : null}
      </span>
      <div className="px-1 pb-1">
        <h3 className="text-lg font-bold text-ink">{title}</h3>
        <p className="mt-1.5 text-base leading-relaxed text-ink/75">{body}</p>
      </div>
    </article>
  );
}

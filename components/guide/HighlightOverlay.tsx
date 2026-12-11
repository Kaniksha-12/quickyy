"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_RADIUS, type StepTarget } from "@/lib/guides";

type Ring = { left: number; top: number; size: number };

/**
 * Dims the screenshot and rings the spot the current step points at.
 * The target is a percentage of the image itself, so the ring stays on the
 * right spot whatever size the phone is drawn at.
 */
export default function HighlightOverlay({ target }: { target: StepTarget | null }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [ring, setRing] = useState<Ring | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const image = root?.parentElement?.querySelector<HTMLImageElement>("img[data-guide-image]");

    if (!root || !image || !target) {
      setRing(null);
      return;
    }

    let frame = 0;

    const measure = () => {
      const box = image.getBoundingClientRect();
      const naturalWidth = image.naturalWidth || box.width;
      const naturalHeight = image.naturalHeight || box.height;

      if (naturalWidth === 0 || naturalHeight === 0) {
        setRing(null);
        return;
      }

      // object-contain centres the picture, so work out the picture's own box.
      const scale = Math.min(box.width / naturalWidth, box.height / naturalHeight);
      const width = naturalWidth * scale;
      const height = naturalHeight * scale;
      const originLeft = box.left + (box.width - width) / 2;
      const originTop = box.top + (box.height - height) / 2;
      const radius = ((target.radius ?? DEFAULT_RADIUS) / 100) * width;

      const rootBox = root.getBoundingClientRect();
      setRing({
        left: originLeft + (target.x / 100) * width - radius - rootBox.left,
        top: originTop + (target.y / 100) * height - radius - rootBox.top,
        size: radius * 2,
      });
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    schedule();

    const observer = new ResizeObserver(schedule);
    observer.observe(image);
    if (root.parentElement) observer.observe(root.parentElement);
    image.addEventListener("load", schedule);
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      image.removeEventListener("load", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [target]);

  return (
    <div ref={rootRef} aria-hidden className="pointer-events-none absolute inset-0 z-40">
      {ring ? (
        <>
          <div
            data-guide-spotlight
            className="guide-spotlight"
            style={{ left: ring.left, top: ring.top, width: ring.size, height: ring.size }}
          />
          <div
            className="guide-pulse"
            style={{
              left: ring.left - 6,
              top: ring.top - 6,
              width: ring.size + 12,
              height: ring.size + 12,
            }}
          />
        </>
      ) : null}
    </div>
  );
}

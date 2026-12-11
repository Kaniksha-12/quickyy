"use client";

import { useEffect, useRef, useState } from "react";

type Box = { top: number; left: number; width: number; height: number };

/**
 * Dims the phone screen and rings the element the current step points at.
 * The overlay never takes pointer events, so the target still looks and
 * behaves like something you can tap.
 */
export default function HighlightOverlay({ targetId }: { targetId: string | null }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState<Box | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !targetId) {
      setBox(null);
      return;
    }

    const screen = root.closest("[data-phone-screen]");
    if (!screen) {
      setBox(null);
      return;
    }

    const target = screen.querySelector<HTMLElement>(`[data-guide-target="${targetId}"]`);

    if (!target) {
      setBox(null);
      if (process.env.NODE_ENV !== "production") {
        console.warn(`quickyy: no element carries data-guide-target="${targetId}"`);
      }
      return;
    }

    let frame = 0;

    const measure = () => {
      const screenBox = root.getBoundingClientRect();
      const targetBox = target.getBoundingClientRect();
      setBox({
        top: targetBox.top - screenBox.top,
        left: targetBox.left - screenBox.left,
        width: targetBox.width,
        height: targetBox.height,
      });
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    schedule();

    const observer = new ResizeObserver(schedule);
    observer.observe(screen);
    observer.observe(target);
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, true);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
    };
  }, [targetId]);

  return (
    <div ref={rootRef} aria-hidden className="pointer-events-none absolute inset-0 z-40">
      {box ? (
        <>
          <div
            data-guide-spotlight
            className="guide-spotlight"
            style={{ top: box.top, left: box.left, width: box.width, height: box.height }}
          />
          <div
            className="guide-pulse"
            style={{
              top: box.top - 6,
              left: box.left - 6,
              width: box.width + 12,
              height: box.height + 12,
            }}
          />
        </>
      ) : null}
    </div>
  );
}

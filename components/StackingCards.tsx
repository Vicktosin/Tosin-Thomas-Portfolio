"use client";

import React from "react";

import { cn } from "@/lib/utils";

type StackingCardsProps = {
  children: React.ReactNode;
  /** Where (px from the viewport top) the first card sticks; clears the header. */
  top?: number;
  /** Vertical offset (px) between stacked cards, so each one's edge peeks out. */
  offset?: number;
  /** How much each card shrinks per card stacked on top of it. */
  scaleStep?: number;
  className?: string;
};

/**
 * Cards stick near the top as you scroll, and each new card slides up over
 * the previous one; cards lower in the pile shrink slightly, like a deck.
 */
export default function StackingCards({
  children,
  top = 104,
  offset = 18,
  scaleStep = 0.05,
  className,
}: StackingCardsProps) {
  const items = React.Children.toArray(children);
  const count = items.length;
  const wrapperRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const innerRefs = React.useRef<(HTMLDivElement | null)[]>([]);

  React.useEffect(() => {
    const wrappers = wrapperRefs.current.slice(0, count);
    const inners = innerRefs.current.slice(0, count);
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let frame = 0;

    // A card taller than the space below its sticky spot would have its
    // bottom covered before it was ever seen, so stick it higher instead.
    const layout = () => {
      wrappers.forEach((wrapper, i) => {
        if (!wrapper) return;
        const desired = top + i * offset;
        const fit = window.innerHeight - wrapper.offsetHeight - 16;
        wrapper.style.top = `${Math.min(desired, fit)}px`;
      });
    };

    const update = () => {
      frame = 0;
      if (reduceMotion) return;
      const rects = wrappers.map((w) => w?.getBoundingClientRect());

      // How far each card has been covered by the one after it (0..1).
      const covered = rects.map((rect, i) => {
        const next = rects[i + 1];
        if (!rect || !next) return 0;
        const travel = Math.max(1, rect.height - offset);
        const overlap = rect.bottom - next.top;
        return Math.min(1, Math.max(0, overlap / travel));
      });

      // Depth = how many cards (fractionally) sit on top of this one.
      let depth = 0;
      for (let i = count - 1; i >= 0; i -= 1) {
        depth += covered[i];
        const inner = inners[i];
        if (inner) inner.style.transform = `scale(${1 - depth * scaleStep})`;
      }
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    const onResize = () => {
      layout();
      schedule();
    };

    layout();
    update();
    const resizeObserver = new ResizeObserver(onResize);
    wrappers.forEach((w) => w && resizeObserver.observe(w));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
    };
  }, [count, top, offset, scaleStep]);

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {items.map((child, i) => (
        <div
          key={i}
          ref={(el) => {
            wrapperRefs.current[i] = el;
          }}
          className="sticky"
          style={{ top: top + i * offset }}
        >
          <div
            ref={(el) => {
              innerRefs.current[i] = el;
            }}
            className="origin-top will-change-transform"
          >
            {child}
          </div>
        </div>
      ))}
    </div>
  );
}

"use client";

import React from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";

type ThemeToggleProps = {
  size?: "sm" | "md";
  className?: string;
};

const SIZES = {
  // track is knob + 8px tall; travel = track width - knob size - 2 * 4px inset
  sm: { track: "h-8 w-[60px]", knob: "h-6 w-6", knobPx: 24, travel: 28 },
  md: { track: "h-9 w-[72px]", knob: "h-7 w-7", knobPx: 28, travel: 36 },
};

// Sun rays: eight little bars spaced 45deg apart around the disc.
const SUN_RAYS = Array.from({ length: 8 }, (_, i) => i * 45);

const ThemeToggle = ({ size = "md", className }: ThemeToggleProps) => {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
  const isDark = mounted ? resolvedTheme === "dark" : true;
  const s = SIZES[size];

  // next-themes briefly disables all CSS transitions while it swaps the theme
  // (disableTransitionOnChange), so the switch's own visuals follow a beat
  // later; otherwise the sun would jump instead of rolling across.
  const [shownDark, setShownDark] = React.useState<boolean | null>(null);
  React.useEffect(() => {
    const id = window.setTimeout(() => setShownDark(isDark), 30);
    return () => window.clearTimeout(id);
  }, [isDark]);
  const night = shownDark ?? isDark;

  const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next = isDark ? "light" : "dark";

    const apply = () => {
      // Flip the class right away so the view transition snapshots the new
      // theme; next-themes then persists it and keeps React in sync.
      const root = document.documentElement;
      root.classList.toggle("dark", next === "dark");
      root.classList.toggle("light", next === "light");
      root.style.colorScheme = next;
      flushSync(() => setTheme(next));
    };

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (typeof document.startViewTransition !== "function" || reduceMotion) {
      apply();
      return;
    }

    // Reveal the new theme as a circle growing out of the toggle.
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = document.startViewTransition(apply);
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 750,
            easing: "cubic-bezier(0.65, 0, 0.35, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => undefined);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={toggle}
      className={cn(
        "group relative shrink-0 cursor-pointer overflow-hidden rounded-full shadow-[inset_0_2px_6px_rgba(0,0,0,0.3),0_4px_14px_rgba(0,0,0,0.15)] ring-1 transition-[box-shadow] duration-500 outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        night
          ? "ring-white/15 hover:shadow-[inset_0_2px_6px_rgba(0,0,0,0.3),0_0_18px_rgba(129,140,248,0.45)]"
          : "ring-black/10 hover:shadow-[inset_0_2px_6px_rgba(0,0,0,0.2),0_0_18px_rgba(251,191,36,0.6)]",
        s.track,
        className,
      )}
    >
      {/* Background: a plain colour that fades from day to night */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 transition-colors duration-700",
          night ? "bg-amber-400" : "bg-amber-600",
        )}
      />

      {/* Knob: a sun that rolls across and morphs into a crescent moon,
          drawn with plain CSS colour shapes */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute left-1 top-1 rounded-full transition-transform duration-700 ease-[cubic-bezier(0.68,-0.35,0.27,1.35)]",
          s.knob,
        )}
        style={{
          transform: `translateX(${night ? s.travel : 0}px) rotate(${night ? 360 : 0}deg)`,
        }}
      >
        <span
          className="absolute inset-0 transition-transform duration-300 group-hover:scale-110"
          style={{ "--k": `${s.knobPx}px` } as React.CSSProperties}
        >
          {/* Sun rays */}
          <span
            className="absolute inset-0 transition-[transform,opacity] duration-500 ease-out"
            style={{
              opacity: night ? 0 : 1,
              transform: night
                ? "rotate(-90deg) scale(0.4)"
                : "rotate(0deg) scale(1)",
            }}
          >
            {SUN_RAYS.map((angle) => (
              <span
                key={angle}
                className="absolute left-1/2 top-1/2 h-[calc(var(--k)*0.16)] w-[calc(var(--k)*0.09)] rounded-full bg-amber-500"
                style={{
                  transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(calc(var(--k) * -0.4))`,
                }}
              />
            ))}
          </span>

          {/* Disc: filled amber sun, or a crescent moon drawn by the inset
              shadow alone. Box-shadows interpolate, so one melts into the other. */}
          <span
            className="absolute inset-[8%] rounded-full transition-[transform,box-shadow] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]"
            style={{
              transform: night ? "scale(1)" : "scale(0.6)",
              boxShadow: night
                ? "inset calc(var(--k) * 0.24) calc(var(--k) * -0.2) 0 0 #e2e8f0, 0 0 calc(var(--k) * 0.35) calc(var(--k) * 0.04) rgba(199, 210, 254, 0.6)"
                : "inset 0 0 0 var(--k) #fbbf24, 0 0 calc(var(--k) * 0.45) calc(var(--k) * 0.12) rgba(251, 191, 36, 0.75)",
            }}
          />
        </span>
      </span>
    </button>
  );
};

export default ThemeToggle;

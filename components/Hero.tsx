"use client";

import React from "react";
import Link from "next/link";
import { ArrowDownRight, MapPin, Radio } from "lucide-react";
import { useTheme } from "next-themes";
import {
  siGit,
  siNextdotjs,
  siReact,
  siTailwindcss,
  siTypescript,
} from "simple-icons";
import BlockScatterImage from "./BlockScatterImage";
import ParticleImages from "./ParticleImages";

const techLogos = [siTypescript, siReact, siNextdotjs, siTailwindcss, siGit];

export default function Home() {
  const { resolvedTheme } = useTheme();

  return (
    <main className="relative flex-1 flex flex-col items-center justify-center overflow-x-clip px-6 py-6">
      <div aria-hidden="true" className="section-glow section-glow-hero" />

      <section className="relative mx-auto w-full max-w-6xl rounded-[32px] rounded-bl-[32px] rounded-br-[32px] border border-white/10 bg-black/10 shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur-md">
        <div className="relative flex flex-col items-center space-between gap-5 pt-10">
          <div className="relative z-10 max-w-2xl text-center lg:text-center">
            <p className="mb-4 text-sm uppercase tracking-[0.4em] text-orange-700 dark:text-orange-300">
              I&apos;m Tosin Thomas, a
            </p>
            <h1 className="text-5xl font-black leading-[0.95] sm:text-6xl lg:text-8xl">
              <span className="block bg-gradient-to-r from-orange-600 via-amber-500 to-slate-900 bg-clip-text leading-none text-transparent dark:from-orange-500 dark:via-yellow-400 dark:to-white">
                PRODUCT
              </span>
              <span
                className="hero-engineer block"
                style={{
                  color: "transparent",
                  WebkitTextFillColor: "transparent",
                }}
              >
                ENGINEER
              </span>
            </h1>
            <div className="relative z-30 mx-auto mt-7 flex max-w-xl flex-wrap items-center justify-center gap-2 text-left sm:gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-300 bg-orange-50 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-orange-900 shadow-[0_8px_20px_rgba(234,88,12,0.12)] dark:border-orange-400/30 dark:bg-orange-500/10 dark:text-orange-200 dark:shadow-[0_0_24px_rgba(255,140,0,0.12)]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-70 dark:bg-emerald-400" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <Radio className="h-3.5 w-3.5 text-orange-600 dark:text-current" />
                Now building
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 shadow-[0_8px_20px_rgba(15,23,42,0.08)] backdrop-blur-sm dark:border-white/10 dark:bg-white/5 dark:text-white/70">
                Interfaces that feel alive
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 shadow-[0_8px_20px_rgba(15,23,42,0.08)] dark:border-transparent dark:bg-transparent dark:text-white/45 dark:shadow-none">
                <MapPin className="h-3.5 w-3.5 text-orange-400" />
                Lagos, NG
                <ArrowDownRight className="ml-1 h-3.5 w-3.5 text-orange-400" />
              </div>
            </div>
          </div>
          <div className="relative z-0 mt-[-35px] flex w-full max-w-[420px] justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 hidden md:block"
            >
              {techLogos.map((logo, index) => {
                const positions = [
                  "left-[-120px] top-[-120px] -rotate-6",
                  "right-[-70px] top-18 rotate-6",
                  "left-[-70px] top-18 rotate-6",
                  "right-[-120px] top-[-120px] -rotate-6",
                  "hidden left-1/2 top-[-120px] -translate-x-1/2 rotate-3",
                ];

                return (
                  <div
                    key={logo.title}
                    className={`absolute ${positions[index]} flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-300 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.16)] backdrop-blur-xl transition-transform duration-300 hover:scale-110 motion-safe:animate-bounce dark:border-white/20 dark:bg-white/10 dark:shadow-[0_0_30px_rgba(255,255,255,0.12)]`}
                    // Negative delays start each logo mid-bounce, so they bob out of sync.
                    style={{ animationDelay: `${index * -0.25}s` }}
                  >
                    <svg
                      aria-label={logo.title}
                      className="h-7 w-7"
                      fill={`#${logo.hex}`}
                      role="img"
                      viewBox="0 0 24 24"
                    >
                      <path d={logo.path} />
                    </svg>
                  </div>
                );
              })}
            </div>
            <div className="hidden pointer-events-none absolute left-[-3/4] top-0.45 z-0 w-[min(320px,calc(100vw-3rem))] -translate-x-1/2 -translate-y-1/4 ">
              <div className="flex flex-col items-center gap-6 rounded-[28px] border border-white/10 bg-black/30 p-6 shadow-2xl backdrop-blur-lg">
                <div className="w-full rounded-3xl bg-slate-900/95 p-5 text-left shadow-inner shadow-black/20">
                  <div className="mb-4 flex items-center gap-2 text-[11px] uppercase tracking-[0.35em] text-slate-500">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                    <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    <span>code.js</span>
                  </div>
                  <pre className="overflow-x-auto text-sm leading-6 text-slate-200">
                    <code>
                      <span className="text-orange-400">function</span>{" "}
                      greet(name) {"{"}
                      <br />
                      <span className="pl-4 text-slate-100">return </span>
                      <span className="text-emerald-300">
                        `Hello ${"{"}name{"}"}`
                      </span>
                      ;
                      <br />
                      <span className="pl-4 text-slate-100">
                        Welcome to coding.
                      </span>
                      <br />
                      {"}"}
                      <br />
                      greet(
                      <span className="text-sky-300">&quot;Thomas&quot;</span>);
                    </code>
                  </pre>
                </div>
              </div>
            </div>
            {resolvedTheme === "light" ? (
              <BlockScatterImage
                src="/mona.png"
                maxWidth={420}
                className="relative z-10 mx-auto"
              />
            ) : (
              <ParticleImages
                src="/mona.png"
                maxWidth={420}
                className="relative z-10 mx-auto"
                grain={0.0}
                edgeDust={0.5}
                shimmer={0.0}
              />
            )}
            <div className="absolute bottom-2 left-1/2 z-10 flex w-[calc(100%-1rem)] -translate-x-1/2 items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/95 p-1.5 shadow-[0_16px_35px_rgba(15,23,42,0.16)] sm:bottom-0 sm:w-full sm:gap-3 sm:p-2 dark:border-white/10 dark:bg-black dark:shadow-2xl">
              <Link
                href="/#"
                className="inline-flex min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-full bg-orange-500 px-3 py-2.5 text-xs font-semibold sm:px-6 sm:py-3 sm:text-sm text-slate-950 transition hover:bg-orange-400"
              >
                Download CV
              </Link>
              <Link
                href="/#"
                className="inline-flex min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-full border border-slate-900/10 bg-slate-900/5 px-3 py-2.5 text-xs font-semibold sm:px-6 sm:py-3 sm:text-sm text-slate-900 transition hover:bg-slate-900/10 dark:border-white/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
              >
                View Project
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

import { Code2, Globe2, Layers3, Palette, ArrowUpRight } from "lucide-react";
import {
  siCss,
  siFigma,
  siGit,
  siHtml5,
  siNextdotjs,
  siPhp,
  siReact,
  siTailwindcss,
  siTypescript,
  siWordpress,
} from "simple-icons";

import StackingCards from "@/components/StackingCards";

const services = [
  {
    number: "01",
    title: "Fullstack development",
    description:
      "End-to-end products with thoughtful interfaces, dependable APIs, and the structure to grow without slowing down.",
    icon: Layers3,
    accent: "orange",
    skills: [siNextdotjs, siReact, siTypescript, siGit],
  },
  {
    number: "02",
    title: "Frontend development",
    description:
      "Fast, responsive experiences that turn complex ideas into clear, tactile interfaces people enjoy using.",
    icon: Code2,
    accent: "blue",
    skills: [siReact, siTypescript, siTailwindcss, siCss],
  },
  {
    number: "03",
    title: "WordPress development",
    description:
      "Flexible, easy-to-manage websites with custom themes, polished content systems, and a strong performance baseline.",
    icon: Globe2,
    accent: "emerald",
    skills: [siWordpress, siPhp, siHtml5, siCss],
  },
  {
    number: "04",
    title: "UI design",
    description:
      "Visual systems that give a product rhythm, hierarchy, and personality from the first wireframe to the final detail.",
    icon: Palette,
    accent: "pink",
    skills: [siFigma, siHtml5, siCss, siTailwindcss],
  },
];

const accentStyles = {
  orange: {
    line: "bg-orange-500",
    icon: "bg-orange-500/15 text-orange-600 dark:text-orange-300",
    number: "text-orange-600 dark:text-orange-300",
  },
  blue: {
    line: "bg-sky-500",
    icon: "bg-sky-500/15 text-sky-600 dark:text-sky-300",
    number: "text-sky-600 dark:text-sky-300",
  },
  emerald: {
    line: "bg-emerald-500",
    icon: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
    number: "text-emerald-600 dark:text-emerald-300",
  },
  pink: {
    line: "bg-pink-500",
    icon: "bg-pink-500/15 text-pink-600 dark:text-pink-300",
    number: "text-pink-600 dark:text-pink-300",
  },
} as const;

export default function WhatIDo() {
  return (
    <section
      id="about"
      className="relative w-full overflow-x-clip bg-[rgba(255,255,255,0)] px-6 py-20 sm:py-28 dark:bg-transparent"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col gap-5 md:mb-14 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.35em] text-orange-800 dark:text-orange-300">
              The workbench
            </p>
            <h2 className="max-w-2xl text-4xl font-black tracking-tight text-black dark:text-white sm:text-6xl">
              What I do
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-black dark:text-white/55">
            A mix of strategy, design, and code shaped around the people who
            will use what I build.
          </p>
        </div>

        <StackingCards>
          {services.map((service) => {
            const Icon = service.icon;
            const colors =
              accentStyles[service.accent as keyof typeof accentStyles];

            return (
              <article
                key={service.number}
                className="group relative overflow-hidden rounded-[28px] border border-orange-950/10 bg-white shadow-[0_-8px_30px_rgba(120,53,15,0.08),0_16px_50px_rgba(120,53,15,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/25 hover:shadow-[0_22px_60px_rgba(120,53,15,0.14)] dark:border-white/10 dark:bg-[#161618] dark:shadow-[0_-12px_40px_rgba(0,0,0,0.35)] dark:hover:border-white/20 dark:hover:shadow-[0_22px_60px_rgba(0,0,0,0.3)]"
              >
                <div
                  className={`absolute inset-y-0 left-0 w-1 ${colors.line}`}
                />
                <div className="grid gap-8 p-6 pl-8 sm:p-8 sm:pl-10 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.8fr)] lg:items-center lg:gap-12 lg:p-10">
                  <div className="flex gap-5">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${colors.icon}`}
                    >
                      <Icon className="h-6 w-6" strokeWidth={1.8} />
                    </div>
                    <div>
                      <div className="mb-3 flex items-center gap-3">
                        <span
                          className={`text-xs font-bold tracking-[0.25em] ${colors.number}`}
                        >
                          {service.number}
                        </span>
                        <span className="h-px w-8 bg-orange-200 dark:bg-white/20" />
                      </div>
                      <h3 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                        {service.title}
                      </h3>
                      <p className="mt-3 max-w-xl text-sm leading-6 text-slate-700 dark:text-white/55">
                        {service.description}
                      </p>
                    </div>
                  </div>

                  <div className="relative rounded-2xl border border-orange-950/10 bg-orange-50/75 p-4 shadow-inner shadow-orange-900/[0.03] dark:border-white/10 dark:bg-black/15 dark:shadow-none">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-600 dark:text-white/40">
                        Built with
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-orange-500 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 dark:text-white/40" />
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      {service.skills.map((skill) => (
                        <div
                          key={skill.title}
                          className="flex aspect-square items-center justify-center rounded-xl border border-orange-950/10 bg-white shadow-[0_5px_14px_rgba(120,53,15,0.06)] transition-transform duration-300 group-hover:scale-[1.03] dark:border-white/10 dark:bg-white/[0.06] dark:shadow-none"
                          title={skill.title}
                        >
                          <svg
                            aria-label={skill.title}
                            className="h-6 w-6 sm:h-7 sm:w-7"
                            fill={`#${skill.hex}`}
                            role="img"
                            viewBox="0 0 24 24"
                          >
                            <path d={skill.path} />
                          </svg>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </StackingCards>
      </div>
    </section>
  );
}

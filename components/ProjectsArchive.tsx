"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Code2,
  Layers3,
  Sparkles,
  WandSparkles,
} from "lucide-react";

type Category = "All" | "Frontend" | "Fullstack" | "WordPress" | "Design";
type Accent = "orange" | "blue" | "green" | "pink";
type Visual =
  "dashboard" | "editorial" | "commerce" | "studio" | "metrics" | "booking";

type Project = {
  title: string;
  category: Exclude<Category, "All">;
  year: string;
  number: string;
  summary: string;
  tags: string[];
  accent: Accent;
  visual: Visual;
};

const projects: Project[] = [
  {
    title: "Aster Finance",
    category: "Frontend",
    year: "2025",
    number: "01",
    summary:
      "A calmer way to understand money, built around clear decisions instead of noisy dashboards.",
    tags: ["React", "TypeScript", "Product UI"],
    accent: "orange",
    visual: "dashboard",
  },
  {
    title: "Mona Journal",
    category: "Design",
    year: "2025",
    number: "02",
    summary:
      "A tactile editorial space for ideas, references, and the small details worth keeping.",
    tags: ["Figma", "Art direction", "UI system"],
    accent: "pink",
    visual: "editorial",
  },
  {
    title: "Common Goods",
    category: "Fullstack",
    year: "2024",
    number: "03",
    summary:
      "A considered storefront that makes independent objects feel as good online as they do in hand.",
    tags: ["Next.js", "Commerce", "API"],
    accent: "blue",
    visual: "commerce",
  },
  {
    title: "Studio No. 8",
    category: "WordPress",
    year: "2024",
    number: "04",
    summary:
      "A flexible publishing system for a creative studio with a lot to say and no time to wrestle a CMS.",
    tags: ["WordPress", "PHP", "CMS"],
    accent: "green",
    visual: "studio",
  },
  {
    title: "Signal Report",
    category: "Fullstack",
    year: "2023",
    number: "05",
    summary:
      "A live reporting tool that turns scattered updates into a confident view of what is moving.",
    tags: ["React", "Data viz", "Postgres"],
    accent: "orange",
    visual: "metrics",
  },
  {
    title: "The Good Table",
    category: "WordPress",
    year: "2023",
    number: "06",
    summary:
      "A warm, quick booking experience for a neighborhood restaurant with a loyal following.",
    tags: ["WordPress", "UX", "Performance"],
    accent: "blue",
    visual: "booking",
  },
];

const categories: Category[] = [
  "All",
  "Frontend",
  "Fullstack",
  "WordPress",
  "Design",
];
const accentClasses: Record<Accent, string> = {
  orange: "bg-orange-500 text-slate-950",
  blue: "bg-sky-400 text-slate-950",
  green: "bg-emerald-400 text-slate-950",
  pink: "bg-pink-400 text-slate-950",
};

function projectSlug(title: string) {
  return title.toLowerCase().replaceAll(" ", "-").replaceAll(".", "");
}

function ProjectVisual({ project }: { project: Project }) {
  if (project.visual === "dashboard" || project.visual === "metrics") {
    return (
      <div className="relative h-full min-h-[260px] overflow-hidden bg-[#16181c] p-5 text-white sm:min-h-[320px]">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-orange-400/20 blur-3xl" />
        <div className="relative flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-white/45">
          <span>
            {project.visual === "dashboard" ? "Overview" : "Live report"}
          </span>
          <span className="flex items-center gap-1.5 text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> Live
          </span>
        </div>
        <div className="relative mt-10 flex items-end gap-2 border-b border-white/15 pb-2">
          {[38, 62, 48, 75, 58, 86, 70, 94].map((height, index) => (
            <div
              key={height}
              className="flex-1 rounded-t-sm bg-gradient-to-t from-orange-500 to-yellow-300"
              style={{
                height: `${height}px`,
                opacity: index === 7 ? 1 : 0.5 + index * 0.06,
              }}
            />
          ))}
        </div>
        <div className="relative mt-4 flex items-end justify-between">
          <div>
            <p className="text-3xl font-semibold tracking-tight">₦84.2k</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/40">
              This month
            </p>
          </div>
          <span className="rounded-full bg-emerald-400/15 px-2 py-1 text-xs text-emerald-300">
            +18.4%
          </span>
        </div>
      </div>
    );
  }

  if (project.visual === "editorial" || project.visual === "studio") {
    return (
      <div className="relative h-full min-h-[260px] overflow-hidden bg-[#f1e9de] p-5 text-[#20201e] sm:min-h-[320px]">
        <div className="absolute -bottom-20 -right-8 h-52 w-52 rounded-full bg-pink-300/60 blur-2xl" />
        <div className="relative flex justify-between border-b border-[#20201e]/20 pb-3 text-[10px] uppercase tracking-[0.24em]">
          <span>
            {project.visual === "editorial"
              ? "Issue 08 / 2025"
              : "Creative practice"}
          </span>
          <span>TT—</span>
        </div>
        <div className="relative mt-10 max-w-[280px] font-serif text-5xl leading-[0.85] tracking-[-0.06em] sm:text-6xl">
          {project.visual === "editorial" ? (
            <>
              Notes
              <br />
              <em className="text-pink-500">on making</em>
            </>
          ) : (
            <>
              Make room
              <br />
              <em className="text-emerald-600">for ideas.</em>
            </>
          )}
        </div>
        <div className="relative mt-8 flex items-end justify-between text-xs">
          <span className="max-w-[150px] leading-4 opacity-60">
            A collection of things found, made, and almost forgotten.
          </span>
          <ArrowDownRight className="h-8 w-8" />
        </div>
      </div>
    );
  }

  if (project.visual === "commerce") {
    return (
      <div className="relative h-full min-h-[260px] overflow-hidden bg-[#d7e7ef] p-5 text-[#16262e] sm:min-h-[320px]">
        <div className="relative flex justify-between text-[10px] uppercase tracking-[0.24em]">
          <span>Common / Goods</span>
          <span>Cart (02)</span>
        </div>
        <div className="relative mx-auto mt-8 flex h-40 w-40 items-center justify-center rounded-full bg-[#f5b8a4] shadow-[20px_22px_0_#8ebbc8] sm:h-48 sm:w-48">
          <div className="h-24 w-20 rotate-12 rounded-[45%_45%_18%_18%] bg-[#e98768] shadow-[inset_-12px_-8px_0_rgba(130,50,30,0.12)]" />
          <span className="absolute bottom-5 text-[9px] uppercase tracking-[0.25em]">
            Object 02
          </span>
        </div>
        <div className="relative mt-6 flex items-end justify-between">
          <span className="text-lg font-semibold">Form / 02</span>
          <span className="text-sm">$148.00</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full min-h-[260px] overflow-hidden bg-[#172b38] p-5 text-white sm:min-h-[320px]">
      <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.2)_1px,transparent_1px)] [background-size:28px_28px]" />
      <div className="relative flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-white/50">
        <span>Good Table</span>
        <span>19:30</span>
      </div>
      <div className="relative mt-14 font-serif text-5xl leading-[0.88] tracking-[-0.05em]">
        Come hungry.
        <br />
        <em className="text-orange-300">Leave happy.</em>
      </div>
      <div className="relative mt-8 flex items-center justify-between border-t border-white/20 pt-3 text-xs text-white/60">
        <span>Reserve a table</span>
        <ArrowUpRight className="h-5 w-5 text-orange-300" />
      </div>
    </div>
  );
}

function ProjectCard({
  project,
  featured,
}: {
  project: Project;
  featured: boolean;
}) {
  const slug = projectSlug(project.title);

  return (
    <article
      id={slug}
      className={`group overflow-hidden rounded-[28px] border border-orange-950/10 bg-white/75 shadow-[0_18px_60px_rgba(120,53,15,0.08)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(120,53,15,0.16)] dark:border-white/10 dark:bg-white/[0.045] dark:shadow-[0_18px_60px_rgba(0,0,0,0.2)] ${featured ? "lg:col-span-2 lg:grid lg:grid-cols-[1.2fr_0.8fr]" : ""}`}
    >
      <div className={featured ? "lg:order-2" : ""}>
        <ProjectVisual project={project} />
      </div>
      <div className="flex flex-col justify-between p-6 sm:p-8">
        <div>
          <div className="mb-8 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500 dark:text-white/40">
            <span>
              {project.number} / {project.category}
            </span>
            <span>{project.year}</span>
          </div>
          <h2 className="text-3xl font-black tracking-[-0.04em] text-slate-950 dark:text-white sm:text-4xl">
            {project.title}
          </h2>
          <p className="mt-4 max-w-md text-sm leading-6 text-slate-600 dark:text-white/55">
            {project.summary}
          </p>
        </div>
        <div className="mt-10 flex items-end justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-900/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-600 dark:border-white/10 dark:text-white/50"
              >
                {tag}
              </span>
            ))}
          </div>
          <Link
            href={`#${slug}`}
            aria-label={`View ${project.title}`}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition group-hover:rotate-45 ${accentClasses[project.accent]}`}
          >
            <ArrowUpRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function ProjectsArchive() {
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const visibleProjects =
    activeCategory === "All"
      ? projects
      : projects.filter((project) => project.category === activeCategory);

  return (
    <main className="relative flex-1 overflow-hidden px-6 pb-24 pt-14 sm:pt-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_80%_0%,rgba(255,140,0,0.18),transparent_28%),radial-gradient(circle_at_10%_45%,rgba(56,189,248,0.12),transparent_24%)] dark:bg-[radial-gradient(circle_at_80%_0%,rgba(255,140,0,0.22),transparent_28%),radial-gradient(circle_at_10%_45%,rgba(56,189,248,0.1),transparent_24%)]"
      />
      <div className="mx-auto max-w-6xl">
        <div className="mb-14 flex flex-col gap-8 lg:mb-20 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.35em] text-orange-700 dark:text-orange-300">
              <Sparkles className="h-4 w-4" /> Selected work / 2023—25
            </div>
            <h1 className="max-w-4xl text-6xl font-black leading-[0.88] tracking-[-0.07em] text-slate-950 dark:text-white sm:text-8xl">
              Things I&apos;ve
              <br />
              <span className="text-orange-500">made real.</span>
            </h1>
          </div>
          <div className="max-w-xs border-l-2 border-orange-500 pl-5 text-sm leading-6 text-slate-600 dark:text-white/55">
            <WandSparkles className="mb-5 h-5 w-5 text-orange-500" />A living
            archive of frontend experiments, thoughtful products, and the work
            between the pixels.
          </div>
        </div>
        <div className="mb-10 flex flex-col gap-5 border-y border-slate-900/10 py-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-slate-500 dark:text-white/40">
            <Layers3 className="h-4 w-4" /> Browse the archive
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${activeCategory === category ? "bg-slate-950 text-white dark:bg-orange-500 dark:text-slate-950" : "text-slate-500 hover:bg-orange-500/10 hover:text-orange-700 dark:text-white/50 dark:hover:text-orange-300"}`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          {visibleProjects.map((project, index) => (
            <ProjectCard
              key={project.title}
              project={project}
              featured={index === 0 && activeCategory === "All"}
            />
          ))}
        </div>
        <div className="mt-20 flex flex-col items-start justify-between gap-5 border-t border-slate-900/10 pt-8 dark:border-white/10 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-500 dark:text-white/45">
            More work is always in progress.
          </p>
          <Link
            href="/#contact"
            className="group inline-flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white"
          >
            Start a project{" "}
            <Code2 className="h-4 w-4 text-orange-500 transition-transform group-hover:rotate-12" />
          </Link>
        </div>
      </div>
    </main>
  );
}

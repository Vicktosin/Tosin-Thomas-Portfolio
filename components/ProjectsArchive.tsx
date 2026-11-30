"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Layers3,
  Lock,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { siGithub } from "simple-icons";

import ProjectCover from "@/components/ProjectCover";
import ProjectMedia from "@/components/ProjectMedia";
import {
  filterProjects,
  isFilterKey,
  mainFilters,
  projectLabels,
  wordpressFilters,
  type Accent,
  type Project,
} from "@/lib/projects";

const accentClasses: Record<Accent, string> = {
  orange: "bg-orange-500 text-slate-950",
  blue: "bg-sky-400 text-slate-950",
  green: "bg-emerald-400 text-slate-950",
  pink: "bg-pink-400 text-slate-950",
};

function ProjectCard({
  project,
  number,
  featured,
}: {
  project: Project;
  number: number;
  featured: boolean;
}) {
  const href = `/projects/${project.slug}`;

  return (
    <article
      id={project.slug}
      className={`group relative overflow-hidden rounded-[28px] border border-orange-950/10 bg-white/75 shadow-[0_18px_60px_rgba(120,53,15,0.08)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(120,53,15,0.16)] dark:border-white/10 dark:bg-white/[0.045] dark:shadow-[0_18px_60px_rgba(0,0,0,0.2)] ${featured ? "lg:col-span-2 lg:grid lg:grid-cols-[1.2fr_0.8fr]" : ""}`}
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className={`block ${featured ? "lg:order-2" : ""}`}
      >
        {project.media ? (
          <ProjectMedia
            media={project.media}
            sizes={
              featured
                ? "(min-width: 1024px) 640px, 100vw"
                : "(min-width: 1024px) 560px, 100vw"
            }
          />
        ) : (
          <ProjectCover project={project} />
        )}
      </Link>
      <div className="flex flex-col justify-between p-6 sm:p-8">
        <div>
          <div className="mb-8 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500 dark:text-white/40">
            <span>
              {String(number).padStart(2, "0")} /{" "}
              {projectLabels(project).join(" · ")}
            </span>
            <span>{project.year}</span>
          </div>
          <h2 className="text-3xl font-black tracking-[-0.04em] text-slate-950 dark:text-white sm:text-4xl">
            <Link
              href={href}
              className="transition-colors hover:text-orange-600 dark:hover:text-orange-300"
            >
              {project.title}
            </Link>
          </h2>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-orange-700 dark:text-orange-300">
            {project.context}
          </p>
          <p className="mt-4 max-w-md text-sm leading-6 text-slate-600 dark:text-white/55">
            {project.summary}
          </p>
        </div>
        <div className="mt-10 flex flex-col gap-5">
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
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={href}
              className={`inline-flex h-11 items-center gap-2 rounded-full pl-5 pr-4 text-sm font-bold transition hover:brightness-110 ${accentClasses[project.accent]}`}
            >
              Read case study
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit the live ${project.title} site (opens in a new tab)`}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-slate-900/10 px-4 text-sm font-semibold text-slate-900 transition hover:border-orange-500 hover:text-orange-600 dark:border-white/15 dark:text-white dark:hover:border-orange-400 dark:hover:text-orange-300"
              >
                Live site <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View the ${project.title} source code on GitHub`}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-900/10 text-slate-900 transition hover:border-orange-500 hover:text-orange-600 dark:border-white/15 dark:text-white dark:hover:border-orange-400 dark:hover:text-orange-300"
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d={siGithub.path} />
                </svg>
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2 text-xs font-medium text-slate-500 dark:text-white/40">
                <Lock className="h-3.5 w-3.5" /> Code private
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ProjectsArchive({
  initialType = "",
}: {
  /** A filter key from lib/projects (e.g. "wordpress-plugins"), or "" for everything. */
  initialType?: string;
}) {
  const [activeKey, setActiveKey] = useState(
    isFilterKey(initialType) ? initialType : "",
  );
  const visibleProjects = filterProjects(activeKey);
  const inWordPress = activeKey.startsWith("wordpress");

  // Keep the filter in the address bar, so a link like
  // /projects?type=wordpress-plugins can be sent with a job application.
  const selectType = (key: string) => {
    setActiveKey(key);
    const url = key ? `/projects?type=${key}` : "/projects";
    window.history.replaceState(null, "", url);
  };

  const pillClass = (active: boolean) =>
    `rounded-full px-4 py-2 text-xs font-semibold transition ${active ? "bg-slate-950 text-white dark:bg-orange-500 dark:text-slate-950" : "text-slate-500 hover:bg-orange-500/10 hover:text-orange-700 dark:text-white/50 dark:hover:text-orange-300"}`;

  return (
    <main className="relative flex-1 overflow-x-clip px-6 pb-24 pt-14 sm:pt-20">
      <div aria-hidden="true" className="section-glow section-glow-projects" />
      <div className="mx-auto max-w-6xl">
        <div className="mb-14 flex flex-col gap-8 lg:mb-20 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.35em] text-orange-700 dark:text-orange-300">
              <Sparkles className="h-4 w-4" /> Selected work
            </div>
            <h1 className="max-w-4xl text-6xl font-black leading-[0.88] tracking-[-0.07em] text-slate-950 dark:text-white sm:text-8xl">
              Things I&apos;ve
              <br />
              <span className="text-orange-500">made real.</span>
            </h1>
          </div>
          <div className="max-w-xs border-l-2 border-orange-500 pl-5 text-sm leading-6 text-slate-600 dark:text-white/55">
            <WandSparkles className="mb-5 h-5 w-5 text-orange-500" />
            WordPress plugins and themes, full-stack products and front-end
            builds. Filter by the kind of work you&apos;re hiring for.
          </div>
        </div>
        <div className="mb-10 border-y border-slate-900/10 py-4 dark:border-white/10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-slate-500 dark:text-white/40">
              <Layers3 className="h-4 w-4" /> Browse the work
            </div>
            <div className="flex flex-wrap gap-2">
              {mainFilters.map((filter) => {
                const active =
                  filter.key === "wordpress"
                    ? inWordPress
                    : activeKey === filter.key;
                return (
                  <button
                    key={filter.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectType(filter.key)}
                    className={pillClass(active)}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>
          {inWordPress && (
            <div
              role="group"
              aria-label="Kind of WordPress work"
              className="mt-4 flex flex-wrap gap-2 border-t border-slate-900/10 pt-4 dark:border-white/10 sm:justify-end"
            >
              {wordpressFilters.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  aria-pressed={activeKey === filter.key}
                  onClick={() => selectType(filter.key)}
                  className={pillClass(activeKey === filter.key)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          {visibleProjects.map((project, index) => (
            <ProjectCard
              key={project.slug}
              project={project}
              number={index + 1}
              featured={index === 0 && !activeKey}
            />
          ))}
        </div>
        <div className="mt-20 flex flex-col items-start justify-between gap-5 border-t border-slate-900/10 pt-8 dark:border-white/10 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-500 dark:text-white/45">
            Most of this is client work, so the code is private. Ask me for a
            walkthrough.
          </p>
          <Link
            href="/#contact"
            className="group inline-flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white"
          >
            Get in touch{" "}
            <Code2 className="h-4 w-4 text-orange-500 transition-transform group-hover:rotate-12" />
          </Link>
        </div>
      </div>
    </main>
  );
}

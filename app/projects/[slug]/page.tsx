import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import { siGithub } from "simple-icons";

import ProjectMedia from "@/components/ProjectMedia";
import { getProject, projectLabels, projects } from "@/lib/projects";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  return {
    title: `${project.title} - Tosin Thomas`,
    description: project.summary,
  };
}

const sectionLabel =
  "mb-5 text-xs font-bold uppercase tracking-[0.3em] text-orange-700 dark:text-orange-300";

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];

  return (
    <main className="relative flex-1 overflow-x-clip px-6 pb-24 pt-10 sm:pt-16">
      <div aria-hidden="true" className="section-glow section-glow-projects" />
      <article className="mx-auto max-w-6xl">
        <Link
          href="/projects"
          className="group mb-10 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-orange-600 dark:text-white/55 dark:hover:text-orange-300"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          All projects
        </Link>

        <header className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-slate-500 dark:text-white/40">
              {projectLabels(project).join(" · ")} / {project.year}
            </p>
            <h1 className="text-5xl font-black leading-[0.9] tracking-[-0.06em] text-slate-950 dark:text-white sm:text-7xl">
              {project.title}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 dark:text-white/60">
              {project.summary}
            </p>
          </div>

          <dl className="grid gap-5 border-l-2 border-orange-500 pl-5 text-sm">
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500 dark:text-white/40">
                For
              </dt>
              <dd className="mt-1 text-slate-900 dark:text-white">
                {project.context}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500 dark:text-white/40">
                My role
              </dt>
              <dd className="mt-1 text-slate-900 dark:text-white">
                {project.role}
              </dd>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-orange-500 pl-5 pr-4 text-sm font-bold text-slate-950 transition hover:bg-orange-400"
                >
                  Visit live site <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-900/15 px-4 text-sm font-semibold text-slate-900 transition hover:border-orange-500 hover:text-orange-600 dark:border-white/15 dark:text-white dark:hover:border-orange-400 dark:hover:text-orange-300"
                >
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d={siGithub.path} />
                  </svg>
                  View code
                </a>
              )}
            </div>
            {project.codeNote && (
              <p className="flex items-start gap-2 text-xs leading-5 text-slate-500 dark:text-white/40">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {project.codeNote}
              </p>
            )}
          </dl>
        </header>

        {/* Without a screenshot the generated cover would only repeat the title, so skip it here. */}
        {project.media && (
          <div className="mt-14 aspect-[16/10] overflow-hidden rounded-[28px] border border-orange-950/10 dark:border-white/10 [&>div]:h-full">
            <ProjectMedia
              media={project.media}
              sizes="(min-width: 1152px) 1152px, 100vw"
              priority
            />
          </div>
        )}

        {project.stats.length > 0 && (
          <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-[24px] border border-orange-950/10 bg-orange-950/10 dark:border-white/10 dark:bg-white/10 md:grid-cols-4">
            {project.stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-white/90 p-5 dark:bg-[#17181b] sm:p-6"
              >
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <span className="block text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                    {stat.value}
                  </span>
                  <span className="mt-1 block text-[11px] uppercase tracking-[0.16em] text-slate-500 dark:text-white/45">
                    {stat.label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-20 grid gap-16 lg:grid-cols-[0.8fr_1.2fr]">
          <section>
            <h2 className={sectionLabel}>The problem</h2>
            <p className="text-lg leading-8 text-slate-700 dark:text-white/70">
              {project.problem}
            </p>
          </section>

          <section>
            <h2 className={sectionLabel}>What I built</h2>
            <ul className="space-y-4">
              {project.built.map((item) => (
                <li
                  key={item}
                  className="flex gap-4 text-sm leading-6 text-slate-700 dark:text-white/65"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="mt-20">
          <h2 className={sectionLabel}>Engineering highlights</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {project.highlights.map((highlight) => (
              <div
                key={highlight.title}
                className="rounded-[24px] border border-orange-950/10 bg-white/75 p-6 dark:border-white/10 dark:bg-white/[0.045] sm:p-7"
              >
                <h3 className="text-lg font-bold tracking-tight text-slate-950 dark:text-white">
                  {highlight.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-white/55">
                  {highlight.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-20">
          <h2 className={sectionLabel}>Stack</h2>
          <ul className="flex flex-wrap gap-2">
            {project.stack.map((item) => (
              <li
                key={item}
                className="rounded-full border border-slate-900/10 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-white/10 dark:text-white/60"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        <nav
          aria-label="More projects"
          className="mt-24 flex flex-col gap-6 border-t border-slate-900/10 pt-8 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between"
        >
          <Link
            href="/#contact"
            className="text-sm font-bold text-slate-950 transition-colors hover:text-orange-600 dark:text-white dark:hover:text-orange-300"
          >
            Want something like this? Get in touch.
          </Link>
          <Link
            href={`/projects/${next.slug}`}
            className="group inline-flex items-center gap-3 text-right"
          >
            <span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500 dark:text-white/40">
                Next project
              </span>
              <span className="block text-2xl font-black tracking-tight text-slate-950 transition-colors group-hover:text-orange-600 dark:text-white dark:group-hover:text-orange-300">
                {next.title}
              </span>
            </span>
            <ArrowRight className="h-5 w-5 text-orange-500 transition-transform group-hover:translate-x-1" />
          </Link>
        </nav>
      </article>
    </main>
  );
}

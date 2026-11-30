import { projectLabels, type Accent, type Project } from "@/lib/projects";

const glow: Record<Accent, string> = {
  orange: "bg-orange-400/25",
  blue: "bg-sky-400/25",
  green: "bg-emerald-400/25",
  pink: "bg-pink-400/25",
};

const text: Record<Accent, string> = {
  orange: "text-orange-300",
  blue: "text-sky-300",
  green: "text-emerald-300",
  pink: "text-pink-300",
};

/** Shown in place of a screenshot until the project has real media. */
export default function ProjectCover({
  project,
  className = "",
}: {
  project: Project;
  className?: string;
}) {
  const stat = project.stats[0];

  return (
    <div
      className={`relative h-full min-h-[260px] overflow-hidden bg-[#16181c] p-6 text-white sm:min-h-[320px] ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:32px_32px]"
      />
      <div
        aria-hidden="true"
        className={`absolute -right-20 -top-24 h-64 w-64 rounded-full blur-3xl ${glow[project.accent]}`}
      />
      <div className="relative flex h-full flex-col justify-between gap-10">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.24em] text-white/45">
          <span>{projectLabels(project).join(" · ")}</span>
          <span>{project.year}</span>
        </div>
        <p className="max-w-[16ch] text-4xl font-black leading-[0.9] tracking-[-0.05em] sm:text-5xl">
          {project.title}
        </p>
        {stat && (
          <div className="flex items-end justify-between gap-4 border-t border-white/15 pt-4">
            <div>
              <p
                className={`text-3xl font-black tracking-tight ${text[project.accent]}`}
              >
                {stat.value}
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/45">
                {stat.label}
              </p>
            </div>
            <p className="text-right text-[10px] uppercase tracking-[0.2em] text-white/40">
              {project.context}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

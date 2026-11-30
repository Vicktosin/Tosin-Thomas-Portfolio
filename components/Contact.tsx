"use client";

import { FormEvent, useState } from "react";
import { ArrowUpRight, Mail, MapPin, Send, Sparkles } from "lucide-react";

const recipient = "hello@tosinthomas.dev";

export default function Contact() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "");
    const email = String(form.get("email") ?? "");
    const message = String(form.get("message") ?? "");
    const subject = encodeURIComponent(`Project enquiry from ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\n${message}`,
    );

    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <section
      id="contact"
      className="relative overflow-x-clip px-6 py-24 sm:py-32"
    >
      <div aria-hidden="true" className="section-glow section-glow-contact" />
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 overflow-hidden rounded-[32px] border border-orange-950/10 bg-white/90 p-6 text-slate-950 shadow-[0_25px_80px_rgba(120,53,15,0.12)] backdrop-blur-xl dark:border-orange-950/10 dark:bg-[#17181b] dark:text-white dark:shadow-[0_25px_80px_rgba(120,53,15,0.18)] sm:p-10 lg:grid-cols-[0.85fr_1.15fr] lg:p-14">
          <div className="relative flex flex-col justify-between">
            <div>
              <p className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.35em] text-orange-800 dark:text-orange-300">
                <Sparkles className="h-4 w-4" /> Have a good one?
              </p>
              <h2 className="max-w-lg text-5xl font-black leading-[0.9] tracking-[-0.06em] sm:text-7xl">
                Let&apos;s make something{" "}
                <span className="text-orange-600 dark:text-orange-400">worth using.</span>
              </h2>
              <p className="mt-7 max-w-md text-sm leading-6 text-slate-700 dark:text-white/55">
                Tell me what you&apos;re thinking, what is getting in the way,
                or just where you want to go next. I&apos;ll meet you there.
              </p>
            </div>
            <div className="mt-12 space-y-5 border-t border-orange-950/10 pt-6 text-sm text-slate-700 dark:border-white/15 dark:text-white/65">
              <a
                href={`mailto:${recipient}`}
                className="group flex items-center gap-3 transition-colors hover:text-orange-700 dark:hover:text-orange-300"
              >
                <Mail className="h-4 w-4 text-orange-500 dark:text-orange-400" />
                {recipient}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
              </a>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-orange-500 dark:text-orange-400" />
                Lagos, Nigeria <span className="text-slate-400 dark:text-white/30">/</span>{" "}
                available worldwide
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-[24px] border border-orange-950/10 bg-orange-50/75 p-5 shadow-inner shadow-orange-900/[0.03] backdrop-blur-xl sm:p-7 dark:border-white/10 dark:bg-white/[0.06] dark:shadow-none"
          >
            <div className="mb-8 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-slate-600 dark:text-white/45">
                Project brief
              </span>
              <span className="text-xs text-orange-700 dark:text-orange-300">01 / 03</span>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-slate-600 dark:text-white/55">
                Your name
                <input
                  required
                  name="name"
                  type="text"
                  placeholder="Tosin Thomas"
                  className="h-12 rounded-xl border border-orange-950/10 bg-white px-4 text-sm font-normal normal-case tracking-normal text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-orange-500 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-white/25 dark:focus:border-orange-400"
                />
              </label>
              <label className="grid gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-slate-600 dark:text-white/55">
                Email address
                <input
                  required
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  className="h-12 rounded-xl border border-orange-950/10 bg-white px-4 text-sm font-normal normal-case tracking-normal text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-orange-500 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-white/25 dark:focus:border-orange-400"
                />
              </label>
            </div>
            <label className="mt-5 grid gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-slate-600 dark:text-white/55">
              What are we making?
              <textarea
                required
                name="message"
                rows={5}
                placeholder="A new website, a product idea, a tricky interface..."
                className="resize-none rounded-xl border border-orange-950/10 bg-white p-4 text-sm font-normal normal-case leading-6 tracking-normal text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-orange-500 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-white/25 dark:focus:border-orange-400"
              />
            </label>
            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-slate-500 dark:text-white/35">
                {sent
                  ? "Your email client should be opening now."
                  : "Usually replies within 1–2 working days."}
              </p>
              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-orange-500 px-6 text-sm font-bold text-slate-950 transition hover:bg-orange-400 dark:hover:bg-orange-300"
              >
                <Send className="h-4 w-4" /> Send enquiry
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

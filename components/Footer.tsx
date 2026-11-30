import React from "react";
import Link from "next/link";
import { ArrowUp, Sparkles } from "lucide-react";

const navItems = [
  { href: "/#about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/#contact", label: "Contact" },
];

const email = "hello@tosinthomas.dev";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto px-6 pb-8 pt-12">
      <div className="mx-auto max-w-6xl border-t border-slate-900/10 pt-8 dark:border-white/10">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <Link
            href="/"
            className="group flex items-center gap-2 text-lg font-bold tracking-tight"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500 text-slate-950 transition-transform duration-300 group-hover:rotate-12">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            Tosin Thomas
          </Link>

          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-white/60">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-orange-600 dark:hover:text-orange-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <a
            href={`mailto:${email}`}
            className="text-sm text-slate-600 transition-colors hover:text-orange-600 dark:text-white/60 dark:hover:text-orange-400"
          >
            {email}
          </a>
        </div>

        <div className="mt-8 flex items-center justify-between text-xs text-slate-500 dark:text-white/40">
          <p>&copy; {year} Tosin Thomas. All rights reserved.</p>
          <a
            href="#"
            className="group inline-flex items-center gap-1 transition-colors hover:text-orange-600 dark:hover:text-orange-400"
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, Moon, Sparkles, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
  SheetFooter,
} from "@/components/ui/sheet";

const navItems = [
  { href: "#about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "#contact", label: "Contact" },
];

const Header = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [scrollProgress, setScrollProgress] = React.useState(0);
  const mounted = React.useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );

  React.useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  React.useEffect(() => {
    let frameId: number | null = null;

    const updateProgress = () => {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;

      setScrollProgress(Math.min(Math.max(progress, 0), 1));
      frameId = null;
    };

    const handleProgressChange = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateProgress);
      }
    };

    handleProgressChange();
    window.addEventListener("scroll", handleProgressChange, { passive: true });
    window.addEventListener("resize", handleProgressChange);

    return () => {
      window.removeEventListener("scroll", handleProgressChange);
      window.removeEventListener("resize", handleProgressChange);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

  const isDark = mounted ? resolvedTheme === "dark" : true;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 px-4 py-3 transition-all duration-300 md:px-6",
        isScrolled ? "text-slate-900" : "text-foreground",
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-6xl flex-col gap-4 rounded-[24px] px-4 py-3 transition-all duration-300 md:flex-row md:items-center md:justify-between md:px-5",
          isScrolled
            ? "bg-white/95 shadow-[0_12px_35px_rgba(15,23,42,0.16)] ring-1 ring-slate-900/5 backdrop-blur-xl dark:bg-black/95"
            : "bg-black/10 shadow-[0_8px_30px_rgba(0,0,0,0.12)] ring-1 ring-slate-900/10 backdrop-blur-md dark:ring-white/10",
        )}
      >
        <div className="flex w-full items-center justify-between md:w-auto">
          <Link
            href="/"
            className="group flex items-center gap-2 text-xl font-bold tracking-tight text-orange"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-500 text-slate-950 transition-transform duration-300 group-hover:rotate-12">
              <Sparkles className="h-4 w-4" />
            </span>
            <span>Tosin Thomas</span>
          </Link>

          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className={cn(
                "inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-sm transition-colors",
                isScrolled
                  ? "border-slate-200 bg-slate-50 text-slate-900"
                  : "border-border/70 bg-background/80 text-foreground",
              )}
              aria-label="Toggle color theme"
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <Sheet>
              <SheetTrigger
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon" }),
                  "md:hidden",
                  isScrolled && "text-slate-900",
                )}
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5 text-orange" />
              </SheetTrigger>

              <SheetContent side="right" className="w-[85vw] max-w-sm">
                <nav className="mt-6 flex flex-col gap-2">
                  {navItems.map((item) => (
                    <SheetClose key={item.href}>
                      <Link
                        href={item.href}
                        className="block rounded-md px-3 py-2 text-base font-medium text-foreground transition hover:bg-muted hover:text-orange"
                      >
                        {item.label}
                      </Link>
                    </SheetClose>
                  ))}
                </nav>

                <SheetFooter className="mt-auto">
                  <SheetClose>
                    <Link
                      href="/#"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(buttonVariants({ variant: "outline" }))}
                    >
                      Let&apos;s Talk
                    </Link>
                  </SheetClose>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <nav className="hidden md:block">
          <ul
            className={cn(
              "relative flex items-center gap-1 overflow-hidden rounded-full p-1 text-sm font-medium",
              isScrolled
                ? "bg-slate-100 text-slate-900 dark:bg-white/10 dark:text-white/80"
                : "bg-white/5 text-slate-900 dark:text-white/80",
            )}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-orange-500/20 transition-[width] duration-150"
              style={{ width: `${scrollProgress * 100}%` }}
            />
            {navItems.map((item) => (
              <li key={item.href} className="relative z-10">
                <a
                  href={item.href}
                  className="block rounded-full px-4 py-2 transition-all hover:bg-orange-500 hover:text-slate-950"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium shadow-sm transition-colors",
              isScrolled
                ? "border-slate-200 bg-slate-50 text-slate-900"
                : "border-border/70 bg-background/80 text-foreground",
            )}
            aria-label="Toggle color theme"
          >
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <Link
            href="/#"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "secondary" }),
              "group gap-1 rounded-full",
            )}
          >
            Let&apos;s Talk
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;

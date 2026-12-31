"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LogoMark } from "./Logo";

const LINKS = [
  ["/", "Home"],
  ["/games", "Games"],
  ["/players", "Players"],
  ["/leaderboard", "Scores"],
] as const;

export function Frame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  /** On a phone a game needs the whole screen. Its own bar has the way out. */
  const inGame = /^\/games\/[^/]+\/play$/.test(pathname);
  /** Pressing the link of the page you are already on takes you back to its top. */
  const toTop = (href: string) =>
    pathname === href
      ? (event: { preventDefault: () => void }) => {
          event.preventDefault();
          window.scrollTo(0, 0);
        }
      : undefined;

  return (
    <div className="flex min-h-dvh flex-col">
      <header
        className={`sticky top-0 z-20 bg-paper font-bold ${inGame ? "max-sm:hidden [@media(max-height:500px)]:hidden" : ""}`}
      >
        <div className="gutter flex items-center justify-between py-1.5 sm:py-3">
          <Link
            href="/"
            onNavigate={toTop("/")}
            className="inline-flex min-h-11 items-center gap-2 font-display text-xl whitespace-nowrap sm:text-2xl"
          >
            <LogoMark className="size-8 sm:size-10" />
            <span className="max-[349px]:sr-only">Let&apos;s Play</span>
          </Link>
          <nav aria-label="Main" className="flex gap-3 text-sm sm:gap-7 sm:text-base">
            {LINKS.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onNavigate={toTop(href)}
                aria-current={pathname === href ? "page" : undefined}
                className={`min-h-11 items-center decoration-2 underline-offset-8 hover:underline aria-[current]:underline ${href === "/" ? "hidden sm:inline-flex" : "inline-flex"}`}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}

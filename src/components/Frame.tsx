"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const LINKS = [
  ["/players", "Players"],
  ["/games", "Games"],
  ["/leaderboard", "Scores"],
] as const;

export function Frame({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-dvh flex-col">
      <header
        className={`mx-auto flex w-full items-center justify-between px-4 pt-2 font-bold sm:pt-4 ${pathname === "/" ? "max-w-6xl" : "max-w-4xl"}`}
      >
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-xl font-black tracking-tight text-primary"
        >
          Let&apos;s Play
        </Link>
        <nav aria-label="Main" className="flex gap-4 sm:gap-6">
          {LINKS.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="inline-flex min-h-11 items-center decoration-2 underline-offset-8 hover:underline aria-[current]:underline"
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
    </div>
  );
}

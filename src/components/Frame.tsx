"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { GAME_IDS } from "@/core/types";
import { Cloth } from "./Cloth";

const LINKS = [
  ["/players", "Players"],
  ["/games", "Games"],
  ["/leaderboard", "Scores"],
] as const;

/** Dresses the whole page in the cloth of the game being played. */
export function Frame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const game =
    GAME_IDS.find((id) => pathname.startsWith(`/games/${id}`)) ?? "house";

  return (
    <div data-game={game} className="flex min-h-dvh flex-col bg-paper text-ink">
      {pathname !== "/" && <Cloth name={game} className="h-4 shrink-0 sm:h-6" />}
      <header className={`mx-auto flex w-full items-center justify-between px-4 pt-1 font-bold sm:pt-3 ${pathname === "/" ? "max-w-6xl" : "max-w-4xl"}`}>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-display text-xl font-normal"
        >
          Let&apos;s Play
        </Link>
        <nav aria-label="Main" className="flex gap-4">
          {LINKS.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="inline-flex min-h-11 items-center decoration-2 underline-offset-4 hover:underline aria-[current]:underline"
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

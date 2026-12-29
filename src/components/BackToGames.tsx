import Link from "next/link";

/** Leaves the game. The round is kept, so opening the game again carries on from the same place. */
export function BackToGames({ wide = false }: { wide?: boolean }) {
  return (
    <Link
      href="/games"
      aria-label="Back to all games"
      className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-primary font-bold text-white hover:bg-[#4f518c] ${wide ? "px-5" : "w-11"}`}
    >
      <svg viewBox="0 0 20 20" aria-hidden className="size-5">
        <path
          d="M17 10H4M10 4l-6 6 6 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {wide && "Back to all games"}
    </Link>
  );
}

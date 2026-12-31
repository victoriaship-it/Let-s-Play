import Link from "next/link";
import { BOARD_GAMES } from "@/boards/registry";
import { games } from "@/games/registry";
import { GoatHead } from "./art/Goat";
import { LogoMark } from "./Logo";
import { SoundButton } from "./SoundButton";

const COLUMNS: { title: string; links: (readonly [href: string, label: string])[] }[] = [
  {
    title: "Play",
    links: [...games.map((game) => game.definition), ...Object.values(BOARD_GAMES)].map(
      (game) => [`/games/${game.id}/play`, game.name] as const,
    ),
  },
  {
    title: "Tonight",
    links: [
      ["/players", "Players"],
      ["/leaderboard", "Scores"],
      ["/awards", "Awards"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["/privacy", "Privacy Policy"],
      ["/terms", "Terms & Conditions"],
      ["/faq", "FAQ"],
      ["/credits", "Photo credits"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="overflow-hidden bg-primary text-white">
      <div className="gutter grid grid-cols-2 gap-x-6 gap-y-10 pt-16 lg:grid-cols-4 lg:pt-24">
        <div className="max-lg:col-span-2">
          <Link href="/" className="inline-flex min-h-11 items-center gap-3 font-display text-3xl">
            <LogoMark className="size-12" />
            Let&apos;s Play
          </Link>
          <p className="mt-4 max-w-[26ch] text-lg">
            Party games for the people already in your house.
          </p>
          <SoundButton wide className="mt-4" />
        </div>
        {COLUMNS.map(({ title, links }) => (
          <nav key={title} aria-label={title} className="max-lg:first-of-type:row-span-2">
            <h2 className="mb-2 text-xl">{title}</h2>
            <ul>
              {links.map(([href, label]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      {/* The name is stretched to reach both margins at every width, with the goat behind it. */}
      <div aria-hidden className="gutter mt-10 lg:mt-4">
        <svg viewBox="0 0 1000 262" className="block w-full overflow-visible">
          <g transform="translate(800 -42) scale(1.05)">
            <GoatHead />
          </g>
          <text
            x="0"
            y="258"
            textLength="1000"
            lengthAdjust="spacingAndGlyphs"
            className="fill-accent font-logo text-[188px]"
          >
            Let&apos;s Play
          </text>
        </svg>
      </div>
    </footer>
  );
}

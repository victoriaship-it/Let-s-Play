import Link from "next/link";
import { ButtonLink } from "@/components/Button";
import { GameIcon } from "@/components/GameIcon";
import { games } from "@/games/registry";
import { SlideDemo } from "./SlideDemo";

const STEPS = [
  ["Add everybody's name", "Three to twenty people, all on one phone or laptop."],
  ["Pick a game", "The rules fit on one screen. The app keeps time and keeps score."],
  ["Crown somebody", "Scores carry from game to game, and the night ends with awards."],
] as const;

const JOKES = [
  "Why Tunde is always last to pay",
  "Bayo should never hold the remote",
  "The night Chidinma cooked",
] as const;

const FACTS = [
  ["Free, with no accounts", "Nobody has to download anything or sign up."],
  [
    "Works without internet",
    "Open it once with a connection. After that, bad network is not your problem.",
  ],
  ["Private", "Names, scores and your own topics stay on your device."],
  ["Keeps the peace", "Turn off religion and politics before you start, if your group needs that."],
] as const;

const wide = "mx-auto w-full max-w-6xl px-4";
const heading = "text-4xl leading-tight font-black text-balance sm:text-5xl";

export default function StartPage() {
  return (
    <main>
      <section
        className={`${wide} grid items-center gap-10 pt-8 pb-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pt-14 lg:pb-24`}
      >
        <div className="grid min-w-0 gap-6">
          <h1 className="text-[clamp(2.75rem,6vw,4.75rem)] leading-[1.02] font-black text-balance">
            Get the whole room laughing
          </h1>
          <p className="max-w-[42ch] text-xl leading-relaxed">
            Four party games with Nigerian humour, for the friends already in your house. One phone
            or laptop, no wahala.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/players" className="min-h-16 px-8 text-xl">
              Start playing
            </ButtonLink>
            <ButtonLink href="#games" variant="secondary" className="min-h-16 px-8 text-xl">
              See the games
            </ButtonLink>
          </div>
        </div>
        <SlideDemo />
      </section>

      <section id="games" className="scroll-mt-4 bg-surface py-16 lg:py-24">
        <div className={`${wide} grid gap-10`}>
          <h2 className={heading}>Four games, one long night</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {games.map(({ definition: game }) => (
              <li key={game.id}>
                <Link
                  data-tile={game.id}
                  href={`/games/${game.id}`}
                  className="flex h-full gap-5 rounded-3xl bg-tile-pale p-5 ring-tile transition-shadow hover:ring-4 sm:p-7"
                >
                  <GameIcon game={game.id} className="size-16 sm:size-20" />
                  <span className="grid min-w-0 content-start gap-2">
                    <strong className="text-2xl font-black">{game.name}</strong>
                    <span className="text-lg">{game.description}</span>
                    <span>
                      {game.minPlayers} to {game.maxPlayers} players, about {game.estimatedMinutes}{" "}
                      minutes
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-primary py-16 text-white lg:py-24">
        <div className={`${wide} grid gap-10`}>
          <h2 className={heading}>You can start in a minute</h2>
          <ol className="grid gap-8 md:grid-cols-3">
            {STEPS.map(([title, text], index) => (
              <li key={title} className="grid content-start gap-3">
                <span
                  aria-hidden
                  className="grid size-12 place-items-center rounded-full bg-sun text-xl font-black text-ink"
                >
                  {index + 1}
                </span>
                <h3 className="text-2xl font-black">{title}</h3>
                <p className="max-w-[34ch] text-lg">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-sun-pale py-16 lg:py-24">
        <div className={`${wide} grid items-center gap-10 lg:grid-cols-2`}>
          <div className="grid gap-5">
            <h2 className={heading}>Put your own people in it</h2>
            <p className="max-w-[44ch] text-xl leading-relaxed">
              Add your group&apos;s inside jokes to PowerPoint Party and Debate Arena. Somebody will
              have to defend them in front of everyone.
            </p>
          </div>
          <ul className="grid gap-3" aria-label="Examples of your own topics">
            {JOKES.map((joke) => (
              <li key={joke} className="rounded-2xl bg-surface p-5 text-xl font-bold">
                {joke}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-surface py-16 lg:py-24">
        <div className={`${wide} grid gap-10`}>
          <h2 className={heading}>Made for a full parlour</h2>
          <dl className="grid gap-x-14 gap-y-8 sm:grid-cols-2">
            {FACTS.map(([title, text]) => (
              <div key={title} className="grid content-start gap-1">
                <dt className="text-xl font-black">{title}</dt>
                <dd className="max-w-[44ch] text-lg">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={`${wide} grid justify-items-center gap-6 py-20 text-center lg:py-28`}>
        <h2 className={heading}>Who is in the room?</h2>
        <ButtonLink href="/players" className="min-h-16 px-8 text-xl">
          Add your players
        </ButtonLink>
      </section>
    </main>
  );
}

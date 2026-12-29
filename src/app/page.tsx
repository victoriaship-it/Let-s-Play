import type { ReactNode } from "react";
import { ButtonLink } from "@/components/Button";
import { Footer } from "@/components/Footer";
import { PartyPopper } from "@/components/PartyPopper";
import { Champion } from "@/components/art/Champion";
import { GoatHead } from "@/components/art/Goat";
import type { GameId } from "@/core/types";
import { getGame } from "@/games/registry";
import { CharadesDemo } from "./CharadesDemo";
import { DeckDemo } from "./DeckDemo";
import { DebateDemo } from "./DebateDemo";
import { FamilyDemo } from "./FamilyDemo";
import { GistDemo } from "./GistDemo";
import { GuessTheImpostor } from "./GuessTheImpostor";
import { Parlour } from "./Parlour";
import { PitchDemo } from "./PitchDemo";
import { SlideDemo } from "./SlideDemo";
import { VoiceDemo } from "./VoiceDemo";

const wide = "gutter";
const big = "text-[clamp(2.75rem,5.6vw,6rem)] leading-[0.95]";
const medium = "text-[clamp(2.25rem,5vw,4rem)] leading-none text-balance";

function About({ game: id, children }: { game: GameId; children: ReactNode }) {
  const { definition: game } = getGame(id)!;
  return (
    <div className="grid content-start justify-items-start gap-5">
      <p className="max-w-[46ch] text-lg leading-relaxed">{children}</p>
      <p className="font-bold">
        {game.minPlayers} to {game.maxPlayers} players, about {game.estimatedMinutes} minutes, best
        on a {game.bestScreen === "phone" ? "phone" : "laptop or TV"}
      </p>
      <ButtonLink href={`/games/${id}/play`}>Play {game.name}</ButtonLink>
    </div>
  );
}

const FACTS = [
  ["It costs nothing", "There is nothing to download and nobody has to sign up."],
  [
    "Bad network is fine",
    "Open the site once with a connection. After that it works without internet.",
  ],
  ["Your business stays yours", "Names, scores and your own topics never leave your device."],
  ["No fighting", "You can turn off religion and politics before a game starts."],
] as const;

export default function StartPage() {
  return (
    <>
      <main>
        <Parlour />

        <section id="games" className="overflow-hidden bg-accent pt-20 lg:pt-32">
          <div className={wide}>
            <div className="grid gap-10 xl:min-h-[38rem] lg:grid-cols-[5fr_7fr] lg:gap-16">
              <div className="grid content-center gap-6 lg:pb-24">
                <h2 className={big}>Impostor</h2>
                <About game="impostor">
                  Everybody sees the same secret word, except one person who sees nothing. Take
                  turns to give a clue. Say too little and we suspect you. Say too much and the
                  impostor catches on. Then argue, and vote.
                </About>
              </div>
              <GuessTheImpostor />
            </div>
          </div>
        </section>

        <section className="bg-surface pt-16 lg:pt-24">
          <div className={wide}>
            <h2 className={`${big} mb-8 lg:mb-12`}>PowerPoint Party</h2>
            <div className="grid gap-10 lg:grid-cols-[1.9fr_1fr] lg:gap-10">
              <SlideDemo />
              <div className="pb-16 lg:order-last lg:pb-24">
                <About game="powerpoint-party">
                  You get a ridiculous topic, then five slides you have never seen, and they will
                  not match. Stand up and explain them as if you made them yourself. The room votes
                  for the best nonsense.
                </About>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-paper py-16 lg:py-24">
          <div className={`${wide} grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16`}>
            <div className="grid content-center gap-6">
              <h2 className={big}>Debate Arena</h2>
              <About game="debate-arena">
                The app gives you a silly matter and picks your side for you. You may have to defend
                something you have fought all your life. Everybody else votes for the better
                argument, not the truth.
              </About>
            </div>
            <DebateDemo />
          </div>
        </section>

        <section className="overflow-hidden bg-lilac pt-16 lg:pt-24">
          <div className={`${wide} grid gap-10 lg:grid-cols-[7fr_5fr] lg:gap-16`}>
            <div className="grid content-center gap-6 lg:order-last lg:pb-24">
              <h2 className={big}>Make It Make Sense</h2>
              <About game="make-it-make-sense">
                PowerPoint Party for people who like evidence. This time all five slides were made
                for your topic, with charts, facts and experts to back you up. You still have to
                convince the room.
              </About>
            </div>
            <DeckDemo />
          </div>
        </section>

        <section className="bg-surface pt-16 lg:pt-24">
          <div className={wide}>
            <CharadesDemo>
              <div className="grid gap-6">
                <h2 className={big}>Charades</h2>
                <About game="charades">
                  Act it out while your team shouts answers. No talking, no pointing, no begging.
                  Expect danfo conductors, aunties tying gele, and somebody&apos;s uncle at a
                  wedding.
                </About>
              </div>
            </CharadesDemo>
          </div>
        </section>

        <section className="overflow-hidden bg-paper pt-16 lg:pt-24">
          <div className={`${wide} grid gap-10 lg:grid-cols-[7fr_5fr] lg:gap-16`}>
            <div className="grid content-center gap-6 lg:order-last lg:pb-24">
              <h2 className={big}>Pitch Me If You Can</h2>
              <About game="pitch-me">
                You have one minute to sell something nobody needs. The buyer has a secret reason to
                say yes, and you have to stumble on it. Flatter them, beg them, sing if you must.
              </About>
            </div>
            <PitchDemo />
          </div>
        </section>

        <section className="overflow-hidden bg-surface pt-16 lg:pt-24">
          <div className={`${wide} grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16`}>
            <div className="grid content-center gap-6 lg:pb-24">
              <h2 className={big}>Family Meeting</h2>
              <About game="family-meeting">
                You are in trouble, and everybody is seated. Explain yourself, but your excuse must
                include three strange words. Then the family votes, and family does not always mean
                mercy.
              </About>
            </div>
            <FamilyDemo />
          </div>
        </section>

        <section className="overflow-hidden bg-accent pt-16 lg:pt-24">
          <div className={`${wide} grid gap-10 lg:grid-cols-[7fr_5fr] lg:gap-16`}>
            <div className="grid content-center gap-6 lg:order-last lg:pb-24">
              <h2 className={big}>Say It Like</h2>
              <About game="say-it-like">
                One normal sentence, one secret character. Say it like a conductor, a landlord or
                somebody crying at the airport, and see who can tell. If they guess right, you both
                score.
              </About>
            </div>
            <VoiceDemo />
          </div>
        </section>

        <PartyPopper className="overflow-hidden bg-primary pt-16 text-white lg:pt-24">
          <div className={`${wide} grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16`}>
            <div className="lg:pb-24">
              <h2 className={medium}>Somebody must win tonight</h2>
              <ol className="mt-10 grid gap-8">
                {[
                  ["Pick a game", "The rules fit on one screen. The app keeps time and score."],
                  [
                    "Add everybody's name",
                    "Three to twenty people, all on one device. You only do it once.",
                  ],
                  [
                    "Crown the winner",
                    "Points carry from game to game, and the night ends with awards.",
                  ],
                ].map(([title, text]) => (
                  <li key={title}>
                    <h3 className="text-2xl text-accent sm:text-3xl">{title}</h3>
                    <p className="mt-1 max-w-[44ch] text-lg">{text}</p>
                  </li>
                ))}
              </ol>
              <ButtonLink href="/games" variant="onDark" className="mt-10 min-h-14 px-7 text-lg">
                Pick a game
              </ButtonLink>
            </div>
            <Champion className="mx-auto w-full max-w-md self-end" />
          </div>
        </PartyPopper>

        <section className="overflow-hidden bg-accent pt-16 lg:pt-24">
          <div className={wide}>
            <GistDemo>
              <h2 className={big}>Bring your own gist</h2>
              <p className="max-w-[44ch] text-lg leading-relaxed">
                The best topics are the ones only your friends understand. Add your own to games
                like PowerPoint Party, Debate Arena and Family Meeting, and somebody has to defend
                them in front of everyone.
              </p>
            </GistDemo>
          </div>
        </section>

        <section className="overflow-hidden bg-surface pt-16 lg:pt-24">
          <div className={`${wide} grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-16`}>
            <div className="grid content-between gap-8">
              <h2 className={medium}>Even the goat can use it</h2>
              <svg
                viewBox="0 4 160 146"
                aria-hidden
                className="mx-auto block w-56 max-lg:hidden lg:w-80"
              >
                <GoatHead tie />
              </svg>
            </div>
            <dl className="grid gap-8 pb-16 sm:grid-cols-2 lg:pb-24">
              {FACTS.map(([title, text]) => (
                <div key={title}>
                  <dt className="font-display text-2xl leading-tight">{title}</dt>
                  <dd className="mt-2 max-w-[36ch] text-lg">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

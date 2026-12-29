import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/Button";
import { GameArt } from "@/components/art/GameArt";
import { Screen } from "@/components/Screen";
import { TvWarning } from "@/components/TvWarning";
import { GAME_IDS } from "@/core/types";
import { getGame } from "@/games/registry";
import { BigGroupTip } from "./BigGroupTip";

type Props = { params: Promise<{ gameId: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => GAME_IDS.map((gameId) => ({ gameId }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getGame((await params).gameId)?.definition.name };
}

export default async function GamePage({ params }: Props) {
  const game = getGame((await params).gameId);
  if (!game) notFound();
  const { definition, rules, bigGroupTip } = game;

  return (
    <Screen title={definition.name} game={definition.id}>
      <div className="flex items-center gap-4">
        <GameArt game={definition.id} className="size-28 shrink-0 sm:size-36" />
        <p className="min-w-0 text-xl">{definition.description}</p>
      </div>
      <section className="rounded-2xl bg-surface p-5">
        <h2 className="mb-3 text-2xl font-black">How to play</h2>
        <ol className="grid list-decimal gap-2 pl-6 text-lg">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ol>
      </section>
      <BigGroupTip tip={bigGroupTip} />
      {/* Game settings (timers, categories, teams) go here as each game is built. */}
      {definition.hasSecrets && <TvWarning />}
      <ButtonLink href={`/games/${definition.id}/play`}>
        {definition.hasSecrets ? "No TV, let's play" : "Let's play"}
      </ButtonLink>
      <ButtonLink href="/games" variant="secondary">
        Back to games
      </ButtonLink>
    </Screen>
  );
}

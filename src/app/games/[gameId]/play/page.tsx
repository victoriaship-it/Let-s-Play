import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlayersFirst } from "@/components/PlayersFirst";
import { Stage } from "@/components/Stage";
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

export default async function PlayPage({ params }: Props) {
  const game = getGame((await params).gameId);
  if (!game) notFound();
  const { PlayScreen, definition, rules, bigGroupTip } = game;
  const notice = (
    <>
      {definition.hasSecrets && <TvWarning />}
      <BigGroupTip tip={bigGroupTip} />
    </>
  );
  return (
    <Stage
      game={definition.id}
      name={definition.name}
      description={definition.description}
      rules={rules}
    >
      <PlayersFirst game={definition.id} minPlayers={definition.minPlayers} notice={notice}>
        <PlayScreen />
      </PlayersFirst>
    </Stage>
  );
}

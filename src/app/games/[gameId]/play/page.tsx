import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlayersFirst } from "@/components/PlayersFirst";
import { Stage } from "@/components/Stage";
import { TvWarning } from "@/components/TvWarning";
import { BoardGame } from "@/boards/BoardGame";
import { BOARD_GAMES } from "@/boards/registry";
import { BOARD_IDS, GAME_IDS, type BoardId } from "@/core/types";
import { getGame } from "@/games/registry";
import { BigGroupTip } from "./BigGroupTip";

type Props = { params: Promise<{ gameId: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => [...GAME_IDS, ...BOARD_IDS].map((gameId) => ({ gameId }));

const boardOf = (id: string) => BOARD_IDS.find((board): board is BoardId => board === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { gameId } = await params;
  const board = boardOf(gameId);
  return { title: board ? BOARD_GAMES[board].name : getGame(gameId)?.definition.name };
}

export default async function PlayPage({ params }: Props) {
  const { gameId } = await params;
  const board = boardOf(gameId);
  if (board) return <BoardGame key={board} id={board} />;
  const game = getGame(gameId);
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

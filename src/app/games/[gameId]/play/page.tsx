import { notFound } from "next/navigation";
import { GAME_IDS } from "@/core/types";
import { getGame } from "@/games/registry";

export const dynamicParams = false;
export const generateStaticParams = () => GAME_IDS.map((gameId) => ({ gameId }));

export default async function PlayPage({ params }: { params: Promise<{ gameId: string }> }) {
  const game = getGame((await params).gameId);
  if (!game) notFound();
  const { PlayScreen, definition } = game;
  return (
    <div data-game={definition.id}>
      <PlayScreen />
    </div>
  );
}

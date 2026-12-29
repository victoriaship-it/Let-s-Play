"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RoundControls } from "@/components/RoundControls";
import { Screen } from "@/components/Screen";
import { SomebodyLeft } from "@/components/SomebodyLeft";
import { activePlayers } from "@/core/players/players";
import { useNight, useNightReady } from "@/core/session/store";
import { prompts } from "../content";
import { createRound, maxImpostorCount, type ImpostorRound, type ImpostorSettings } from "../rules";
import { DealScreen } from "./DealScreen";
import { CluesScreen, DiscussScreen, GuessScreen, ResultScreen, VoteScreen } from "./RoundScreens";
import { SettingsScreen } from "./SettingsScreen";

export type RoundProps = {
  round: ImpostorRound;
  nameOf: (playerId: string) => string;
  update: (round: ImpostorRound) => void;
};

export function PlayScreen() {
  const ready = useNightReady();
  const router = useRouter();
  const allPlayers = useNight((s) => s.players);
  const currentGame = useNight((s) => s.currentGame);
  const setCurrentGame = useNight((s) => s.setCurrentGame);
  const drawPrompt = useNight((s) => s.drawPrompt);
  const [lastSettings, setLastSettings] = useState<ImpostorSettings>();

  if (!ready) return <Screen title="Impostor">{null}</Screen>;

  const round =
    currentGame?.gameId === "impostor" ? (currentGame.state as ImpostorRound | null) : null;
  const update = (state: ImpostorRound) =>
    setCurrentGame({ gameId: "impostor", phase: state.phase, state });

  const deal = (chosen: ImpostorSettings) => {
    const playerIds = activePlayers(allPlayers).map((p) => p.id);
    // People may have left since the settings were chosen.
    const impostorCount = Math.min(chosen.impostorCount, maxImpostorCount(playerIds.length));
    const settings = { ...chosen, impostorCount };
    const prompt = drawPrompt("impostor", prompts, settings);
    if (!prompt) return;
    update(createRound(playerIds, { word: prompt.text, category: prompt.category }, settings));
  };
  const backToSettings = () => {
    setLastSettings(round?.settings);
    setCurrentGame(null);
  };

  if (!round) {
    return (
      <SettingsScreen
        playerCount={activePlayers(allPlayers).length}
        initial={lastSettings}
        onStart={deal}
      />
    );
  }

  const props: RoundProps = {
    round,
    update,
    nameOf: (id) => allPlayers.find((p) => p.id === id)?.name ?? "Someone",
  };

  if (round.phase === "result") {
    return (
      <ResultScreen
        {...props}
        onPlayAgain={backToSettings}
        onLeave={(href) => {
          setCurrentGame(null);
          router.push(href);
        }}
      />
    );
  }

  const leavers = round.playerIds.filter((id) => !allPlayers.some((p) => p.id === id && p.active));
  if (leavers.length > 0 && round.phase !== "guess") {
    return (
      <SomebodyLeft
        names={leavers.map(props.nameOf)}
        action="Deal again"
        onAction={() => deal(round.settings)}
      >
        They may have been the impostor, so everybody needs a new role and a new word.
      </SomebodyLeft>
    );
  }

  return (
    <>
      {round.phase === "deal" && (
        // A new person or a new word must always start again from "Pass to [name]".
        <DealScreen key={`${round.dealt}:${round.secret.word}`} {...props} />
      )}
      {round.phase === "clues" && <CluesScreen {...props} />}
      {round.phase === "discuss" && <DiscussScreen {...props} />}
      {round.phase === "vote" && <VoteScreen key={String(round.tieBreak)} {...props} />}
      {round.phase === "guess" && <GuessScreen {...props} />}
      <RoundControls
        skip={
          round.phase === "deal" || round.phase === "clues"
            ? {
                label: "Skip this word",
                question: "Get a new word? Everyone checks their role again.",
                confirm: "Yes, new word",
                onSkip: () => deal(round.settings),
              }
            : undefined
        }
        onEnd={() => {
          setCurrentGame(null);
          router.push("/games");
        }}
      />
    </>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/Button";
import { Screen } from "@/components/Screen";
import { activePlayers } from "@/core/players/players";
import { useNight, useNightReady } from "@/core/session/store";
import { prompts } from "../content";
import { createRound, type ImpostorRound, type ImpostorSettings } from "../rules";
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

  const deal = (settings: ImpostorSettings) => {
    const playerIds = activePlayers(allPlayers).map((p) => p.id);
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
        canSkipWord={round.phase === "deal" || round.phase === "clues"}
        onSkipWord={() => deal(round.settings)}
        onEnd={() => {
          setCurrentGame(null);
          router.push("/games");
        }}
      />
    </>
  );
}

function RoundControls({
  canSkipWord,
  onSkipWord,
  onEnd,
}: {
  canSkipWord: boolean;
  onSkipWord: () => void;
  onEnd: () => void;
}) {
  const [asking, setAsking] = useState<"skip" | "end" | null>(null);
  return (
    <footer className="mx-auto grid max-w-4xl gap-3 px-4 pb-8">
      {asking ? (
        <div className="grid gap-3 rounded-3xl border-2 border-ink bg-surface p-4">
          <p className="font-bold">
            {asking === "skip"
              ? "Get a new word? Everyone checks their role again."
              : "End this round? Nobody gets points for it."}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="accent"
              onClick={() => {
                setAsking(null);
                if (asking === "skip") onSkipWord();
                else onEnd();
              }}
            >
              {asking === "skip" ? "Yes, new word" : "Yes, end it"}
            </Button>
            <Button variant="secondary" autoFocus onClick={() => setAsking(null)}>
              No, carry on
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-6">
          {canSkipWord && (
            <button className="min-h-11 underline" onClick={() => setAsking("skip")}>
              Skip this word
            </button>
          )}
          <button className="min-h-11 underline" onClick={() => setAsking("end")}>
            End round
          </button>
        </div>
      )}
    </footer>
  );
}

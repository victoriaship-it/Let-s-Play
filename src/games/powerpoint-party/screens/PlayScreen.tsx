"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RoundControls } from "@/components/RoundControls";
import { Screen } from "@/components/Screen";
import { customToPrompts } from "@/core/content/prompts";
import { activePlayers } from "@/core/players/players";
import { useNight, useNightReady } from "@/core/session/store";
import { prompts } from "../content";
import {
  createPartyRound,
  makeActs,
  pickSlideTypes,
  type PartyRound,
  type PartySettings,
} from "../rules";
import { SLIDE_TYPES, slidePrompts } from "../slides";
import {
  ApplauseScreen,
  OrderScreen,
  PrepareScreen,
  ResultScreen,
  TopicScreen,
  VoteScreen,
} from "./PartyScreens";
import { PresentScreen } from "./PresentScreen";
import { SettingsScreen } from "./SettingsScreen";

const GAME = "powerpoint-party";

export type PartyProps = {
  round: PartyRound;
  nameOf: (playerId: string) => string;
  /** "Ada" or "Ada and Bayo". */
  actName: (actIndex: number) => string;
  update: (round: PartyRound) => void;
};

export function PlayScreen() {
  const ready = useNightReady();
  const router = useRouter();
  const allPlayers = useNight((s) => s.players);
  const currentGame = useNight((s) => s.currentGame);
  const setCurrentGame = useNight((s) => s.setCurrentGame);
  const customTopics = useNight((s) => s.customPrompts[GAME]);
  const drawPrompt = useNight((s) => s.drawPrompt);
  const [lastSettings, setLastSettings] = useState<PartySettings>();

  if (!ready) return <Screen title="PowerPoint Party">{null}</Screen>;

  const round = currentGame?.gameId === GAME ? (currentGame.state as PartyRound | null) : null;
  const update = (state: PartyRound) =>
    setCurrentGame({ gameId: GAME, phase: state.phase, state });

  if (!round) {
    return (
      <SettingsScreen
        players={activePlayers(allPlayers)}
        initial={lastSettings}
        onStart={(settings, presenterIds) =>
          update(createPartyRound(settings, makeActs(presenterIds, settings.inPairs)))
        }
      />
    );
  }

  const nameOf = (id: string) => allPlayers.find((p) => p.id === id)?.name ?? "Someone";
  const props: PartyProps = {
    round,
    nameOf,
    actName: (index) => round.acts[index]!.map(nameOf).join(" and "),
    update,
  };

  const drawTopic = () =>
    drawPrompt(GAME, [...prompts, ...customToPrompts(customTopics)], round.settings)?.text ??
    round.topic;
  const startAct = (actIndex: number) =>
    update({
      ...round,
      phase: "topic",
      actIndex,
      topic: drawTopic(),
      swapped: false,
      slideIds: pickSlideTypes(SLIDE_TYPES).map(
        (type) => drawPrompt(GAME, slidePrompts, { categories: [type] })!.id,
      ),
      slideIndex: 0,
      timeUp: false,
    });
  const leave = (href: string) => {
    setCurrentGame(null);
    router.push(href);
  };

  if (round.phase === "present") return <PresentScreen {...props} />;
  if (round.phase === "result") {
    return (
      <ResultScreen
        {...props}
        onLeave={leave}
        onPlayAgain={() => {
          setLastSettings(round.settings);
          setCurrentGame(null);
        }}
      />
    );
  }

  return (
    <>
      {round.phase === "order" && <OrderScreen {...props} onStart={() => startAct(0)} />}
      {round.phase === "topic" && (
        <TopicScreen
          {...props}
          onSwap={() => update({ ...round, topic: drawTopic(), swapped: true })}
        />
      )}
      {round.phase === "prepare" && <PrepareScreen {...props} />}
      {round.phase === "applause" && (
        <ApplauseScreen
          {...props}
          onNext={() =>
            round.actIndex + 1 < round.acts.length
              ? startAct(round.actIndex + 1)
              : update({ ...round, phase: "vote" })
          }
        />
      )}
      {round.phase === "vote" && <VoteScreen {...props} />}
      <RoundControls
        skip={
          round.phase === "topic" || round.phase === "prepare"
            ? {
                label: "Skip this topic",
                question: "Is this topic wrong for the group? Get a different one.",
                confirm: "Yes, new topic",
                onSkip: () => update({ ...round, phase: "topic", topic: drawTopic() }),
              }
            : undefined
        }
        onEnd={() => leave("/games")}
      />
    </>
  );
}

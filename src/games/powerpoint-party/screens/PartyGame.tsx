"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RoundControls } from "@/components/RoundControls";
import { Screen } from "@/components/Screen";
import { customToPrompts } from "@/core/content/prompts";
import { activePlayers } from "@/core/players/players";
import { useNight, useNightReady } from "@/core/session/store";
import type { GameId, Prompt } from "@/core/types";
import {
  createPartyRound,
  makeActs,
  pickSlideTypes,
  withoutLeavers,
  type PartyRound,
  type PartySettings,
} from "../rules";
import { SLIDE_TYPES, slidePrompts, type Slide } from "../slides";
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

/** What differs between the slide games. Everything else about them is the same. */
export type PartyConfig = {
  id: GameId;
  name: string;
  prompts: readonly Prompt[];
  categories: readonly string[];
  prepareHint: string;
  getSlide: (id: string) => Slide | undefined;
  /** An example of an own topic. Without it, people cannot add their own. */
  customExample?: string;
  /** A line that helps the presenter with a slide. */
  cueFor?: (slide: Slide) => string;
  /** The slides written for a topic. Without it, every act gets surprise slides. */
  slidesFor?: (topicId: string) => string[];
};

export type PartyProps = {
  config: PartyConfig;
  round: PartyRound;
  nameOf: (playerId: string) => string;
  /** "Ada" or "Ada and Bayo". */
  actName: (actIndex: number) => string;
  update: (round: PartyRound) => void;
};

export function PartyGame({ config }: { config: PartyConfig }) {
  const { id: GAME, name, prompts, slidesFor } = config;
  const ready = useNightReady();
  const router = useRouter();
  const allPlayers = useNight((s) => s.players);
  const currentGame = useNight((s) => s.currentGame);
  const setCurrentGame = useNight((s) => s.setCurrentGame);
  const customTopics = useNight((s) => s.customPrompts[GAME]);
  const drawPrompt = useNight((s) => s.drawPrompt);
  const [lastSettings, setLastSettings] = useState<PartySettings>();

  if (!ready) return <Screen title={name}>{null}</Screen>;

  const saved = currentGame?.gameId === GAME ? (currentGame.state as PartyRound | null) : null;
  const round =
    saved &&
    withoutLeavers(
      saved,
      activePlayers(allPlayers).map((p) => p.id),
    );
  const update = (state: PartyRound) => setCurrentGame({ gameId: GAME, phase: state.phase, state });

  if (!round || round.acts.length === 0) {
    return (
      <SettingsScreen
        config={config}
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
    config,
    round,
    nameOf,
    actName: (index) => round.acts[index]!.map(nameOf).join(" and "),
    update,
  };

  const drawTopic = (): Partial<PartyRound> => {
    const drawn = drawPrompt(GAME, [...prompts, ...customToPrompts(customTopics)], round.settings);
    if (!drawn) return {};
    return { topic: drawn.text, ...(slidesFor && { slideIds: slidesFor(drawn.id) }) };
  };
  const surpriseSlides = () =>
    pickSlideTypes(SLIDE_TYPES).map(
      (type) => drawPrompt(GAME, slidePrompts, { categories: [type] })!.id,
    );
  const startAct = (actIndex: number) =>
    update({
      ...round,
      phase: "topic",
      actIndex,
      swapped: false,
      ...(!slidesFor && { slideIds: surpriseSlides() }),
      ...drawTopic(),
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
          onSwap={() => update({ ...round, ...drawTopic(), swapped: true })}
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
                // Always allowed, but after the swap the room has to agree. The clock does not restart.
                question: round.swapped
                  ? "The swap is used. Does everybody agree that this topic is wrong for the group?"
                  : "Is this topic wrong for the group? Get a different one. This uses the swap.",
                confirm: round.swapped ? "Yes, we all agree" : "Yes, new topic",
                onSkip: () => update({ ...round, phase: "topic", swapped: true, ...drawTopic() }),
              }
            : undefined
        }
        onEnd={() => leave("/games")}
      />
    </>
  );
}

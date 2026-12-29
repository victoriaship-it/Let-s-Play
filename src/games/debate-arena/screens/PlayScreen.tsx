"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Big } from "@/components/Big";
import { Button } from "@/components/Button";
import { RoundControls } from "@/components/RoundControls";
import { RoundEnd } from "@/components/RoundEnd";
import { RoundPoints } from "@/components/RoundPoints";
import { Actions, Screen } from "@/components/Screen";
import { Timer } from "@/components/Timer";
import { customToPrompts } from "@/core/content/prompts";
import { activePlayers } from "@/core/players/players";
import { useNight, useNightReady } from "@/core/session/store";
import { prompts } from "../content";
import {
  createDebate,
  finishDebate,
  getSpeeches,
  type DebateRound,
  type DebateSettings,
  type Side,
} from "../rules";
import { SettingsScreen } from "./SettingsScreen";

const GAME = "debate-arena";
const SIDE_NAMES: Record<Side, string> = { for: "For", against: "Against" };

export function PlayScreen() {
  const ready = useNightReady();
  const router = useRouter();
  const allPlayers = useNight((s) => s.players);
  const currentGame = useNight((s) => s.currentGame);
  const setCurrentGame = useNight((s) => s.setCurrentGame);
  const customTopics = useNight((s) => s.customPrompts[GAME]);
  const drawPrompt = useNight((s) => s.drawPrompt);
  const awardPoints = useNight((s) => s.awardPoints);
  const [lastSettings, setLastSettings] = useState<DebateSettings>();

  if (!ready) return <Screen title="Debate Arena">{null}</Screen>;

  const round = currentGame?.gameId === GAME ? (currentGame.state as DebateRound | null) : null;
  const playerIds = activePlayers(allPlayers).map((p) => p.id);
  const update = (state: DebateRound) =>
    setCurrentGame({ gameId: GAME, phase: state.phase, state });
  const drawTopic = (settings: DebateSettings) =>
    drawPrompt(GAME, [...prompts, ...customToPrompts(customTopics)], settings)?.text;

  if (!round) {
    return (
      <SettingsScreen
        playerCount={playerIds.length}
        initial={lastSettings}
        onStart={(settings) => {
          const topic = drawTopic(settings);
          if (topic) update(createDebate(settings, topic, playerIds));
        }}
      />
    );
  }

  const nameOf = (id: string) => allPlayers.find((p) => p.id === id)?.name ?? "Someone";
  const namesOn = (side: Side) => round.sides[side].map(nameOf).join(", ");
  const leave = (href: string) => {
    setCurrentGame(null);
    router.push(href);
  };
  const finish = (result: Side | "tie") => {
    // Points are added once, as the round moves to its result.
    const finished = finishDebate(round, result);
    update(finished);
    awardPoints(finished.awards, GAME);
  };

  const topic = <Big testId="topic">{round.topic}</Big>;
  const sides = (
    <dl className="grid grid-cols-2 gap-3">
      {(["for", "against"] as const).map((side) => (
        <div key={side} className={`rounded-3xl p-5 ${side === "for" ? "bg-coral" : "bg-aqua"}`}>
          <dt className="font-bold">{SIDE_NAMES[side]}</dt>
          <dd className="font-display text-2xl break-words">{namesOn(side)}</dd>
        </div>
      ))}
    </dl>
  );

  if (round.phase === "result") {
    return (
      <Screen title={round.result === "tie" ? "It's a tie!" : `${SIDE_NAMES[round.result!]} wins!`}>
        {topic}
        <RoundPoints awards={round.awards} nameOf={nameOf} />
        <RoundEnd
          onPlayAgain={() => {
            setLastSettings(round.settings);
            setCurrentGame(null);
          }}
          onLeave={leave}
        />
      </Screen>
    );
  }

  const speeches = getSpeeches(round.settings);
  const speech = speeches[round.speechIndex]!;
  const nextSpeech = speeches[round.speechIndex + 1];

  return (
    <>
      {round.phase === "topic" && (
        <Screen title="The matter is">
          {topic}
          {sides}
          <p className="text-lg">You don&apos;t have to believe it. You only have to win.</p>
          <Actions>
            <Button onClick={() => update({ ...round, phase: "prepare" })}>Start preparing</Button>
            <Button
              variant="secondary"
              onClick={() => update(createDebate(round.settings, round.topic, playerIds))}
            >
              Pick new people and sides
            </Button>
          </Actions>
        </Screen>
      )}
      {round.phase === "prepare" && (
        <Screen title="Prepare your points">
          {topic}
          <Timer label="Time to prepare" durationMs={round.settings.prepareMs} autoStart />
          {sides}
          <Actions>
            <Button
              className="wrap-anywhere"
              onClick={() => update({ ...round, phase: "speak", speechIndex: 0 })}
            >
              {namesOn("for")}, you&apos;re up
            </Button>
          </Actions>
        </Screen>
      )}
      {round.phase === "speak" && (
        <Screen title={`${SIDE_NAMES[speech.side]}: ${namesOn(speech.side)}`}>
          <Timer
            key={round.speechIndex}
            label={speech.kind === "opening" ? "Make your case" : "Reply to what they said"}
            durationMs={speech.ms}
          />
          {topic}
          <Actions>
            <Button
              onClick={() =>
                update(
                  nextSpeech
                    ? { ...round, speechIndex: round.speechIndex + 1 }
                    : { ...round, phase: "vote" },
                )
              }
            >
              {nextSpeech ? `Next: ${SIDE_NAMES[nextSpeech.side]}` : "Time to vote"}
            </Button>
          </Actions>
        </Screen>
      )}
      {round.phase === "vote" && (
        <Screen title="Who argued better?">
          {topic}
          <p className="text-lg">
            Debaters don&apos;t vote. Everybody else, raise your hand for the better argument, not
            the side you agree with.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["for", "against"] as const).map((side) => (
              <Button
                key={side}
                variant="secondary"
                className="min-h-20 flex-col"
                onClick={() => finish(side)}
              >
                <span>{SIDE_NAMES[side]} wins</span>
                <span className="max-w-full truncate text-sm">{namesOn(side)}</span>
              </Button>
            ))}
          </div>
          <Actions>
            <Button variant="secondary" onClick={() => finish("tie")}>
              It&apos;s a tie
            </Button>
          </Actions>
        </Screen>
      )}
      <RoundControls
        skip={
          round.phase === "topic" || round.phase === "prepare"
            ? {
                label: "Skip this topic",
                question: "Is this topic wrong for the group? Get a different one.",
                confirm: "Yes, new topic",
                onSkip: () =>
                  update({
                    ...round,
                    phase: "topic",
                    topic: drawTopic(round.settings) ?? round.topic,
                  }),
              }
            : undefined
        }
        onEnd={() => leave("/games")}
      />
    </>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/Button";
import { RoundControls } from "@/components/RoundControls";
import { RoundPoints } from "@/components/RoundPoints";
import { Screen } from "@/components/Screen";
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

  const topic = (
    <p
      data-testid="topic"
      className="text-[clamp(1.5rem,4.5vw,3.75rem)] leading-tight font-black text-balance break-words"
    >
      {round.topic}
    </p>
  );
  const sides = (
    <dl className="grid gap-4 sm:grid-cols-2">
      {(["for", "against"] as const).map((side) => (
        <div
          key={side}
          className={`rounded-3xl border-2 border-ink p-5 ${side === "for" ? "bg-accent" : "bg-surface"}`}
        >
          <dt className="text-xl font-bold">{SIDE_NAMES[side]}</dt>
          <dd className="text-3xl font-black break-words">{namesOn(side)}</dd>
        </div>
      ))}
    </dl>
  );

  if (round.phase === "result") {
    return (
      <Screen
        title={round.result === "tie" ? "It's a tie!" : `${SIDE_NAMES[round.result!]} wins!`}
      >
        {topic}
        <RoundPoints awards={round.awards} nameOf={nameOf} />
        <Button
          className="min-h-16 text-xl"
          onClick={() => {
            setLastSettings(round.settings);
            setCurrentGame(null);
          }}
        >
          Play again
        </Button>
        <Button variant="secondary" onClick={() => leave("/leaderboard")}>
          See the scores
        </Button>
        <Button variant="secondary" onClick={() => leave("/games")}>
          Choose another game
        </Button>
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
          <Button
            className="min-h-16 text-xl"
            onClick={() => update({ ...round, phase: "prepare" })}
          >
            Start preparing
          </Button>
          <Button
            variant="secondary"
            onClick={() => update(createDebate(round.settings, round.topic, playerIds))}
          >
            Pick new people and sides
          </Button>
        </Screen>
      )}
      {round.phase === "prepare" && (
        <Screen title="Prepare your points">
          {topic}
          <Timer label="Time to prepare" durationMs={round.settings.prepareMs} autoStart />
          {sides}
          <Button
            className="min-h-16 text-xl"
            onClick={() => update({ ...round, phase: "speak", speechIndex: 0 })}
          >
            {namesOn("for")}, you&apos;re up
          </Button>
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
          <Button
            className="min-h-16 text-xl"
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
        </Screen>
      )}
      {round.phase === "vote" && (
        <Screen title="Who argued better?">
          {topic}
          <p className="text-xl">
            Debaters don&apos;t vote. Everybody else, raise your hand for the better argument, not
            the side you agree with.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["for", "against"] as const).map((side) => (
              <Button
                key={side}
                variant={side === "for" ? "accent" : "secondary"}
                className="min-h-24 flex-col text-xl"
                onClick={() => finish(side)}
              >
                <span>{SIDE_NAMES[side]} wins</span>
                <span className="max-w-full truncate text-base">{namesOn(side)}</span>
              </Button>
            ))}
          </div>
          <Button variant="secondary" className="min-h-14" onClick={() => finish("tie")}>
            It&apos;s a tie
          </Button>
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

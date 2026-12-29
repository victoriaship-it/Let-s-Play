"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/Button";
import { RoundControls } from "@/components/RoundControls";
import { RoundPoints } from "@/components/RoundPoints";
import { Screen } from "@/components/Screen";
import { SecretReveal } from "@/components/SecretReveal";
import { activePlayers } from "@/core/players/players";
import { useNight, useNightReady } from "@/core/session/store";
import { playTimeUp, prepareSound } from "@/core/sound";
import { formatTime } from "@/core/timer/timer";
import { useTimer } from "@/core/timer/useTimer";
import { prompts } from "../content";
import {
  confirmTurn,
  createCharades,
  endTurn,
  getTurn,
  type CharadesRound,
  type CharadesSettings,
} from "../rules";
import { SettingsScreen } from "./SettingsScreen";

const GAME = "charades";

export function PlayScreen() {
  const ready = useNightReady();
  const router = useRouter();
  const allPlayers = useNight((s) => s.players);
  const currentGame = useNight((s) => s.currentGame);
  const setCurrentGame = useNight((s) => s.setCurrentGame);
  const drawPrompt = useNight((s) => s.drawPrompt);
  const awardPoints = useNight((s) => s.awardPoints);
  const [lastSettings, setLastSettings] = useState<CharadesSettings>();

  if (!ready) return <Screen title="Charades">{null}</Screen>;

  const round = currentGame?.gameId === GAME ? (currentGame.state as CharadesRound | null) : null;
  const update = (state: CharadesRound) =>
    setCurrentGame({ gameId: GAME, phase: state.phase, state });

  if (!round) {
    return (
      <SettingsScreen
        players={activePlayers(allPlayers)}
        initial={lastSettings}
        onStart={(settings, teams) => update(createCharades(settings, teams))}
      />
    );
  }

  const nameOf = (id: string) => allPlayers.find((p) => p.id === id)?.name ?? "Someone";
  const { team, actorId, number, isLast } = getTurn(round);
  const actor = nameOf(actorId);
  const nextPrompt = () => drawPrompt(GAME, prompts, round.settings)?.text ?? "Anything you like";
  const leave = (href: string) => {
    setCurrentGame(null);
    router.push(href);
  };

  if (round.phase === "result") {
    return (
      <Screen title={round.awards.length ? "That's the game!" : "Nobody guessed anything!"}>
        <TeamScores round={round} />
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

  return (
    <>
      {round.phase === "ready" && (
        <Screen title={`Pass to ${actor}`}>
          <p className="text-xl">
            {actor} is acting. Only {team.name} guesses:{" "}
            {team.playerIds
              .filter((id) => id !== actorId)
              .map(nameOf)
              .join(", ")}
            .
          </p>
          <p className="font-bold">
            Turn {number} of {round.settings.turnsPerTeam}
          </p>
          <Button
            className="min-h-20 text-xl"
            onClick={() => {
              if (round.settings.sound) prepareSound();
              update({ ...round, phase: "play", prompt: nextPrompt() });
            }}
          >
            Start the clock
          </Button>
          {round.turn > 0 && <TeamScores round={round} />}
        </Screen>
      )}
      {round.phase === "play" && (
        <TurnScreen
          key={round.turn}
          round={round}
          actor={actor}
          onAttempt={(correct) =>
            update({
              ...round,
              attempts: [...round.attempts, { text: round.prompt, correct }],
              prompt: nextPrompt(),
            })
          }
          onTimeUp={() => {
            if (round.settings.sound) playTimeUp();
            update(endTurn(round));
          }}
        />
      )}
      {round.phase === "review" && (
        <div className="bg-ink text-paper">
          <Screen title="Time up!">
            <p className="text-xl">
              {team.name} got {round.attempts.filter((a) => a.correct).length}. Tick or untick
              anything that is wrong.
            </p>
            <ul className="grid gap-2">
              {round.attempts.map((attempt, index) => (
                <li key={index}>
                  <label className="flex min-h-14 items-center gap-3 rounded-2xl border-2 border-paper bg-surface px-4 text-lg font-bold text-ink has-checked:border-primary has-checked:bg-primary has-checked:text-white">
                    <input
                      type="checkbox"
                      className="size-6 shrink-0 accent-plum"
                      checked={attempt.correct}
                      onChange={() =>
                        update({
                          ...round,
                          attempts: round.attempts.map((other, i) =>
                            i === index ? { ...other, correct: !other.correct } : other,
                          ),
                        })
                      }
                    />
                    <span className="min-w-0 break-words">{attempt.text}</span>
                  </label>
                </li>
              ))}
            </ul>
            <Button
              variant="onDark"
              className="min-h-16 text-xl"
              onClick={() => {
                const next = confirmTurn(round);
                update(next);
                if (next.phase === "result") awardPoints(next.awards, GAME);
              }}
            >
              {isLast ? "Finish the game" : "Next team"}
            </Button>
          </Screen>
        </div>
      )}
      <RoundControls onEnd={() => leave("/games")} />
    </>
  );
}

function TurnScreen({
  round,
  actor,
  onAttempt,
  onTimeUp,
}: {
  round: CharadesRound;
  actor: string;
  onAttempt: (correct: boolean) => void;
  onTimeUp: () => void;
}) {
  const { remainingMs, running, start, pause, restart } = useTimer(round.settings.turnMs, {
    autoStart: true,
    onFinish: onTimeUp,
  });
  const correct = round.attempts.filter((a) => a.correct).length;

  return (
    <Screen title={`${actor} is acting`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          role="timer"
          className={`rounded-2xl px-4 text-5xl font-black tabular-nums sm:text-6xl ${remainingMs <= 10_000 ? "bg-ink text-paper" : "bg-surface text-primary"}`}
        >
          {formatTime(remainingMs)}
        </p>
        <p className="text-2xl font-black">{correct} correct</p>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={running ? pause : start}>
            {running ? "Pause" : "Resume"}
          </Button>
          <Button variant="secondary" onClick={restart}>
            Restart
          </Button>
        </div>
      </div>
      <SecretReveal compact secretKey={`${round.attempts.length}`}>
        <span className="break-words">{round.prompt}</span>
      </SecretReveal>
      <div className="sticky bottom-0 -mt-3 grid grid-cols-[1fr_2fr] gap-4 bg-paper py-3">
        <Button
          variant="secondary"
          className="min-h-20 border-dashed text-xl"
          disabled={!running}
          onClick={() => onAttempt(false)}
        >
          Skip
        </Button>
        <Button
          className="min-h-20 text-2xl"
          disabled={!running}
          onClick={() => onAttempt(true)}
        >
          ✓ Correct
        </Button>
      </div>
    </Screen>
  );
}

function TeamScores({ round }: { round: CharadesRound }) {
  return (
    <ul className="grid gap-2" aria-label="Team scores">
      {[...round.teams]
        .sort((a, b) => (round.correctByTeam[b.id] ?? 0) - (round.correctByTeam[a.id] ?? 0))
        .map((team) => (
          <li
            key={team.id}
            className="flex justify-between rounded-2xl bg-accent px-4 py-3 text-lg font-black"
          >
            <span>{team.name}</span>
            <span className="tabular-nums">{round.correctByTeam[team.id] ?? 0} correct</span>
          </li>
        ))}
    </ul>
  );
}

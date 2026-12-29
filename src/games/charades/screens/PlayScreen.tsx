"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/Button";
import { PassPicture } from "@/components/PassPicture";
import { RoundControls } from "@/components/RoundControls";
import { RoundEnd } from "@/components/RoundEnd";
import { RoundPoints } from "@/components/RoundPoints";
import { Actions, Screen } from "@/components/Screen";
import { SecretReveal } from "@/components/SecretReveal";
import { activePlayers } from "@/core/players/players";
import { useNight, useNightReady } from "@/core/session/store";
import { playTimeUp, prepareSound } from "@/core/sound";
import { teamsNow } from "@/core/teams/teams";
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

  const saved = currentGame?.gameId === GAME ? (currentGame.state as CharadesRound | null) : null;
  const round =
    saved && saved.phase !== "result"
      ? {
          ...saved,
          teams: teamsNow(
            saved.teams,
            activePlayers(allPlayers).map((p) => p.id),
          ),
        }
      : saved;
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
  const guessers = team.playerIds.filter((id) => id !== actorId).map(nameOf);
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

  return (
    <>
      {round.phase === "ready" && (
        <Screen title={`Pass to ${actor}`}>
          <p className="text-lg">
            {actor} is acting.{" "}
            {guessers.length
              ? `Only ${team.name} guesses: ${guessers.join(", ")}.`
              : `${team.name} has nobody left to guess, so borrow one person from another team.`}
          </p>
          <p className="font-bold">
            Turn {number} of {round.settings.turnsPerTeam}
          </p>
          {round.turn > 0 ? <TeamScores round={round} /> : <PassPicture />}
          <Actions>
            <Button
              onClick={() => {
                if (round.settings.sound) prepareSound();
                update({ ...round, phase: "play", prompt: nextPrompt() });
              }}
            >
              Start the clock
            </Button>
          </Actions>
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
        <Screen title="Time up!">
          <p className="text-lg">
            {team.name} got {round.attempts.filter((a) => a.correct).length}. Tick or untick
            anything that is wrong.
          </p>
          <ul className="grid gap-2">
            {round.attempts.map((attempt, index) => (
              <li key={index}>
                <label className="flex min-h-12 items-center gap-3 rounded-2xl border-2 border-line bg-surface px-4 font-bold has-checked:border-primary has-checked:bg-primary has-checked:text-white">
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
          <Actions>
            <Button
              onClick={() => {
                const next = confirmTurn(round);
                update(next);
                if (next.phase === "result") awardPoints(next.awards, GAME);
              }}
            >
              {isLast ? "Finish the game" : "Next team"}
            </Button>
          </Actions>
        </Screen>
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
    saveAs: `${GAME}:turn-${round.turn}`,
    onFinish: onTimeUp,
  });
  const correct = round.attempts.filter((a) => a.correct).length;

  return (
    <Screen title={`${actor} is acting`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          role="timer"
          className={`rounded-2xl px-4 font-display text-4xl leading-tight tabular-nums sm:text-5xl ${remainingMs <= 10_000 ? "bg-ink text-paper" : "bg-paper"}`}
        >
          {formatTime(remainingMs)}
        </p>
        <p className="font-bold">{correct} correct</p>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={running ? pause : start}>
            {running ? "Pause" : "Resume"}
          </Button>
          <Button variant="secondary" onClick={restart}>
            Restart
          </Button>
        </div>
      </div>
      {running ? (
        <SecretReveal compact secretKey={`${round.attempts.length}`}>
          <span className="break-words">{round.prompt}</span>
        </SecretReveal>
      ) : (
        <p className="grid min-h-28 place-items-center rounded-2xl border-2 border-dashed border-line bg-paper p-3 text-center font-bold">
          The clock is stopped, so the word is hidden.
        </p>
      )}
      <div className="sticky bottom-0 z-10 mt-auto grid grid-cols-[1fr_2fr] gap-3 bg-surface py-3">
        <Button
          variant="secondary"
          className="min-h-16 text-lg"
          disabled={!running}
          onClick={() => onAttempt(false)}
        >
          Skip
        </Button>
        <Button className="min-h-16 text-lg" disabled={!running} onClick={() => onAttempt(true)}>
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
            className="flex justify-between rounded-2xl bg-paper px-4 py-2.5 font-bold"
          >
            <span>{team.name}</span>
            <span className="tabular-nums">{round.correctByTeam[team.id] ?? 0} correct</span>
          </li>
        ))}
    </ul>
  );
}

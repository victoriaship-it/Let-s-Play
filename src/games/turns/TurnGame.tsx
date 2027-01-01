"use client";

import { useRouter } from "next/navigation";
import { useState, type ComponentType } from "react";
import { Button } from "@/components/Button";
import { CategoryChoices, Choice, ChoiceGroup, toggleItem } from "@/components/Choices";
import { CustomPrompts } from "@/components/CustomPrompts";
import { PlayerFace } from "@/components/PlayerFace";
import { RoundControls } from "@/components/RoundControls";
import { RoundEnd } from "@/components/RoundEnd";
import { RoundPoints } from "@/components/RoundPoints";
import { MoreOptions } from "@/components/MoreOptions";
import { Actions, Screen } from "@/components/Screen";
import { customToPrompts, filterPrompts, type PromptFilter } from "@/core/content/prompts";
import { activePlayers } from "@/core/players/players";
import type { Award } from "@/core/scoring/scoring";
import { useNight, useNightReady } from "@/core/session/store";
import type { GameId, Player, Prompt } from "@/core/types";
import { suggestPresenters } from "../powerpoint-party/rules";
import {
  createTurnRound,
  endTurn,
  reopenTurn,
  withoutLeavers,
  type TurnRound,
  type TurnSettings,
} from "./rules";

export type Draw = (prompts: readonly Prompt[], filter?: PromptFilter) => Prompt;

export type TurnProps<Card> = {
  phase: string;
  card: Card;
  /** The person in the spotlight. */
  playerId: string;
  playerIds: string[];
  nameOf: (playerId: string) => string;
  talkMs: number;
  /** Only for games with prepareSeconds. */
  prepareMs: number;
  /** For the timer of this turn. */
  timerKey: string;
  go: (phase: string, card?: Card) => void;
  /** Ends the turn and moves to the "reveal" phase. */
  finish: (awards: Award[], card?: Card) => void;
};

export type TurnGameConfig<Card> = {
  id: GameId;
  name: string;
  /** The main list, which the categories and the group's own entries belong to. */
  prompts: readonly Prompt[];
  categories: readonly string[];
  /** What one prompt is called, such as "product" and "products". */
  noun: [one: string, many: string];
  whoLegend: string;
  /** Without it, people cannot add their own. */
  customExample?: string;
  /** Choices for a time to think before talking. Without it, there is none. */
  prepareSeconds?: readonly number[];
  defaultPrepareSeconds?: number;
  talkLegend: string;
  talkSeconds: readonly number[];
  defaultSeconds: number;
  firstPhase: string;
  /** Where the result of a turn is chosen. "Change the result" goes back here. */
  decidePhase: string;
  /** Prompts can be swapped with "Skip" during these phases. */
  skipPhases: readonly string[];
  deal: (draw: Draw, main: () => Prompt, playerId: string, playerIds: string[]) => Card;
  Turn: ComponentType<TurnProps<Card>>;
};

export function TurnGame<Card>({ config }: { config: TurnGameConfig<Card> }) {
  const { id, name, Turn } = config;
  const ready = useNightReady();
  const router = useRouter();
  const allPlayers = useNight((s) => s.players);
  const currentGame = useNight((s) => s.currentGame);
  const setCurrentGame = useNight((s) => s.setCurrentGame);
  const custom = useNight((s) => s.customPrompts[id]);
  const drawPrompt = useNight((s) => s.drawPrompt);
  const awardPoints = useNight((s) => s.awardPoints);
  const [lastSettings, setLastSettings] = useState<TurnSettings>();

  if (!ready) return <Screen title={name}>{null}</Screen>;

  const update = (state: TurnRound<Card>) =>
    setCurrentGame({ gameId: id, phase: state.phase, state });
  const players = activePlayers(allPlayers);
  const playerIds = players.map((p) => p.id);
  const saved = currentGame?.gameId === id ? (currentGame.state as TurnRound<Card> | null) : null;
  const round = saved && withoutLeavers(saved, playerIds);

  if (!round || round.order.length === 0) {
    return (
      <Settings
        config={config}
        players={players}
        initial={lastSettings}
        onStart={(settings, ids) => update(createTurnRound<Card>(settings, ids))}
      />
    );
  }

  const nameOf = (playerId: string) => allPlayers.find((p) => p.id === playerId)?.name ?? "Someone";
  const leave = (href: string) => {
    setCurrentGame(null);
    router.push(href);
  };
  const startTurn = (turn: number, from = round) => {
    const draw: Draw = (prompts, filter) => drawPrompt(id, prompts, filter)!;
    const main = () =>
      draw([...config.prompts, ...customToPrompts(custom)], {
        categories: from.settings.categories,
      });
    update({
      ...from,
      turn,
      phase: config.firstPhase,
      card: config.deal(draw, main, from.order[turn]!, playerIds),
      turnAwards: [],
    });
  };

  if (round.phase === "result") {
    return (
      <Screen title={round.awards.length ? "Round over" : "Nobody scored"}>
        {round.awards.length > 0 ? (
          <RoundPoints awards={round.awards} nameOf={nameOf} />
        ) : (
          <p className="text-lg">A hard room. Try again and beg better.</p>
        )}
        <RoundEnd
          awards={round.awards}
          nameOf={nameOf}
          onPlayAgain={() => {
            setLastSettings(round.settings);
            setCurrentGame(null);
          }}
          onLeave={leave}
        />
      </Screen>
    );
  }

  const controls = (
    <RoundControls
      skip={
        config.skipPhases.includes(round.phase)
          ? {
              label: `Skip this ${config.noun[0]}`,
              question: `Is this ${config.noun[0]} wrong for the group? Get a different one.`,
              confirm: `Yes, new ${config.noun[0]}`,
              onSkip: () => startTurn(round.turn),
            }
          : undefined
      }
      onEnd={() => leave("/games")}
    />
  );

  if (round.phase === "order" || round.card === null) {
    return (
      <>
        <Screen title="Running order">
          <ol className="grid gap-2">
            {round.order.map((playerId, index) => (
              <li
                key={playerId}
                className="flex items-center gap-3 rounded-2xl bg-paper px-4 py-2 font-bold"
              >
                <span className="w-6 tabular-nums">{index + 1}</span>
                <PlayerFace playerId={playerId} className="size-10" />
                <span className="min-w-0 wrap-anywhere">{nameOf(playerId)}</span>
              </li>
            ))}
          </ol>
          <Actions>
            <Button className="wrap-anywhere" onClick={() => startTurn(0)}>
              Start with {nameOf(round.order[0]!)}
            </Button>
            <Button
              variant="secondary"
              onClick={() => update(createTurnRound<Card>(round.settings, round.order))}
            >
              Shuffle again
            </Button>
          </Actions>
        </Screen>
        {controls}
      </>
    );
  }

  const nextId = round.order[round.turn + 1];
  return (
    <>
      <Turn
        key={`${round.turn}-${round.phase}`}
        phase={round.phase}
        card={round.card}
        playerId={round.order[round.turn]!}
        playerIds={playerIds}
        nameOf={nameOf}
        talkMs={round.settings.talkMs}
        prepareMs={round.settings.prepareMs ?? (config.defaultPrepareSeconds ?? 0) * 1000}
        timerKey={`${id}:turn-${round.turn}`}
        go={(phase, card = round.card!) => update({ ...round, phase, card })}
        finish={(awards, card = round.card!) => update(endTurn({ ...round, card }, awards))}
      />
      {round.phase === "reveal" && (
        <div className="flex flex-1 flex-col gap-5 pt-2">
          {round.turnAwards.length > 0 && <RoundPoints awards={round.turnAwards} nameOf={nameOf} />}
          <Actions>
            <Button
              className="wrap-anywhere"
              onClick={() => {
                if (nextId) return startTurn(round.turn + 1);
                // Points are added once, as the round moves to its result.
                update({ ...round, phase: "result" });
                awardPoints(round.awards, id);
              }}
            >
              {nextId ? `Next up: ${nameOf(nextId)}` : "Finish the round"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => update(reopenTurn(round, config.decidePhase))}
            >
              Change the result
            </Button>
          </Actions>
        </div>
      )}
      {controls}
    </>
  );
}

function Settings<Card>({
  config,
  players,
  initial,
  onStart,
}: {
  config: TurnGameConfig<Card>;
  players: readonly Player[];
  initial?: TurnSettings;
  onStart: (settings: TurnSettings, playerIds: string[]) => void;
}) {
  const { id, categories, prompts, noun, customExample } = config;
  const custom = useNight((s) => s.customPrompts[id]);
  const [chosen, setChosen] = useState(() => suggestPresenters(players.map((p) => p.id)));
  const [settings, setSettings] = useState<TurnSettings>(
    initial ?? {
      categories: [...categories, "custom"],
      talkMs: config.defaultSeconds * 1000,
      prepareMs: (config.defaultPrepareSeconds ?? 0) * 1000,
    },
  );

  const count = settings.categories.length
    ? filterPrompts([...prompts, ...customToPrompts(custom)], settings).length
    : 0;
  const problem =
    chosen.length === 0
      ? "Pick at least one person."
      : count === 0
        ? "Pick at least one category."
        : null;

  return (
    <Screen title="Set up the game">
      <ChoiceGroup legend={config.whoLegend}>
        {players.map((player) => (
          <Choice
            key={player.id}
            checked={chosen.includes(player.id)}
            onChange={() => setChosen(toggleItem(chosen, player.id))}
          >
            {player.name}
          </Choice>
        ))}
      </ChoiceGroup>
      {players.length >= 10 && (
        <p>We picked 6 at random so nobody waits too long. Change it if you like.</p>
      )}
      {customExample && <CustomPrompts gameId={id} example={customExample} noun={noun} />}
      <MoreOptions hint="Time and categories">
        {config.prepareSeconds && (
          <ChoiceGroup legend="Time to prepare">
            {config.prepareSeconds.map((seconds) => (
              <Choice
                key={seconds}
                type="radio"
                name="prepare"
                checked={settings.prepareMs === seconds * 1000}
                onChange={() => setSettings({ ...settings, prepareMs: seconds * 1000 })}
              >
                {seconds} sec
              </Choice>
            ))}
          </ChoiceGroup>
        )}
        <ChoiceGroup legend={config.talkLegend}>
          {config.talkSeconds.map((seconds) => (
            <Choice
              key={seconds}
              type="radio"
              name="talk"
              checked={settings.talkMs === seconds * 1000}
              onChange={() => setSettings({ ...settings, talkMs: seconds * 1000 })}
            >
              {seconds} sec
            </Choice>
          ))}
        </ChoiceGroup>
        <CategoryChoices
          all={customExample && custom.length ? ["custom", ...categories] : categories}
          labels={{ custom: `Your own ${noun[1]}` }}
          chosen={settings.categories}
          onChange={(list) => setSettings({ ...settings, categories: list })}
        />
      </MoreOptions>
      <Actions
        note={
          <p role="status" className="text-sm font-bold">
            {problem ??
              `${chosen.length} ${chosen.length === 1 ? "turn" : "turns"}. ${count} ${noun[count === 1 ? 0 : 1]} to pick from.`}
          </p>
        }
      >
        <Button disabled={problem !== null} onClick={() => onStart(settings, chosen)}>
          Set the order
        </Button>
      </Actions>
    </Screen>
  );
}

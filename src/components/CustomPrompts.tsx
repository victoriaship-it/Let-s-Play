"use client";

import { useState } from "react";
import { cleanName } from "@/core/players/players";
import { useNight } from "@/core/session/store";
import type { GameId } from "@/core/types";
import { Button } from "./Button";

const MAX_LENGTH = 120;

/** The group's own topics. They stay on this device and are always shown as plain text. */
export function CustomPrompts({
  gameId,
  example,
  noun = ["topic", "topics"],
}: {
  gameId: GameId;
  example: string;
  noun?: readonly [one: string, many: string];
}) {
  const topics = useNight((s) => s.customPrompts[gameId]);
  const setCustomPrompts = useNight((s) => s.setCustomPrompts);
  const [draft, setDraft] = useState("");
  const [problem, setProblem] = useState("");

  return (
    <section aria-labelledby="own-topics" className="grid gap-2">
      <h2 id="own-topics" className="font-sans text-base font-bold tracking-normal">
        Your own {noun[1]}
      </h2>
      <form
        className="grid gap-1"
        onSubmit={(event) => {
          event.preventDefault();
          const text = cleanName(draft);
          if (!text) return setProblem(`Type your ${noun[0]} first.`);
          if (topics.some((t) => t.toLowerCase() === text.toLowerCase())) {
            return setProblem("You already added that one.");
          }
          setCustomPrompts(gameId, [...topics, text]);
          setDraft("");
          setProblem("");
        }}
      >
        <div className="flex gap-2">
          <input
            aria-label={`New ${noun[0]}`}
            aria-describedby="own-topics-help"
            maxLength={MAX_LENGTH}
            className="min-h-12 w-full min-w-0 rounded-2xl border-2 border-line bg-surface px-4"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <Button type="submit" variant="secondary">
            Add
          </Button>
        </div>
        <p id="own-topics-help" role="status" className="text-sm">
          {problem || `Inside jokes stay on this device. Try: ${example}`}
        </p>
      </form>
      <ul className="grid gap-2">
        {topics.map((topic) => (
          <li key={topic} className="flex items-center gap-2 rounded-2xl bg-paper p-1.5 pl-4">
            <span className="min-w-0 flex-1 wrap-anywhere">{topic}</span>
            <Button
              variant="secondary"
              aria-label={`Remove ${topic}`}
              onClick={() =>
                setCustomPrompts(
                  gameId,
                  topics.filter((other) => other !== topic),
                )
              }
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

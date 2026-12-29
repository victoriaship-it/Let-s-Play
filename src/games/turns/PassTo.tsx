"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/Button";
import { Screen } from "@/components/Screen";
import { SecretReveal } from "@/components/SecretReveal";

/**
 * Gives one person the device and shows them a secret. Whether they are ready is kept only in
 * memory, so a refresh always goes back to "Pass to [name]".
 */
export function PassTo({
  name,
  hint,
  children,
  onDone,
}: {
  name: string;
  hint: string;
  children: ReactNode;
  onDone: () => void;
}) {
  const [ready, setReady] = useState(false);
  const [seen, setSeen] = useState(false);

  if (!ready) {
    return (
      <Screen title={`Pass to ${name}`}>
        <p className="text-xl">{hint} Everybody else, look away.</p>
        <Button className="min-h-20 text-xl wrap-anywhere" onClick={() => setReady(true)}>
          I&apos;m {name}
        </Button>
      </Screen>
    );
  }
  return (
    <Screen title={name}>
      <SecretReveal onSeen={() => setSeen(true)}>{children}</SecretReveal>
      <Button className="min-h-16 text-xl" disabled={!seen} onClick={onDone}>
        {seen ? "Hidden. Show everybody" : "Check your secret first"}
      </Button>
    </Screen>
  );
}

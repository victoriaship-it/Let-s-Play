"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/Button";
import { Actions, Screen } from "@/components/Screen";
import { PassPicture } from "@/components/PassPicture";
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
        <p className="text-lg">{hint} Everybody else, look away.</p>
        <PassPicture />
        <Actions>
          <Button className="wrap-anywhere" onClick={() => setReady(true)}>
            I&apos;m {name}
          </Button>
        </Actions>
      </Screen>
    );
  }
  return (
    <Screen title={name}>
      <SecretReveal onSeen={() => setSeen(true)}>{children}</SecretReveal>
      <Actions>
        <Button disabled={!seen} onClick={onDone}>
          {seen ? "Hidden. Show everybody" : "Check your secret first"}
        </Button>
      </Actions>
    </Screen>
  );
}

"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/Button";
import { PassPicture } from "@/components/PassPicture";
import { Actions, Screen } from "@/components/Screen";
import { SlowButton } from "@/components/SlowButton";

/** Long enough that a double tap on "I'm Ada" cannot also press the next button. */
const READ_MS = 700;

/**
 * Gives one person the device, then shows them a secret as soon as they say who they are. The secret
 * is not in the page before that. Whether they are ready is kept only in memory, so a refresh, or
 * leaving the page, goes back to "Pass to [name]".
 */
export function PassTo({
  playerId,
  name,
  hint,
  children,
  done = "Hide it and carry on",
  onDone,
}: {
  playerId: string;
  name: string;
  hint: string;
  children: ReactNode;
  /** The button that hides the secret and moves on. */
  done?: string;
  onDone: () => void;
}) {
  const [ready, setReady] = useState(false);
  const [read, setRead] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => setRead(true), READ_MS);
    const hide = () => {
      setReady(false);
      setRead(false);
    };
    window.addEventListener("pagehide", hide);
    document.addEventListener("visibilitychange", hide);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", hide);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [ready]);

  if (!ready) {
    return (
      <Screen title={`Pass to ${name}`}>
        <p className="text-lg">{hint} Everybody else, look away.</p>
        <PassPicture playerId={playerId} />
        <Actions>
          <SlowButton className="wrap-anywhere" onClick={() => setReady(true)}>
            I&apos;m {name}, show me
          </SlowButton>
        </Actions>
      </Screen>
    );
  }
  return (
    <Screen title={`Only ${name} should see this`}>
      <div
        data-testid="secret"
        className="grid min-h-52 place-items-center rounded-3xl bg-accent p-6 text-center text-[clamp(1.5rem,2.8vw,2.25rem)] leading-tight font-black"
      >
        {children}
      </div>
      <Actions>
        <Button disabled={!read} onClick={onDone}>
          {done}
        </Button>
      </Actions>
    </Screen>
  );
}

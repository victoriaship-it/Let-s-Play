"use client";

import { Button } from "./Button";
import { Actions, Screen } from "./Screen";

/** Shown when a round cannot carry on because somebody in it was removed. */
export function SomebodyLeft({
  names,
  children,
  action,
  onAction,
}: {
  names: readonly string[];
  children: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <Screen title={`${names.join(" and ")} left the game`}>
      <p className="text-lg">{children}</p>
      <Actions>
        <Button onClick={onAction}>{action}</Button>
      </Actions>
    </Screen>
  );
}

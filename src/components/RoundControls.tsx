"use client";

import { useState } from "react";
import { Button } from "./Button";

type Skip = {
  label: string;
  question: string;
  confirm: string;
  onSkip: () => void;
};

/** Quiet host controls under every round. Both ask before doing anything. */
export function RoundControls({
  skip,
  onEnd,
}: {
  skip?: Skip;
  onEnd: () => void;
}) {
  const [asking, setAsking] = useState<"skip" | "end" | null>(null);
  const isSkip = asking === "skip" && skip !== undefined;

  return (
    <footer className="mx-auto grid max-w-4xl gap-3 px-4 pb-8">
      {isSkip || asking === "end" ? (
        <div className="grid gap-3 rounded-md bg-surface p-4">
          <p className="font-bold">
            {isSkip
              ? skip.question
              : "End this round? Nobody gets points for it."}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="accent"
              onClick={() => {
                setAsking(null);
                if (isSkip) skip.onSkip();
                else onEnd();
              }}
            >
              {isSkip ? skip.confirm : "Yes, end it"}
            </Button>
            <Button
              variant="secondary"
              autoFocus
              onClick={() => setAsking(null)}
            >
              No, carry on
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-6">
          {skip && (
            <button
              className="min-h-11 underline"
              onClick={() => setAsking("skip")}
            >
              {skip.label}
            </button>
          )}
          <button
            className="min-h-11 underline"
            onClick={() => setAsking("end")}
          >
            End round
          </button>
        </div>
      )}
    </footer>
  );
}

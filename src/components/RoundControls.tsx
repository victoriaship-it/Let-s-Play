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
  endLabel = "End round",
  endQuestion = "End this round? Nobody gets points for it.",
  onEnd,
}: {
  skip?: Skip;
  endLabel?: string;
  endQuestion?: string;
  onEnd: () => void;
}) {
  const [asking, setAsking] = useState<"skip" | "end" | null>(null);
  const isSkip = asking === "skip" && skip !== undefined;

  return (
    <footer className="grid gap-3">
      {isSkip || asking === "end" ? (
        <div className="grid gap-3 rounded-2xl bg-paper p-4">
          <p className="font-bold">{isSkip ? skip.question : endQuestion}</p>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => {
                setAsking(null);
                if (isSkip) skip.onSkip();
                else onEnd();
              }}
            >
              {isSkip ? skip.confirm : "Yes, end it"}
            </Button>
            <Button variant="secondary" autoFocus onClick={() => setAsking(null)}>
              No, carry on
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-6 text-sm">
          {skip && (
            <button className="min-h-11 underline" onClick={() => setAsking("skip")}>
              {skip.label}
            </button>
          )}
          <button className="min-h-11 underline" onClick={() => setAsking("end")}>
            {endLabel}
          </button>
        </div>
      )}
    </footer>
  );
}

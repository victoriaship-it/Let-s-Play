"use client";

import { createContext, useContext, type ReactNode } from "react";
import { fitText } from "./fitText";
import { StartAtTop } from "./StartAtTop";

/** Set inside a game, where the Stage gives the page its margins. The intro goes under the title. */
export const StageContext = createContext<{ intro?: ReactNode } | null>(null);

/** Shared page frame: a title, then the content. Put the page's buttons in <Actions>. */
export function Screen({ title, children }: { title: string; children: ReactNode }) {
  const stage = useContext(StageContext);
  const onStage = stage !== null;
  return (
    <main
      className={`flex min-w-0 flex-col gap-5 sm:gap-6 ${onStage ? "has-[[data-actions]]:flex-1" : "gutter py-6 sm:py-10"}`}
    >
      <StartAtTop step={title} />
      <h1
        className="leading-[1.1] text-balance break-words"
        style={fitText(
          title,
          onStage ? "clamp(1.75rem, 2.6vw, 2.25rem)" : "clamp(2rem, 3.4vw, 3rem)",
        )}
      >
        {title}
      </h1>
      {stage?.intro}
      {children}
    </main>
  );
}

/**
 * The buttons that move things on. On a phone, and in a game on any screen, they stay at the bottom
 * while the rest scrolls, so nobody has to look for them.
 */
export function Actions({ note, children }: { note?: ReactNode; children: ReactNode }) {
  const onStage = useContext(StageContext) !== null;
  return (
    <div
      data-actions
      className={`sticky bottom-0 z-10 grid gap-3 py-3 ${onStage ? "mt-auto bg-surface" : "bg-paper sm:static"}`}
    >
      {note}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3 *:min-h-13 sm:*:min-w-44 sm:*:px-7">
        {children}
      </div>
    </div>
  );
}

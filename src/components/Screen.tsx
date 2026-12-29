import type { ReactNode } from "react";
import { StartAtTop } from "./StartAtTop";

/** Shared page frame. Pass `game` to use that game's colours. */
export function Screen({
  title,
  game,
  children,
}: {
  title: string;
  game?: string;
  children: ReactNode;
}) {
  return (
    <main data-game={game} className="mx-auto grid w-full max-w-4xl gap-6 px-4 py-8">
      <StartAtTop step={title} />
      <h1 className="text-4xl font-black text-balance sm:text-6xl">{title}</h1>
      {children}
    </main>
  );
}

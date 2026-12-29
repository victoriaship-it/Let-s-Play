import type { ReactNode } from "react";
import { fitText } from "./fitText";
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
    <main
      data-game={game}
      className="mx-auto grid w-full grid-cols-[minmax(0,1fr)] max-w-4xl gap-6 px-4 py-5 sm:py-8"
    >
      <StartAtTop step={title} />
      <h1
        className="leading-[1.05] font-black text-balance break-words"
        style={fitText(title, "clamp(2.5rem, 7vw, 4rem)")}
      >
        {title}
      </h1>
      {children}
    </main>
  );
}

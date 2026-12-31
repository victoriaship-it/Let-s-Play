import type { ReactNode } from "react";
import { Plank, WoodPaint } from "./ayo/Wood";

/**
 * A wooden frame round a printed board. The board is its own picture under the pieces, so a phone
 * doesn't have to draw it again each time a piece moves.
 */
export const WoodFrame = ({
  viewBox,
  board,
  className,
  children,
}: {
  viewBox: string;
  board: ReactNode;
  className: string;
  /** The pieces: a drawing with the same viewBox. */
  children: ReactNode;
}) => (
  <div
    data-testid="framed-board"
    className={`relative mx-auto rounded-2xl p-1.5 shadow-[0_.8rem_1.1rem_-.5rem_rgba(23,21,43,.5)] sm:p-3.5 lg:rounded-3xl lg:p-4 ${className}`}
  >
    <WoodPaint />
    <div aria-hidden className="absolute inset-0 overflow-hidden rounded-[inherit]">
      <Plank carved={false} />
      {/* Where the four pieces of wood meet. */}
      <svg className="absolute inset-0 size-full" stroke="#3d200c" strokeOpacity=".7">
        <line x2="100%" y2="100%" />
        <line x1="100%" x2="0" y2="100%" />
      </svg>
      <span className="absolute inset-0 rounded-[inherit] shadow-[inset_0_2px_0_rgba(255,226,190,.55),inset_0_-4px_0_#4f2c14]" />
    </div>
    <div className="relative">
      <svg viewBox={viewBox} aria-hidden className="block w-full rounded-sm">
        {board}
      </svg>
      <span
        aria-hidden
        className="absolute inset-0 rounded-sm shadow-[0_0_0_2px_#3d200c,inset_0_3px_7px_rgba(30,14,6,.5)]"
      />
      <div className="absolute inset-0">{children}</div>
    </div>
  </div>
);

import type { ReactNode } from "react";

/** The line everybody in the room has to read. */
export function Big({ children, testId }: { children: ReactNode; testId?: string }) {
  return (
    <p
      data-testid={testId}
      className="rounded-2xl bg-accent p-6 text-[clamp(1.5rem,4vw,3.25rem)] leading-tight font-black text-balance break-words"
    >
      {children}
    </p>
  );
}

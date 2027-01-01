import type { ReactNode } from "react";

/** The line everybody in the room has to read. */
export function Big({ children, testId }: { children: ReactNode; testId?: string }) {
  return (
    <p
      data-testid={testId}
      className="rounded-3xl bg-accent p-5 font-display text-[clamp(1.5rem,2.8vw,2.5rem)] leading-tight text-balance wrap-anywhere sm:p-7"
    >
      {children}
    </p>
  );
}

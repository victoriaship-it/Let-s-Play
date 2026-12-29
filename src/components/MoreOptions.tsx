import type { ReactNode } from "react";

/** Settings most people never need, folded away. */
export function MoreOptions({ hint, children }: { hint: string; children: ReactNode }) {
  return (
    <details className="group rounded-3xl bg-paper">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="font-bold">More options</span>
          <span className="block text-sm">{hint}</span>
        </span>
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="size-6 shrink-0 transition-transform group-open:rotate-180"
        >
          <path
            d="M5 9l7 7 7-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </summary>
      <div className="grid gap-5 px-5 pt-1 pb-6">{children}</div>
    </details>
  );
}

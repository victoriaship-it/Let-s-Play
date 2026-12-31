import { useEffect, useRef } from "react";

/** Runs something once after a wait. It starts again when `key` changes, and null means don't. */
export function useAfter(ms: number | null, run: () => void, key: unknown) {
  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    if (ms === null) return;
    const timer = setTimeout(() => latest.current(), ms);
    return () => clearTimeout(timer);
  }, [ms, key]);
}

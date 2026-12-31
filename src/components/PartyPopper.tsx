"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { spray } from "./Confetti";

const REST_MS = 2500;

/** Sprays when the mouse comes in. A phone has no mouse, so there it sprays on scrolling here. */
export function PartyPopper({ className, children }: { className?: string; children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const last = useRef(-REST_MS);

  const pop = () => {
    const now = performance.now();
    if (now - last.current < REST_MS || !paper.current) return;
    last.current = now;
    spray(paper.current);
  };

  useEffect(() => {
    if (!section.current || matchMedia("(hover: hover)").matches) return;
    const watcher = new IntersectionObserver(([entry]) => entry?.isIntersecting && pop(), {
      threshold: 0.4,
    });
    watcher.observe(section.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <section
      ref={section}
      onPointerEnter={(event) => event.pointerType === "mouse" && pop()}
      className={`relative ${className}`}
    >
      {children}
      <div
        ref={paper}
        aria-hidden
        data-testid="confetti"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      />
    </section>
  );
}

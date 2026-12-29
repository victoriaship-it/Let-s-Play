"use client";

import { useEffect, useRef, type ReactNode } from "react";

const COLOURS = ["#ff9470", "#ffcb52", "#58cdcb", "#dabfff", "#ffffff"];
const PER_SIDE = 45;
const REST_MS = 2500;

/** Paper flies up out of both bottom corners, slows down, then falls. */
function spray(box: HTMLElement) {
  const { width, height } = box.getBoundingClientRect();
  for (const side of [-1, 1]) {
    for (let i = 0; i < PER_SIDE; i++) {
      const paper = document.createElement("span");
      const size = 7 + Math.random() * 9;
      const shape = i % 3;
      paper.style.cssText = `position:absolute;bottom:0;${side < 0 ? "left" : "right"}:0;width:${size}px;height:${shape === 1 ? size * 2.2 : size}px;border-radius:${shape === 2 ? "50%" : "2px"};background:${COLOURS[i % COLOURS.length]};opacity:0`;
      box.append(paper);
      const x = -side * width * (0.04 + Math.random() * 0.5);
      const top = -height * (0.35 + Math.random() * 0.6);
      const spin = (Math.random() - 0.5) * 1400;
      const at = (dx: number, dy: number, turn: number) =>
        `translate(${dx}px, ${dy}px) rotate(${turn}deg) rotateX(${turn * 1.5}deg)`;
      paper.animate(
        [
          { transform: at(0, 0, 0), opacity: 1, easing: "cubic-bezier(.1,.7,.3,1)" },
          { transform: at(x, top, spin / 2), opacity: 1, offset: 0.35, easing: "ease-in" },
          { transform: at(x * 1.25, 30, spin), opacity: 1 },
        ],
        { duration: 2200 + Math.random() * 1400, delay: Math.random() * 180 },
      ).onfinish = () => paper.remove();
    }
  }
}

/** Sprays when the mouse comes in. A phone has no mouse, so there it sprays on scrolling here. */
export function PartyPopper({ className, children }: { className?: string; children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const last = useRef(-REST_MS);

  const pop = () => {
    const now = performance.now();
    if (now - last.current < REST_MS || !paper.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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

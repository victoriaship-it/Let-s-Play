"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

const COLOURS = ["#ff9470", "#ffcb52", "#58cdcb", "#dabfff", "#ffffff"];
const PER_SIDE = 45;

/** Paper flies up out of both bottom corners, slows down, then falls. */
export function spray(box: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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

/** Paper over the whole screen for whoever has just won. It never gets in the way of a tap. */
export function Confetti() {
  const paper = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = paper.current!;
    spray(box);
    return () => box.replaceChildren();
  }, []);
  return createPortal(
    <div
      ref={paper}
      aria-hidden
      data-testid="winner-confetti"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    />,
    document.body,
  );
}

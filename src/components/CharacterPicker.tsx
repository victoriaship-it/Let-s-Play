"use client";

import { useEffect, useRef, useState } from "react";
import { FACES, OUTFIT_NAMES, sameLook } from "@/core/players/looks";
import type { Face as FaceId, Look, Outfit } from "@/core/types";
import { OUTFITS, Person } from "./art/Person";
import { Button } from "./Button";
import { BACKDROP, Face } from "./PlayerFace";

const FACE_LABELS: Record<FaceId, string> = {
  tolu: "Afro and headband",
  bayo: "Purple cap and beard",
  chidinma: "Two buns and yellow glasses",
  sola: "High top",
  emeka: "Dreadlocks",
  halima: "Purple hijab",
  kunle: "Grey beard",
  ngozi: "Low cut and hoops",
  musa: "White cap",
  kemi: "Long braids and bow",
  dayo: "Headphones",
  mama: "Grey bun and glasses",
};
const OUTFIT_LABELS: Record<Outfit, string> = {
  coral: "Orange",
  sun: "Yellow",
  aqua: "Blue-green",
  plum: "Purple",
};

/** From the bottom of the screen on a phone, in the middle on a laptop. */
export function CharacterPicker({
  name,
  look: current,
  others,
  onPick,
  onClose,
}: {
  name: string;
  look: Look;
  /** What everybody else looks like. Nobody can choose the same. */
  others: readonly Look[];
  onPick: (look: Look) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [look, setLook] = useState<Look>(current);
  const taken = (wanted: Look) => others.some((other) => sameLook(other, wanted));

  useEffect(() => dialog.current?.showModal(), []);

  /** Keeps the clothes if it can. Otherwise the face comes with the first free colour. */
  const withFace = (face: FaceId): Look | undefined =>
    [look.outfit, ...OUTFIT_NAMES].map((outfit) => ({ face, outfit })).find((l) => !taken(l));

  return (
    <dialog
      ref={dialog}
      aria-label={`${name}'s character`}
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
      className="mx-auto mt-auto mb-0 max-h-[94dvh] w-full max-w-none overflow-y-auto rounded-t-3xl bg-surface text-ink backdrop:bg-[#17152b]/60 sm:my-auto sm:max-w-3xl sm:rounded-3xl"
    >
      <div className="grid gap-4 p-4 sm:grid-cols-[15rem_1fr] sm:gap-8 sm:p-8">
        <div
          className={`flex items-end gap-4 overflow-hidden rounded-2xl px-4 pt-3 sm:flex-col sm:items-center sm:justify-between sm:pt-6 ${BACKDROP[look.outfit]}`}
        >
          <h2 className="min-w-0 flex-1 self-center text-xl leading-tight break-words sm:w-full sm:flex-none sm:text-center sm:text-2xl">
            {name}&apos;s character
          </h2>
          <svg viewBox="0 -12 224 250" aria-hidden className="h-28 shrink-0 sm:h-60">
            <Person who={look.face} outfit={look.outfit} mood="laugh" right={[212, 150, 190, 84]} />
          </svg>
        </div>
        <div className="grid content-start gap-4">
          <div
            role="group"
            aria-label="Characters"
            className="grid grid-cols-4 justify-items-center gap-2 sm:gap-3"
          >
            {FACES.map((face) => {
              const next = withFace(face);
              return (
                <button
                  key={face}
                  type="button"
                  aria-label={FACE_LABELS[face]}
                  aria-pressed={face === look.face}
                  disabled={!next}
                  onClick={() => next && setLook(next)}
                  className="rounded-full p-1 outline-offset-0 disabled:cursor-not-allowed disabled:opacity-30 aria-pressed:outline-4 aria-pressed:outline-ink"
                >
                  <Face
                    look={{ face, outfit: next?.outfit ?? look.outfit }}
                    className="size-15 sm:size-20"
                  />
                </button>
              );
            })}
          </div>
          <div role="group" aria-label="Clothes" className="flex items-center gap-3">
            <span aria-hidden className="mr-auto font-bold">
              Clothes
            </span>
            {OUTFIT_NAMES.map((outfit) => (
              <button
                key={outfit}
                type="button"
                aria-label={OUTFIT_LABELS[outfit]}
                aria-pressed={outfit === look.outfit}
                disabled={taken({ ...look, outfit })}
                onClick={() => setLook({ ...look, outfit })}
                className="size-11 rounded-full border-4 border-surface outline-offset-0 disabled:cursor-not-allowed disabled:opacity-25 aria-pressed:outline-4 aria-pressed:outline-ink"
                style={{ background: OUTFITS[outfit].top }}
              />
            ))}
          </div>
          <Button
            onClick={() => {
              onPick(look);
              dialog.current?.close();
            }}
          >
            Use this one
          </Button>
        </div>
      </div>
    </dialog>
  );
}

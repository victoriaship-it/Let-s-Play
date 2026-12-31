import { useEffect } from "react";
import { useNight } from "../session/store";
import { EFFECTS, type Effect } from "./effects";

let context: AudioContext | undefined;
/** The sound that is playing. Only one plays at a time, so a new one takes over from it. */
let current: GainNode | undefined;

/** Phones only allow sound after a tap, so call this from a tap. */
export function prepareSound() {
  try {
    context ??= new AudioContext();
    return context.resume();
  } catch {
    // No sound on this browser. Every sound also has a visual sign.
  }
}

/** Plays a sound, unless somebody has turned them off or nobody has tapped the page yet. */
export function playSound(effect: Effect) {
  if (useNight.getState().soundOff || document.visibilityState !== "visible") return;
  const play = () => {
    if (!context) return;
    const now = context.currentTime;
    current?.gain.setTargetAtTime(0, now, 0.015);
    current = context.createGain();
    current.connect(context.destination);
    EFFECTS[effect](current, now);
  };
  if (context?.state === "running") return play();
  // A sound that waited for a tap would come long after what it belongs to.
  if (navigator.userActivation?.isActive) prepareSound()?.then(play, () => {});
}

/** Plays a sound when something appears. */
export function useSound(effect: Effect | null) {
  useEffect(() => {
    if (effect) playSound(effect);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when it appears
  }, []);
}

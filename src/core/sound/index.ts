import { useEffect } from "react";
import { useNight } from "../session/store";
import { EFFECTS, type Effect } from "./effects";
import words from "./words.json";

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

type Sound = (out: AudioNode, at: number) => void;

/** Plays a sound, unless somebody has turned them off or nobody has tapped the page yet. */
export function playSound(effect: Effect) {
  start(EFFECTS[effect]);
}

function start(sound: Sound) {
  if (useNight.getState().soundOff || document.visibilityState !== "visible") return;
  const play = () => {
    if (!context) return;
    const now = context.currentTime;
    current?.gain.setTargetAtTime(0, now, 0.015);
    current = context.createGain();
    current.connect(context.destination);
    sound(current, now);
  };
  if (context?.state === "running") return play();
  // A sound that waited for a tap would come long after what it belongs to.
  if (navigator.userActivation?.isActive) prepareSound()?.then(play, () => {});
}

/** What people shout in Last Card. All of it is in one recording: where each starts, and for how long. */
const WORDS = words as unknown as Partial<Record<string, readonly [number, number]>>;
let recording: AudioBuffer | undefined;

/** Gets the shouts before anybody needs one. */
export async function loadWords() {
  if (recording) return;
  try {
    const response = await fetch("/voice/last-card-words.mp3");
    if (!response.ok) return;
    // This kind of player can open a recording before anybody has tapped the page.
    const opener = new OfflineAudioContext(1, 1, 32000);
    recording = await opener.decodeAudioData(await response.arrayBuffer());
  } catch {
    // The game plays an effect in place of each word.
  }
}

/** Shouts the words, or plays the effect if they are not recorded or have not arrived. */
export function sayWords(said: string | undefined, instead: Effect) {
  const found = said && WORDS[said];
  if (!recording || !found) return playSound(instead);
  const [from, length] = found;
  start((out, at) => {
    const voice = out.context.createBufferSource();
    voice.buffer = recording!;
    voice.connect(out);
    voice.start(at, from, length);
  });
}

/** Plays a sound when something appears. */
export function useSound(effect: Effect | null) {
  useEffect(() => {
    if (effect) playSound(effect);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when it appears
  }, []);
}

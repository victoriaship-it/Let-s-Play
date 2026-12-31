import type { BoardId, GameId } from "@/core/types";
import recorded from "./voice.json";

/** What the voice says in each scene, and for how many seconds. It is made from the captions. */
export const VOICE: Partial<Record<GameId | BoardId, { say: string; seconds: number }[]>> =
  recorded;

const NOTHING =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
/** With slow internet, start without the voice instead of making people wait. */
const PATIENCE_MS = 4000;

export type Soundtrack = {
  audio: HTMLAudioElement;
  /** Whether the voice is there. The video plays silently without it. */
  ready: Promise<boolean>;
};

/**
 * Call this from the tap that opens the video. Phones only let a player talk by itself later if it
 * was first started by a tap, so it starts with nothing and gets the voice when that has loaded.
 * The whole file is fetched first, because Safari can't stream a file that was saved for offline.
 */
export function startSoundtrack(game: GameId | BoardId): Soundtrack | undefined {
  if (!VOICE[game]) return undefined;
  const audio = new Audio(NOTHING);
  audio.play().catch(() => {});
  const ready = fetch(`/voice/${game}.mp3`, { signal: AbortSignal.timeout(PATIENCE_MS) })
    .then((response) => (response.ok ? response.blob() : Promise.reject(new Error("No voice"))))
    .then((file) => {
      audio.src = URL.createObjectURL(file);
      return true;
    })
    .catch(() => false);
  return { audio, ready };
}

export function stopSoundtrack({ audio }: Soundtrack) {
  audio.pause();
  if (audio.src.startsWith("blob:")) URL.revokeObjectURL(audio.src);
}

export function muteSoundtrack({ audio }: Soundtrack, muted: boolean) {
  audio.muted = muted;
}

export function rewindSoundtrack({ audio }: Soundtrack) {
  audio.currentTime = 0;
}

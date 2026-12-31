"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { BOARDS } from "@/components/art/boards";
import { DRAWINGS } from "@/components/art/GameArt";
import { Button } from "@/components/Button";
import type { BoardId, GameId } from "@/core/types";
import { FILMS } from "./films";
import { Card, LILAC, Room, secondsFor, type Scene } from "./kit";
import { muteSoundtrack, rewindSoundtrack, stopSoundtrack, VOICE, type Soundtrack } from "./sound";

const TICK_MS = 50;
/** How long the old scene stays while the new one slides over it. */
const CHANGE = 0.7;
/** If the sound gets stuck for this many seconds, the video goes on without it. */
const STUCK = 3;

const opening = (game: GameId | BoardId, name: string, description: string): Scene => ({
  say: `${name}. ${description}`,
  picture: (
    <Room wall={LILAC}>
      <g transform="translate(208 212) scale(1.12)">{{ ...DRAWINGS, ...BOARDS }[game]}</g>
      <g className="film-drop">
        <Card x={320} y={80} lines={[name]} size={name.length > 14 ? 44 : 56} />
      </g>
    </Room>
  ),
});

/** When each scene starts and how long it lasts. The voice decides, if there is one. */
function plan(game: GameId | BoardId, scenes: readonly Scene[]) {
  let start = 0;
  return scenes.map((scene, index) => {
    const usual = secondsFor(scene.say);
    const length = VOICE[game]?.[index]?.seconds ?? usual;
    const part = { ...scene, start, length, pace: length / usual };
    start += length;
    return part;
  });
}

/**
 * Plays the how-to-play video of a game from start to end. It is drawn live, so it is sharp, small
 * and works offline.
 */
export default function FilmPlayer({
  game,
  name,
  description,
  rules,
  withRules,
  soundtrack,
  onClose,
}: {
  game: GameId | BoardId;
  name: string;
  description: string;
  rules: ReactNode;
  withRules: boolean;
  soundtrack?: Soundtrack;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [scenes] = useState(() => plan(game, [opening(game, name, description), ...FILMS[game]]));
  const [seconds, setSeconds] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voice, setVoice] = useState(false);
  const [muted, setMuted] = useState(false);

  const last = scenes[scenes.length - 1]!;
  const end = last.start + last.length;
  const over = seconds >= end;
  const index = Math.max(
    0,
    scenes.findLastIndex((scene) => scene.start <= seconds),
  );
  const scene = scenes[index]!;
  const changing = index > 0 && seconds - scene.start < CHANGE;

  useEffect(() => {
    dialog.current?.showModal();
    let gone = false;
    void Promise.resolve(soundtrack?.ready ?? false).then((recorded) => {
      if (gone) return;
      setVoice(recorded);
      setPlaying(true);
    });
    return () => {
      gone = true;
      if (soundtrack) stopSoundtrack(soundtrack);
    };
  }, [soundtrack]);

  useEffect(() => {
    const audio = voice ? soundtrack?.audio : undefined;
    if (!playing || over) {
      audio?.pause();
      return;
    }
    let refused = false;
    audio?.play().catch(() => (refused = true));
    let before = performance.now();
    let heard = -1;
    let still = 0;
    const timer = setInterval(() => {
      const now = performance.now();
      // A hidden page ticks slowly. The cap stops the video from running ahead unseen.
      const passed = Math.min(now - before, TICK_MS * 6) / 1000;
      before = now;
      // The picture follows the voice. Without a voice, it follows the clock.
      const spoken = audio && !refused && !audio.ended;
      if (spoken) {
        still = audio.currentTime === heard ? still + passed : 0;
        heard = audio.currentTime;
        if (still > STUCK) setVoice(false);
      }
      setSeconds((was) => (spoken ? Math.max(was, audio.currentTime) : was + passed));
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [playing, over, voice, soundtrack]);

  const again = useCallback(() => {
    if (voice && soundtrack) rewindSoundtrack(soundtrack);
    setSeconds(0);
    setPlaying(true);
  }, [voice, soundtrack]);

  return (
    <dialog
      ref={dialog}
      aria-label={`How to play ${name}`}
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
      className="m-auto h-dvh max-h-none w-full max-w-none overflow-y-auto bg-surface text-ink backdrop:bg-[#17152b]/80 sm:h-auto sm:max-h-[96dvh] sm:w-[min(94vw,max(34rem,(100dvh-17.5rem)*1.39))] sm:rounded-3xl"
    >
      <div className="flex min-h-full flex-col">
        <div className="flex items-center justify-between gap-4 py-2 pr-3 pl-4 sm:pl-6">
          <h2 className="text-xl leading-tight">How to play {name}</h2>
          <button
            type="button"
            className="min-h-11 shrink-0 px-3 font-bold underline underline-offset-4"
            onClick={() => dialog.current?.close()}
          >
            Close
          </button>
        </div>
        <svg
          viewBox="0 0 640 460"
          aria-hidden
          data-paused={!playing && !over}
          className="film-picture block w-full shrink-0 cursor-pointer"
          onClick={() => !over && setPlaying(!playing)}
        >
          {scenes.map(({ picture, pace }, i) =>
            i === index || (changing && i === index - 1) ? (
              <g key={i} className={i > 0 && i === index ? "film-next" : undefined}>
                <g style={{ "--pace": pace } as CSSProperties}>{picture}</g>
              </g>
            ) : null,
          )}
        </svg>
        <div aria-hidden className="h-1.5 bg-accent">
          <div
            className="h-full bg-primary"
            style={{ width: `${Math.min(100, (seconds / end) * 100)}%` }}
          />
        </div>
        <p
          data-testid="caption"
          aria-live={voice && !muted ? "off" : "polite"}
          className="min-h-[9.5rem] px-4 pt-3 text-lg leading-relaxed sm:min-h-[5.5rem] sm:px-6"
        >
          {scene.say}
        </p>
        <div className="flex flex-wrap items-center gap-2 px-4 pb-4 sm:px-6 sm:pb-5">
          {over ? (
            <>
              <Button onClick={() => dialog.current?.close()}>Let&apos;s play</Button>
              <Button variant="secondary" onClick={again}>
                Watch again
              </Button>
            </>
          ) : (
            <Button variant="secondary" className="min-w-24" onClick={() => setPlaying(!playing)}>
              {playing ? "Pause" : "Play"}
            </Button>
          )}
          {voice && !over && (
            <Button
              variant="secondary"
              aria-pressed={muted}
              onClick={() => {
                if (soundtrack) muteSoundtrack(soundtrack, !muted);
                setMuted(!muted);
              }}
            >
              {muted ? "Turn sound on" : "Turn sound off"}
            </Button>
          )}
        </div>
        <div className={`bg-paper px-4 py-5 sm:px-6 ${withRules ? "" : "sm:hidden"}`}>
          <p className="mb-3 font-display text-lg">In short</p>
          {rules}
        </div>
      </div>
    </dialog>
  );
}

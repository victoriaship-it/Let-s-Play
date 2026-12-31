/*
 * Every sound is made in code, so there is nothing to download and it all works offline. Times are
 * in seconds, and `at` is when the sound starts.
 */
type Tone = {
  at: number;
  pitch: number;
  /** Slides to this pitch by the end. */
  to?: number;
  length: number;
  volume?: number;
  shape?: OscillatorType;
};
type Noise = {
  at: number;
  length: number;
  pitch: number;
  to?: number;
  q?: number;
  volume?: number;
};

const QUIET = 0.0001;
/** People are talking, so everything is made a little louder. */
const LOUDER = 1.6;

let whiteNoise: AudioBuffer | undefined;
function noiseIn(context: BaseAudioContext) {
  if (whiteNoise?.sampleRate === context.sampleRate) return whiteNoise;
  whiteNoise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const data = whiteNoise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return whiteNoise;
}

function tone(out: AudioNode, { at, pitch, to, length, volume = 0.2, shape = "triangle" }: Tone) {
  const { context } = out;
  const source = context.createOscillator();
  const gain = context.createGain();
  source.type = shape;
  source.frequency.setValueAtTime(pitch, at);
  if (to) source.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(QUIET, at);
  gain.gain.exponentialRampToValueAtTime(volume * LOUDER, at + 0.008);
  gain.gain.exponentialRampToValueAtTime(QUIET, at + length);
  source.connect(gain).connect(out);
  source.start(at);
  source.stop(at + length + 0.02);
}

function noise(out: AudioNode, { at, length, pitch, to, q = 1, volume = 0.3 }: Noise) {
  const { context } = out;
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = noiseIn(context);
  source.loop = true;
  filter.type = "bandpass";
  filter.Q.value = q;
  filter.frequency.setValueAtTime(pitch, at);
  if (to) filter.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(QUIET, at);
  gain.gain.exponentialRampToValueAtTime(volume * LOUDER, at + 0.004);
  gain.gain.exponentialRampToValueAtTime(QUIET, at + length);
  source.connect(filter).connect(gain).connect(out);
  source.start(at, Math.random() * 0.5);
  source.stop(at + length + 0.02);
}

/** Something small and hard landing on wood. */
const knock = (out: AudioNode, at: number, pitch: number, volume = 0.4) => {
  noise(out, { at, length: 0.05, pitch: pitch * 4, q: 1.5, volume });
  tone(out, { at, pitch, to: pitch * 0.7, length: 0.07, volume: volume * 0.45, shape: "sine" });
};
/** A short tune, one note after the other. */
const notes = (out: AudioNode, at: number, pitches: readonly number[], gap = 0.12) =>
  pitches.forEach((pitch, i) =>
    tone(out, {
      at: at + i * gap,
      pitch,
      length: i === pitches.length - 1 ? 0.35 : gap + 0.04,
      volume: 0.18,
    }),
  );

/** Each one is short and simple, because they are heard again and again. */
export const EFFECTS = {
  /** The dice tumbles and lands as it stops on the screen. */
  roll: (out, at) => {
    knock(out, at, 520, 0.2);
    knock(out, at + 0.2, 470, 0.25);
    knock(out, at + 0.4, 430, 0.3);
    knock(out, at + 0.62, 380, 0.45);
  },
  /** A piece lands on its square. */
  step: (out, at) => knock(out, at, 330),
  /** A piece gets home. */
  home: (out, at) => notes(out, at, [523, 784]),
  /** Somebody is sent back to the start. */
  caught: (out, at) => tone(out, { at, pitch: 660, to: 165, length: 0.45 }),
  climb: (out, at) => notes(out, at, [392, 494, 587, 784], 0.15),
  /** Sliding down a snake. */
  snake: (out, at) => tone(out, { at, pitch: 560, to: 110, length: 0.75 }),
  /** A seed drops into a hole. */
  seed: (out, at) => knock(out, at, 700, 0.25),
  /** Seeds are captured. */
  capture: (out, at) => notes(out, at, [587, 784]),
  /** A card is put down. */
  card: (out, at) => knock(out, at, 240),
  /** A card is taken from the market. */
  pick: (out, at) => noise(out, { at, length: 0.14, pitch: 3600, to: 1500, q: 0.8, volume: 0.35 }),
  /** A card that does something to somebody. */
  power: (out, at) => notes(out, at, [330, 440]),
  /** Somebody has one card left. */
  lastCard: (out, at) => notes(out, at, [880, 1109]),
  win: (out, at) => notes(out, at, [523, 659, 784, 1047], 0.15),
  lose: (out, at) => notes(out, at, [392, 349, 294], 0.22),
  right: (out, at) => notes(out, at, [659, 988], 0.09),
  wrong: (out, at) => notes(out, at, [247, 196], 0.13),
  /** The last seconds of a timer. */
  tick: (out, at) => knock(out, at, 950, 0.25),
  /** Three bangs, in time with the judge's hammer. */
  gavel: (out, at) => {
    for (const bang of [0.7, 1.2, 1.7]) knock(out, at + bang, 150, 0.75);
  },
  /** Tapping somebody in the living room. */
  poke: (out, at) =>
    tone(out, { at, pitch: 300, to: 620, length: 0.12, volume: 0.22, shape: "sine" }),
  /** The goat's voice shakes. */
  goat: (out, at) => {
    for (let i = 0; i < 9; i++) {
      const pitch = 430 - i * 9;
      tone(out, {
        at: at + i * 0.065,
        pitch,
        to: pitch * 0.9,
        length: 0.075,
        shape: "sawtooth",
      });
    }
  },
  /** Light on, light off. */
  light: (out, at) => knock(out, at, 600),
  /** Three short buzzes for the end of a turn. */
  timeUp: (out, at) => {
    for (const [i, pitch] of [440, 440, 220].entries()) {
      tone(out, { at: at + i * 0.25, pitch, length: 0.22, shape: "square" });
    }
  },
} satisfies Record<string, (out: AudioNode, at: number) => void>;

export type Effect = keyof typeof EFFECTS;

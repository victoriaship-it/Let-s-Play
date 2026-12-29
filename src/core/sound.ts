let context: AudioContext | undefined;

/** Phones only allow sound after a tap, so call this from the button that starts a turn. */
export function prepareSound() {
  try {
    context ??= new AudioContext();
    void context.resume();
  } catch {
    // No sound on this browser. Every sound also has a visual sign.
  }
}

/** Three short buzzes, made in code, for the end of a turn. */
export function playTimeUp() {
  if (!context || context.state !== "running") return;
  for (const [index, pitch] of [440, 440, 220].entries()) {
    const start = context.currentTime + index * 0.25;
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.type = "square";
    tone.frequency.value = pitch;
    volume.gain.setValueAtTime(0.2, start);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
    tone.connect(volume).connect(context.destination);
    tone.start(start);
    tone.stop(start + 0.23);
  }
}

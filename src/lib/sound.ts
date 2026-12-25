/**
 * Tiny synthesized sound effects via the Web Audio API, so the game ships with no audio assets.
 */

interface Note {
  frequency: number;
  /** Seconds after the effect starts. */
  start: number;
  duration: number;
  type?: OscillatorType;
  volume?: number;
}

let context: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
  return context;
}

/**
 * Browsers only allow audio after a user gesture. Call this from a click so the
 * TV window can play sounds that are triggered later by the host.
 */
export function unlockAudio(): void {
  getContext();
}

function playNotes(notes: Note[]): void {
  const ctx = getContext();
  if (!ctx) return;

  for (const { frequency, start, duration, type = "sine", volume = 0.2 } of notes) {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const startAt = ctx.currentTime + start;

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.05);
  }
}

export const sounds = {
  /** Bright sleigh-bell "ding" for a correct answer. */
  reveal: () =>
    playNotes([
      { frequency: 1318.5, start: 0, duration: 0.5, type: "triangle" },
      { frequency: 1975.5, start: 0.06, duration: 0.6, type: "sine", volume: 0.12 },
    ]),

  /** Low, harsh buzzer for a strike. */
  strike: () =>
    playNotes([
      { frequency: 110, start: 0, duration: 0.7, type: "sawtooth", volume: 0.25 },
      { frequency: 116, start: 0, duration: 0.7, type: "square", volume: 0.12 },
    ]),

  /** "Jingle Bells" opening phrase when a team wins a round. */
  fanfare: () =>
    playNotes(
      [659, 659, 659, 659, 659, 659, 659, 784, 523, 587, 659].map((frequency, i) => ({
        frequency,
        start: i * 0.14 + (i >= 3 ? 0.14 : 0) + (i >= 6 ? 0.14 : 0),
        duration: 0.22,
        type: "triangle",
        volume: 0.18,
      })),
    ),

  /** Bright two-tone "ba-ding!" when a team rings in first. */
  buzzIn: () =>
    playNotes([
      { frequency: 783.99, start: 0, duration: 0.18, type: "square", volume: 0.14 },
      { frequency: 1046.5, start: 0.11, duration: 0.45, type: "square", volume: 0.14 },
      { frequency: 2093, start: 0.11, duration: 0.5, type: "sine", volume: 0.08 },
    ]),

  /** Quick rising sleigh-bell run: the buzzers are open. */
  buzzersOpen: () =>
    playNotes(
      [1046.5, 1318.5, 1568, 2093].map((frequency, i) => ({
        frequency,
        start: i * 0.06,
        duration: 0.25,
        type: "triangle",
        volume: 0.12,
      })),
    ),

  /** Soft falling "bwomp" for the team that was a beat too slow. */
  tooSlow: () =>
    playNotes([
      { frequency: 392, start: 0, duration: 0.2, type: "triangle", volume: 0.14 },
      { frequency: 311, start: 0.16, duration: 0.35, type: "triangle", volume: 0.14 },
    ]),

  /** Short tick for the lightning-round countdown. */
  tick: () =>
    playNotes([{ frequency: 880, start: 0, duration: 0.08, type: "square", volume: 0.06 }]),
};

/**
 * Small interface sounds, made on the spot with Web Audio: no files to load. Nothing plays
 * until the visitor has clicked or typed, and the choice to mute is remembered.
 */
export type SoundName = "tap" | "tick" | "pop" | "leap" | "land" | "float" | "page" | "on" | "peek" | "rain";

const KEY = "gdg_sound";
const VOLUME = 0.5;

let context: AudioContext | null = null;
let output: GainNode | null = null;
let noise: AudioBuffer | null = null;
let isOn: boolean | null = null;
const listeners = new Set<() => void>();

export function isSoundOn(): boolean {
  if (isOn !== null) return isOn;
  try {
    isOn = localStorage.getItem(KEY) !== "off";
  } catch {
    isOn = true;
  }
  return isOn;
}

export function setSoundOn(next: boolean): void {
  isOn = next;
  try {
    localStorage.setItem(KEY, next ? "on" : "off");
  } catch {
    // Remembered for this page only.
  }
  listeners.forEach((listener) => listener());
  if (next) playSound("on");
}

export function onSoundChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Browsers only allow sound after a click or key press: call this from one. */
export function unlockSound(): void {
  if (context) {
    if (context.state === "suspended") void context.resume();
    return;
  }
  if (typeof AudioContext === "undefined") return;
  context = new AudioContext();
  output = context.createGain();
  output.gain.value = VOLUME;
  output.connect(context.destination);
  noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
}

interface Tone {
  from: number;
  to?: number;
  seconds: number;
  gain: number;
  after?: number;
  wave?: OscillatorType;
}

function tone({ from, to = from, seconds, gain, after = 0, wave = "sine" }: Tone): void {
  if (!context || !output) return;
  const start = context.currentTime + after;
  const voice = context.createOscillator();
  const level = context.createGain();
  voice.type = wave;
  voice.frequency.setValueAtTime(from, start);
  voice.frequency.exponentialRampToValueAtTime(to, start + seconds);
  level.gain.setValueAtTime(0.0001, start);
  level.gain.exponentialRampToValueAtTime(gain, start + 0.006);
  level.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  voice.connect(level).connect(output);
  voice.start(start);
  voice.stop(start + seconds + 0.02);
}

interface Air {
  from: number;
  to: number;
  seconds: number;
  gain: number;
  width?: number;
}

/** Filtered noise: anything that moves through the air or brushes past. */
function air({ from, to, seconds, gain, width = 1.2 }: Air): void {
  if (!context || !output || !noise) return;
  const start = context.currentTime;
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const level = context.createGain();
  source.buffer = noise;
  source.loop = true;
  filter.type = "bandpass";
  filter.Q.value = width;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + seconds);
  level.gain.setValueAtTime(0.0001, start);
  level.gain.exponentialRampToValueAtTime(gain, start + seconds * 0.35);
  level.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(filter).connect(level).connect(output);
  source.start(start, Math.random());
  source.stop(start + seconds + 0.05);
}

/** Five notes that sound good in any order. */
const SCALE = [523.25, 587.33, 659.25, 783.99, 880];
const anyNote = () => SCALE[Math.floor(Math.random() * SCALE.length)];

const SOUNDS: Record<SoundName, () => void> = {
  tap: () => {
    tone({ from: 420, to: 250, seconds: 0.07, gain: 0.16 });
    air({ from: 2600, to: 1800, seconds: 0.03, gain: 0.05 });
  },
  tick: () => tone({ from: 1500, to: 1150, seconds: 0.025, gain: 0.022 }),
  pop: () => {
    const note = anyNote();
    tone({ from: note * 0.62, to: note, seconds: 0.09, gain: 0.13 });
  },
  leap: () => {
    tone({ from: 210, to: 520, seconds: 0.2, gain: 0.07 });
    air({ from: 500, to: 1700, seconds: 0.34, gain: 0.05 });
  },
  land: () => {
    tone({ from: 170, to: 78, seconds: 0.13, gain: 0.2 });
    air({ from: 900, to: 320, seconds: 0.07, gain: 0.05 });
  },
  float: () => {
    air({ from: 700, to: 420, seconds: 0.9, gain: 0.03 });
    tone({ from: 620, to: 470, seconds: 0.5, gain: 0.025, wave: "triangle" });
  },
  page: () => {
    air({ from: 380, to: 2100, seconds: 0.36, gain: 0.07, width: 0.8 });
    tone({ from: 523.25, seconds: 0.18, gain: 0.05, after: 0.2 });
    tone({ from: 783.99, seconds: 0.26, gain: 0.045, after: 0.28 });
  },
  on: () => {
    tone({ from: 659.25, seconds: 0.12, gain: 0.08 });
    tone({ from: 987.77, seconds: 0.2, gain: 0.07, after: 0.08 });
  },
  rain: () => {
    air({ from: 1500, to: 600, seconds: 0.3, gain: 0.04 });
    for (let i = 0; i < 6; i++) {
      const note = anyNote() * 2;
      tone({ from: note * 0.8, to: note, seconds: 0.07, gain: 0.045, after: 0.1 + i * 0.07 });
    }
  },
  peek: () => tone({ from: 260, to: 700, seconds: 0.24, gain: 0.08, wave: "triangle" }),
};

export function playSound(name: SoundName): void {
  if (!context || !isSoundOn() || document.hidden) return;
  SOUNDS[name]();
}

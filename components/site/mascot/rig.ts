import { FPS, sample } from "./keyframes";
import { MASCOT_ART } from "./mascotArt";
import { MASCOT_MOTION } from "./mascotMotion";

export type MascotPose =
  | "idle"
  | "enter"
  | "fly"
  | "peek"
  | "leap"
  | "tumble"
  | "wave"
  | "cheer"
  | "oops"
  | "sleep"
  | "dance"
  | "preload"
  | "walkRight"
  | "walkLeft"
  | "pointLeft"
  | "pointRight"
  | "think"
  | "talk"
  | "laugh"
  | "bow"
  | "stretch"
  | "lookAround"
  | "clap"
  | "run"
  | "sit"
  | "listen"
  | "proud"
  | "shy"
  | "shock"
  | "grumpy"
  | "taDa"
  | "backflip"
  | "shuffle"
  | "juggle"
  | "skate"
  | "float"
  | "graduate"
  | "code"
  | "idea"
  | "search"
  | "love"
  | "cool"
  | "vibe"
  | "dizzy"
  | "draw"
  | "sketch"
  | "beckon"
  | "map"
  | "mic"
  | "flag"
  | "camera"
  | "trophy"
  | "mail";

interface PoseData {
  duration: number;
  loop: boolean;
  /** "Part.property" → flat [frame, value, ease] triples. */
  tracks: Record<string, number[]>;
}

type Values = Record<string, number>;

const BLEND_MS = 240;
const MAX_STEP_MS = 64; // a dropped frame should not skip the animation ahead
const LOOK_X = 17;
const LOOK_Y = 11;
const LEAN_DEG = 2.6;
const LOOK_SPEED = 7;
const BLINKERS = ["LeftEye.scaleY", "RightEye.scaleY"];
const LIMBS = ["LeftArm", "RightArm", "LeftLeg", "RightLeg"];
/** Faces swap like drawings; fading between them would show two at once. */
const SWAPPED = new Set(
  ["EyesOpen", "EyesHappy", "EyesSleepy", "EyesHeart", "SpiralLeft", "SpiralRight", "MouthSmile", "MouthSurprised"].map((part) => `${part}.opacity`)
);
/** A frame that reads well on its own, shown instead of movement under reduced motion. */
const STILL_FRAME: Record<MascotPose, number> = {
  idle: 0,
  enter: 66,
  fly: 12,
  peek: 58,
  leap: 18,
  tumble: 0,
  wave: 47,
  cheer: 72,
  oops: 60,
  sleep: 100,
  dance: 0,
  preload: 18,
  walkRight: 12,
  walkLeft: 12,
  pointLeft: 18,
  pointRight: 18,
  think: 0,
  talk: 22,
  laugh: 0,
  bow: 50,
  stretch: 84,
  lookAround: 40,
  clap: 0,
  run: 8,
  sit: 0,
  listen: 45,
  proud: 0,
  shy: 40,
  shock: 14,
  grumpy: 0,
  taDa: 30,
  backflip: 88,
  shuffle: 44,
  juggle: 20,
  skate: 70,
  float: 100,
  graduate: 126,
  code: 40,
  idea: 84,
  search: 40,
  love: 8,
  cool: 96,
  vibe: 12,
  dizzy: 30,
  draw: 6,
  sketch: 30,
  beckon: 12,
  map: 20,
  mic: 20,
  flag: 30,
  camera: 60,
  trophy: 30,
  mail: 70,
};

interface Motion {
  rest: Values;
  eases: number[][];
  poses: Record<MascotPose | "blink", PoseData>;
}

const { rest: REST, eases: EASES, poses: POSES }: Motion = JSON.parse(MASCOT_MOTION);

interface Part {
  el: SVGElement;
  name: string;
  x: number;
  y: number;
  degrees: number;
  /** What was last written, so parts that stand still cost nothing. */
  drawn: { transform?: string; opacity?: string };
}

/** Reads the position each part was drawn at, so tracks only need to list what moves. */
function readPart(el: SVGElement): Part {
  const transform = el.getAttribute("transform") ?? "";
  const [, x = "0", y = "0"] = /translate\(([-\d.]+),([-\d.]+)\)/.exec(transform) ?? [];
  const [, degrees = "0"] = /rotate\(([-\d.]+)\)/.exec(transform) ?? [];
  return { el, name: el.dataset.p ?? "", x: Number(x), y: Number(y), degrees: Number(degrees), drawn: {} };
}

/**
 * Plays the mascot's Rive-authored motion on inline SVG: samples the eased
 * keyframes, blends between poses and adds blinking and gaze on top.
 */
export class MascotRig {
  private readonly parts: Part[];
  private readonly limbs: { el: SVGElement; name: string }[];
  private pose: MascotPose = "idle";
  private next: MascotPose = "idle";
  private elapsed = 0;
  /** When a looping pose should hand over to `next`; null means it keeps going. */
  private endsAt: number | null = null;
  private blinkElapsed = Math.random() * 4000;
  private current: Values = { ...REST };
  private from: Values | null = null;
  private look = { x: 0, y: 0 };
  private lookTarget = { x: 0, y: 0 };
  private raf = 0;
  private last = 0;

  constructor(svg: SVGSVGElement) {
    svg.innerHTML = MASCOT_ART; // our own build-time constant, never user input
    const all = [...svg.querySelectorAll<SVGElement>("[data-p]")];
    this.parts = all.filter((el) => !LIMBS.includes(el.dataset.p ?? "")).map(readPart);
    this.limbs = all.filter((el) => LIMBS.includes(el.dataset.p ?? "")).map((el) => ({ el, name: el.dataset.p ?? "" }));
  }

  get isBusy(): boolean {
    return this.endsAt !== null;
  }

  get currentPose(): MascotPose {
    return this.pose;
  }

  /**
   * Plays a pose. One-shot poses hand over to `next` when they finish, and so do
   * looping ones when `forMs` is given.
   */
  play(pose: MascotPose, next: MascotPose = "idle", forMs?: number): void {
    // Entrances start off stage, so blending from the standing pose would look wrong.
    this.from = pose === "enter" ? null : { ...this.current };
    this.pose = pose;
    this.next = POSES[next].loop ? next : "idle";
    this.elapsed = 0;
    this.endsAt = POSES[pose].loop ? (forMs ?? null) : (POSES[pose].duration / FPS) * 1000;
  }

  /** Changes what it does between reactions, without cutting one short. */
  settle(pose: MascotPose): void {
    if (this.isBusy) this.next = pose;
    else if (this.pose !== pose) this.play(pose);
  }

  /** Gaze direction, each axis from -1 to 1. */
  lookAt(x: number, y: number): void {
    this.lookTarget = { x, y };
  }

  start(): void {
    if (this.raf) return;
    this.last = performance.now();
    const tick = (now: number) => {
      this.step(Math.min(now - this.last, MAX_STEP_MS));
      this.last = now;
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop(): void {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /** Draws one representative frame without animating. */
  showStill(pose: MascotPose): void {
    this.pose = pose;
    this.current = this.valuesAt(pose, STILL_FRAME[pose]);
    this.draw();
  }

  private valuesAt(pose: MascotPose | "blink", frame: number): Values {
    const { tracks } = POSES[pose];
    const values = { ...REST };
    for (const path in tracks) values[path] = sample(tracks[path], frame, EASES);
    return values;
  }

  private step(deltaMs: number): void {
    this.elapsed += deltaMs;
    if (this.endsAt !== null && this.elapsed >= this.endsAt) this.play(this.next);
    const durationMs = (POSES[this.pose].duration / FPS) * 1000;
    const time = POSES[this.pose].loop ? this.elapsed % durationMs : this.elapsed;
    const target = this.valuesAt(this.pose, (time / 1000) * FPS);

    const blend = this.from ? Math.min(this.elapsed / BLEND_MS, 1) : 1;
    const weight = 1 - (1 - blend) ** 3;
    // `target` is fresh every frame, so it is safe to adjust in place.
    if (this.from && blend < 1) {
      for (const path in target) {
        if (!SWAPPED.has(path)) target[path] = this.from[path] + (target[path] - this.from[path]) * weight;
      }
    }
    if (blend === 1) this.from = null;

    this.blinkElapsed += deltaMs;
    const blinkMs = (POSES.blink.duration / FPS) * 1000;
    const blinkFrame = ((this.blinkElapsed % blinkMs) / 1000) * FPS;
    for (const path of BLINKERS) target[path] = sample(POSES.blink.tracks[path], blinkFrame, EASES);
    this.current = target;

    const ease = 1 - Math.exp((-LOOK_SPEED * deltaMs) / 1000);
    // Poses that move the eyes themselves look where they were drawn to look.
    const { tracks } = POSES[this.pose];
    const follow = "Eyes.x" in tracks || "Eyes.y" in tracks ? 0 : 1;
    this.look = {
      x: this.look.x + (this.lookTarget.x * follow - this.look.x) * ease,
      y: this.look.y + (this.lookTarget.y * follow - this.look.y) * ease,
    };
    this.draw();
  }

  private draw(): void {
    const v = this.current;
    for (const { el, name, x, y, degrees, drawn } of this.parts) {
      let tx = v[`${name}.x`] ?? x;
      let ty = v[`${name}.y`] ?? y;
      let turn = degrees + ((v[`${name}.rotation`] ?? 0) * 180) / Math.PI;
      if (name === "Face") {
        tx += this.look.x * LOOK_X;
        ty += this.look.y * LOOK_Y;
      }
      if (name === "BodyLean") turn += this.look.x * LEAN_DEG;
      const scale = `${(v[`${name}.scaleX`] ?? 1).toFixed(4)} ${(v[`${name}.scaleY`] ?? 1).toFixed(4)}`;
      const transform = `translate(${tx.toFixed(2)},${ty.toFixed(2)}) rotate(${turn.toFixed(2)}) scale(${scale})`;
      if (transform !== drawn.transform) el.setAttribute("transform", (drawn.transform = transform));
      const opacity = v[`${name}.opacity`]?.toFixed(3);
      if (opacity !== undefined && opacity !== drawn.opacity) el.setAttribute("opacity", (drawn.opacity = opacity));
    }
    for (const { el, name } of this.limbs) el.setAttribute("d", limbPath(name, v));
  }
}

/** A limb is one bezier from joint to wrist or ankle, so it bends like a rubber hose. */
function limbPath(name: string, v: Values): string {
  const point = (end: 0 | 1, side: "in" | "out") => {
    const key = `${name}${end}`;
    const angle = v[`${key}.${side}Rotation`];
    const distance = v[`${key}.${side}Distance`];
    return `${(v[`${key}.x`] + Math.cos(angle) * distance).toFixed(1)},${(v[`${key}.y`] + Math.sin(angle) * distance).toFixed(1)}`;
  };
  return `M${v[`${name}0.x`]},${v[`${name}0.y`]}C${point(0, "out")} ${point(1, "in")} ${v[`${name}1.x`].toFixed(1)},${v[`${name}1.y`].toFixed(1)}`;
}

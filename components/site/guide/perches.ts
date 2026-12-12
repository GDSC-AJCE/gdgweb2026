import type { MascotMood } from "@/components/site/mascot/Mascot";
import type { Journey } from "./journeys";

/** What the guide does while it rests on a perch. */
export interface PerchSpec {
  mood?: MascotMood;
  /** Said for a few seconds each time the guide lands. */
  greeting?: string;
  /** Said for as long as it is set. */
  say?: string;
  /** Replies when clicked. */
  lines?: string[];
  /** Clicks pass through to whatever is underneath, such as a link. */
  isQuiet?: boolean;
  /** How the guide gets here. Otherwise it picks something that suits the way. */
  arriveBy?: Journey;
  /** A giant one that peeks over the bottom edge of its section. It rises into place, and leaves sooner. */
  isPeeking?: boolean;
}

const perches = new Map<HTMLElement, PerchSpec>();

export const setPerch = (el: HTMLElement, spec: PerchSpec): void => void perches.set(el, spec);
export const removePerch = (el: HTMLElement): void => void perches.delete(el);
export const allPerches = (): ReadonlyMap<HTMLElement, PerchSpec> => perches;

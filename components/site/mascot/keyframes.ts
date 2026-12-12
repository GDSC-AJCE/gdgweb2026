/** Sampling for motion exported from Rive scenes: flat [frame, value, ease] triples. */
export const FPS = 60;
const HOLD = -1;
const LINEAR = -2;
const STRIDE = 3;

/** CSS-style cubic bezier, solved for x by bisection. */
function bezier([x1, y1, x2, y2]: number[], x: number): number {
  const at = (a: number, b: number, t: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    if (at(x1, x2, mid) < x) lo = mid;
    else hi = mid;
  }
  return at(y1, y2, (lo + hi) / 2);
}

/** The value of a track at a frame. `eases` is the list of curves the keys refer to. */
export function sample(keys: number[], frame: number, eases: number[][]): number {
  let i = keys.length - STRIDE;
  while (i > 0 && keys[i] > frame) i -= STRIDE;
  const ease = keys[i + 2];
  if (ease === HOLD || i + STRIDE >= keys.length || frame <= keys[i]) return keys[i + 1];
  const progress = (frame - keys[i]) / (keys[i + STRIDE] - keys[i]);
  const eased = ease === LINEAR ? progress : bezier(eases[ease], progress);
  return keys[i + 1] + (keys[i + STRIDE + 1] - keys[i + 1]) * eased;
}

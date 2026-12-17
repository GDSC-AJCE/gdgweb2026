// Exports the motion in scene.rml to components/site/mascot/mascotMotion.ts.
// Run after editing the Rive scene:  node rive/mascot/export-web.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, "../../components/site/mascot/mascotMotion.ts");
const HOLD = -1;
const LINEAR = -2;
const REQUIRED = ["idle", "wave", "cheer", "oops", "sleep", "dance", "preload", "enter", "blink", "walkRight", "walkLeft", "pointLeft", "pointRight", "think", "talk", "laugh", "bow", "stretch", "lookAround", "clap", "run", "sit", "listen", "proud", "shy", "shock", "grumpy", "taDa", "backflip", "shuffle", "juggle", "skate", "float", "graduate", "code", "idea", "search", "love", "cool", "vibe", "dizzy", "draw", "sketch", "beckon", "map", "mic", "flag", "camera", "trophy", "mail", "fly", "leap", "tumble", "peek"];
const DEFAULTS = { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, opacity: 1 };

/** Minimal parser: RML is plain XML without text nodes. */
function parse(xml) {
  const root = { tag: "#root", attrs: {}, children: [] };
  const stack = [root];
  for (const [, close, tag, rawAttrs, selfClose] of xml.matchAll(/<(\/?)([A-Za-z]\w*)((?:\s+[\w:]+="[^"]*")*)\s*(\/?)>/g)) {
    if (close) {
      stack.pop();
      continue;
    }
    const attrs = Object.fromEntries([...rawAttrs.matchAll(/([\w:]+)="([^"]*)"/g)].map(([, k, v]) => [k, v]));
    const node = { tag, attrs, children: [] };
    stack.at(-1).children.push(node);
    if (!selfClose) stack.push(node);
  }
  if (stack.length !== 1) throw new Error("scene.rml is not well formed");
  return root;
}

const walk = (node, visit) => node.children.forEach((child) => (visit(child, node), walk(child, visit)));
const camel = (name) => name[0].toLowerCase() + name.slice(1);
/** Positions need a tenth of a unit, angles and scales a thousandth. */
const trim = (n) => (Math.abs(n) >= 10 ? Math.round(n * 10) / 10 : Math.round(n * 1e3) / 1e3);
const round = (n) => Math.round(Number(n) * 1e4) / 1e4;

const scene = parse(readFileSync(join(here, "scene.rml"), "utf8"));
const objects = {};
const animations = [];
walk(scene, (node) => {
  if (node.tag === "LinearAnimation") animations.push(node);
  if (node.attrs.id) objects[node.attrs.id] = node;
});

// Limbs are paths with two vertices: name them LeftArm0 (shoulder), LeftArm1 (wrist), and so on.
walk(scene, (shape) => {
  if (shape.tag !== "Shape" || !/^(Left|Right)(Arm|Leg)$/.test(shape.attrs.name ?? "")) return;
  shape.children.find((c) => c.tag === "PointsPath").children.forEach((v, i) => (v.attrs.name = `${shape.attrs.name}${i}`));
});

const rest = {};
const limbs = {};
for (const node of Object.values(objects)) {
  if (!/^(Left|Right)(Arm|Leg)[01]$/.test(node.attrs.name ?? "")) continue;
  for (const key of ["x", "y", "inRotation", "inDistance", "outRotation", "outDistance"]) {
    if (node.attrs[key] !== undefined) limbs[`${node.attrs.name}.${key}`] = round(node.attrs[key]);
  }
}
Object.assign(rest, limbs);

const eases = [];
const easeIndex = (node) => {
  const key = ["x1", "y1", "x2", "y2"].map((k) => round(node.attrs[k]));
  const found = eases.findIndex((e) => e.join() === key.join());
  return found >= 0 ? found : eases.push(key) - 1;
};

const raw = animations.map((anim) => {
  const tracks = {};
  for (const keyed of anim.children) {
    const target = objects[keyed.attrs.objectId];
    if (!target) throw new Error(`${anim.attrs.name} animates a missing object: ${keyed.attrs.objectId}`);
    for (const prop of keyed.children) {
      const name = prop.attrs.property;
      const path = `${target.attrs.name}.${name}`;
      rest[path] ??= round(target.attrs[name] ?? DEFAULTS[name] ?? 0);
      tracks[path] = prop.children.flatMap((k) => {
        const type = k.attrs.interpolationType;
        const ease = type === "cubic" ? easeIndex(k.children[0]) : type === "linear" ? LINEAR : HOLD;
        return [Number(k.attrs.frame ?? 0), trim(Number(k.attrs.value ?? 0)), ease];
      });
    }
  }
  return { name: anim.attrs.name, duration: Number(anim.attrs.duration), loop: anim.attrs.loopValue === "loop", tracks };
});

const poses = Object.fromEntries(
  raw.map(({ name, duration, loop, tracks }) => [
    camel(name),
    { duration, loop, tracks: Object.fromEntries(Object.entries(tracks).filter(([path, keys]) => keys.length > 3 || Math.abs(keys[1] - rest[path]) > 0.06 || (Math.abs(rest[path]) < 10 && Math.abs(keys[1] - rest[path]) > 2e-3))) },
  ])
);

const missing = REQUIRED.filter((name) => !poses[name]);
if (missing.length) throw new Error(`scene.rml has no animation named: ${missing.join(", ")}`);

// A JSON string parses faster than an object literal, and keeps TypeScript from inferring a type for every key.
const data = JSON.stringify({ rest, eases, poses });
if (/['\\]/.test(data)) throw new Error("Names may not contain quotes or backslashes");
writeFileSync(OUT, `/** Generated by rive/mascot/export-web.mjs from scene.rml. */\nexport const MASCOT_MOTION =\n  '${data}';\n`);
console.log(`Wrote ${Object.keys(poses).length} animations to ${OUT}`);

"""Small keyframe authoring layer. Values are offsets from the rest pose unless noted."""
import math

from props import PROPS

# name -> cubic bezier; "hold" and "lin" are handled separately
EASES = {"io": (0.42, 0, 0.58, 1), "o": (0.16, 1, 0.3, 1), "i": (0.5, 0, 0.9, 0.4), "back": (0.34, 1.5, 0.64, 1), "soft": (0.37, 0, 0.63, 1)}
SPREAD = {"GreenBar": (16, -14), "BlueBar": (-16, 14), "RedBar": (-12, -16), "YellowBar": (12, 16)}


def polar(origin, point):
    return math.atan2(point[1] - origin[1], point[0] - origin[0]), math.dist(origin, point)


def _nearest_turn(angle, reference):
    return angle + round((reference - angle) / math.tau) * math.tau


def rest_values(rig):
    """Every property the animations may touch, at rest. All poses key all of them, so none leaks into the next."""
    rest = {}
    for name in ("Mascot", "Body", "LeftHand", "RightHand", "LeftShoe", "RightShoe", *SPREAD, "SleepZSmall", "SleepZMedium", "SleepZLarge"):
        rest[name, "x"], rest[name, "y"] = rig.origin(name)
    for name in ("Body", "LeftHand", "RightHand", "LeftShoe", "RightShoe"):
        rest[name, "rotation"] = 0
    for name in ("Body", "MouthSmile", "MouthSurprised"):
        rest[name, "scaleX"] = rest[name, "scaleY"] = 1
    rest["Eyes", "x"] = rest["Eyes", "y"] = 0
    rest["GroundShadow", "scaleX"] = rest["GroundShadow", "opacity"] = 1
    for name in ("EyesOpen", "MouthSmile"):
        rest[name, "opacity"] = 1
    for name in ("EyesHappy", "EyesSleepy", "MouthSurprised", "SleepZSmall", "SleepZMedium", "SleepZLarge"):
        rest[name, "opacity"] = 0
    rest["Flip", "rotation"] = rest["Bars", "rotation"] = 0
    for name in ("Flip", "Bars", "Plate"):
        rest[name, "scaleX"] = rest[name, "scaleY"] = 1
    for name in PROPS:
        rest[name, "x"], rest[name, "y"] = rig.origin(name)
        rest[name, "rotation"] = rest[name, "opacity"] = 0
        rest[name, "scaleX"] = rest[name, "scaleY"] = 1
    for limb, (a, b, c, e) in rig.limbs.items():
        rest[f"{limb}1", "x"], rest[f"{limb}1", "y"] = e
        rest[f"{limb}0", "outRotation"], rest[f"{limb}0", "outDistance"] = polar(a, b)
        rest[f"{limb}1", "inRotation"], rest[f"{limb}1", "inDistance"] = polar(e, c)
    return rest


class Pose:
    def __init__(self, rig, rest, name, frames, loop):
        self.rig, self.rest, self.name, self.frames, self.loop = rig, rest, name, frames, loop
        self.tracks = {}

    def key(self, part, prop, *keys):
        base = self.rest[part, prop]
        self.tracks[part, prop] = [(frame, base + value, ease) for frame, value, ease in keys]
        return self

    def arm(self, side, *keys):
        """Keys are (frame, shape, hand turn in degrees, ease).

        A shape is (wrist, first control, second control) measured from the shoulder, or None for rest.
        """
        arm, hand = f"{side}Arm", f"{side}Hand"
        a, b, c, e = self.rig.limbs[arm]
        paths = [(f"{arm}0", "outRotation"), (f"{arm}0", "outDistance"), (f"{arm}1", "inRotation"), (f"{arm}1", "inDistance"),
                 (f"{arm}1", "x"), (f"{arm}1", "y"), (hand, "x"), (hand, "y"), (hand, "rotation")]
        tracks = {path: [] for path in paths}
        for frame, shape, turn, ease in keys:
            wrist, first, second = [(a[0] + p[0], a[1] + p[1]) for p in shape] if shape else (e, b, c)
            out_turn, out_reach = polar(a, first)
            in_turn, in_reach = polar(wrist, second)
            values = (_nearest_turn(out_turn, self.rest[paths[0]]), out_reach, _nearest_turn(in_turn, self.rest[paths[2]]), in_reach,
                      *wrist, *wrist, math.radians(turn))
            for path, value in zip(paths, values):
                tracks[path].append((frame, value, ease))
        self.tracks.update(tracks)
        return self

    def foot(self, side, prop, *keys):
        """Moves a shoe and the ankle inside it together."""
        return self.key(f"{side}Shoe", prop, *keys).key(f"{side}Leg1", prop, *keys)

    def spread(self, *keys):
        """Pushes the four bars outwards, 1 = about 20 units."""
        for bar, (dx, dy) in SPREAD.items():
            self.key(bar, "x", *[(f, dx * v, e) for f, v, e in keys])
            self.key(bar, "y", *[(f, dy * v, e) for f, v, e in keys])
        return self

    def knee(self, side, *keys):
        """Bows a leg: 1 bends the knee about 57 degrees outwards, negative values inwards."""
        sign = 1 if side == "Left" else -1
        self.key(f"{side}Leg0", "outRotation", *[(f, sign * v, e) for f, v, e in keys])
        return self.key(f"{side}Leg1", "inRotation", *[(f, -sign * v, e) for f, v, e in keys])

    def scale(self, part, *keys):
        """Scales a part evenly, as a difference from its full size."""
        return self.key(part, "scaleX", *keys).key(part, "scaleY", *keys)

    def show(self, part, start=0, end=None):
        """Shows a prop for the whole pose, or between two frames."""
        keys = [(0, float(start == 0), "hold")]
        if start:
            keys.append((start, 1, "hold"))
        if end:
            keys.append((end, 0, "hold"))
        return self.key(part, "opacity", *keys)

    def pop(self, part, start, end=None, grow=14, shrink=10):
        """A prop that springs into view, and shrinks away again if `end` is given."""
        keys = [(0, -0.98, "hold"), (start, -0.98, "back"), (start + grow, 0, "hold")]
        if end:
            keys += [(end - shrink, 0, "i"), (end, -0.98, "hold")]
        return self.show(part, start, end).scale(part, *keys)

    def trace(self, part, prop, value_at, step=4):
        """Follows a formula: `value_at` gets the progress of the whole pose, 0 to 1."""
        frames = [*range(0, self.frames, step), self.frames]
        return self.key(part, prop, *[(f, round(value_at(f / self.frames), 4), "lin") for f in frames])

    def face(self, eyes="Open", mouth="Smile", during=None):
        """Swaps the drawn expression, for the whole pose or between two frames."""
        faces = {f"Eyes{name}": eyes == name for name in ("Open", "Happy", "Sleepy", "Heart")}
        faces.update(SpiralLeft=eyes == "Dizzy", SpiralRight=eyes == "Dizzy")
        faces.update({f"Mouth{name}": mouth == name for name in ("Smile", "Surprised")})
        for part, is_shown in faces.items():
            base, shown = self.rest[part, "opacity"], float(is_shown)
            keys = [(0, base, "hold"), (during[0], shown, "hold"), (during[1], base, "hold")] if during else [(0, shown, "hold")]
            self.tracks[part, "opacity"] = keys
        return self

    def rml(self, animation_id, ids):
        by_part = {}
        for (part, prop), value in self.rest.items():
            by_part.setdefault(part, {})[prop] = self.tracks.get((part, prop), [(0, value, "hold")])
        out = [f'<LinearAnimation loopValue="{"loop" if self.loop else "oneShot"}" duration="{self.frames}" name="{self.name}" id="{animation_id}">']
        for part, props in by_part.items():
            out.append(f'<KeyedObject objectId="{ids[part]}">')
            for prop, keys in props.items():
                out.append(f'<KeyedProperty property="{prop}">' + "".join(_keyframe(*k, is_last=k is keys[-1]) for k in keys) + "</KeyedProperty>")
            out.append("</KeyedObject>")
        return "".join(out) + "</LinearAnimation>"


def _keyframe(frame, value, ease, is_last=False):
    head = f'<KeyFrameDouble value="{value:.4f}" frame="{frame}"'
    if ease == "hold" or is_last:
        return f'{head} interpolationType="hold"/>'
    if ease == "lin":
        return f'{head} interpolationType="linear"/>'
    x1, y1, x2, y2 = EASES[ease]
    return f'{head} interpolationType="cubic"><CubicEaseInterpolator x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/></KeyFrameDouble>'

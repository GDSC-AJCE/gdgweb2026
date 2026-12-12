"""Turns the drawing into a jointed figure: pivots, rest positions and the layered SVG."""
from dataclasses import dataclass, field

from props import PROPS, in_slot

ARTBOARD = (1360, 1240)
CENTER_X = 680  # body centre on the artboard
FLOOR_Y = 1211  # shadow line on the artboard
BARS = ("RedBar", "YellowBar", "BlueBar", "GreenBar")
HIDDEN = ("EyesHappy", "EyesSleepy", "MouthSurprised", "SleepZSmall", "SleepZMedium", "SleepZLarge", *PROPS)
LIMB_WIDTH = {"LeftArm": 46, "RightArm": 46, "LeftLeg": 66, "RightLeg": 66}
INK = "#17171a"


@dataclass
class Rig:
    art: object
    pivots: dict = field(default_factory=dict)
    limbs: dict = field(default_factory=dict)

    def __post_init__(self):
        art, centers = self.art, {}
        for name in (*BARS, "LeftEyeBall", "RightEyeBall", "MouthSmile", "SleepZSmall", "SleepZMedium", "SleepZLarge"):
            centers[name] = art.center(name)
        self.limbs = {name: art.limb(name) for name in LIMB_WIDTH}
        middle = sum(centers[b][0] for b in BARS) / 4
        soles = [art.bounds(s) for s in ("LeftShoe", "RightShoe")]
        floor = sum(s[3] for s in soles) / 2
        opening = art.part("MouthSurprisedOpening")
        body_bottom = max(art.bounds(b)[3] for b in BARS)
        self.pivots = {
            **{b: centers[b] for b in BARS},
            **{z: centers[z] for z in ("SleepZSmall", "SleepZMedium", "SleepZLarge")},
            "LeftEye": centers["LeftEyeBall"],
            "RightEye": centers["RightEyeBall"],
            "MouthSmile": centers["MouthSmile"],
            "MouthSurprised": (float(opening.get("cx")), float(opening.get("cy"))),
            "LeftHand": self.limbs["LeftArm"][3],
            "RightHand": self.limbs["RightArm"][3],
            "LeftShoe": (self.limbs["LeftLeg"][3][0] - 12, soles[0][3] - 6),
            "RightShoe": (self.limbs["RightLeg"][3][0] + 12, soles[1][3] - 6),
            "Mascot": (middle, floor),
            "BodyLean": (middle, floor - 28),
            "Body": (middle, body_bottom - 12),
            "Flip": (middle, body_bottom - 190),
            "Bars": (middle, sum(centers[b][1] for b in BARS) / 4),
            "Plate": art.center("FacePlate"),
            "GroundShadow": (middle, floor),
            **{name: prop.pivot for name, prop in PROPS.items()},
        }
        self.offset = (CENTER_X - middle, FLOOR_Y - floor)

    def parent_of(self, name):
        return {"Body": "BodyLean"}.get(name)

    def origin(self, name):
        """Position of a part inside its parent, as Rive and SVG store it."""
        x, y = self.pivots[name]
        px, py = self.pivots[self.parent_of(name)] if self.parent_of(name) else (0, 0)
        return x - px, y - py

    def _joint(self, name, inner):
        (x, y), (px, py) = self.origin(name), self.pivots[name]
        hidden = ' opacity="0"' if name in HIDDEN else ""
        return (
            f'<g id="{name}" transform="translate({x:.2f},{y:.2f})"{hidden}>'
            f'<g id="{name}Parts" transform="translate({-px:.2f},{-py:.2f})">{inner}</g></g>'
        )

    def svg(self, limbs, shadow):
        """The full figure. `limbs` maps a limb name to markup, empty when the host draws it."""
        art, joint = self.art, self._joint
        simple = lambda name: joint(name, art.shapes(name))
        eyes = "".join(joint(side, art.shapes(side)) for side in ("LeftEye", "RightEye"))
        group = lambda name, inner, extra="": f'<g id="{name}"{extra}>{inner}</g>'
        props = lambda slot: "".join(joint(name, PROPS[name].art) for name in in_slot(slot))
        face = group("Face", group(
            "Eyes",
            group("EyesOpen", eyes)
            + group("EyesHappy", art.shapes("EyesHappy"), ' opacity="0"')
            + group("EyesSleepy", art.shapes("EyesSleepy"), ' opacity="0"')
            + props("eyes"),
        ) + simple("MouthSmile") + simple("MouthSurprised") + props("face"))
        body = joint("Body", limbs["LeftArm"] + limbs["RightArm"] + joint("RightHand", props("grip") + art.shapes("RightHand")) + joint("Plate", art.shapes("FacePlate"))
                     + joint("Bars", "".join(map(simple, BARS))) + face + props("body")
                     + joint("LeftHand", props("hand") + art.shapes("LeftHand")))
        lean_x, lean_y = self.pivots["BodyLean"]
        figure = props("floor") + limbs["LeftLeg"] + limbs["RightLeg"] + simple("LeftShoe") + simple("RightShoe") + group(
            "BodyLean", body, f' transform="translate({lean_x:.2f},{lean_y:.2f})"') + props("front")
        sleep = "".join(map(simple, ("SleepZSmall", "SleepZMedium", "SleepZLarge")))
        stage = f' transform="translate({self.offset[0]:.2f},{self.offset[1]:.2f})"'
        return group("Stage", shadow + props("back") + joint("Mascot", joint("Flip", figure)) + sleep + props("world"), stage)

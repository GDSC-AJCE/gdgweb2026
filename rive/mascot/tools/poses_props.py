"""Little scenes with a prop: coding, having an idea, searching, in love, cool, in the music, dizzy."""
import math

from poses_base import LEFT_UP, RIGHT_UP
from poses_tricks import LEFT_OUT, RIGHT_HIP, RIGHT_OUT, TURN, land, smile, wave


def code(pose):
    """Sits down with a laptop and types, with a quick bounce when something works."""
    p = pose("Code", 144, loop=True)
    p.show("Laptop").key("Laptop", "y", (0, 84, "io"), (110, 84, "o"), (116, 76, "io"), (122, 84, "hold"))
    p.key("Body", "y", (0, 96, "soft"), (50, 100, "soft"), (100, 96, "io"), (110, 112, "o"), (119, 64, "io"), (131, 104, "io"), (144, 96, "hold"))
    p.key("Body", "scaleY", (0, -0.03, "soft"), (50, -0.02, "soft"), (100, -0.03, "io"), (110, -0.09, "o"), (119, 0.05, "io"), (131, -0.05, "io"), (144, -0.03, "hold"))
    p.key("Body", "rotation", (0, 0.02, "soft"), (50, -0.02, "soft"), (100, 0.02, "io"), (119, -0.03, "io"), (144, 0.02, "hold"))
    for side, out in (("Left", -1), ("Right", 1)):
        p.foot(side, "x", (0, out * 190, "hold")).foot(side, "y", (0, -14, "hold"))
        p.key(f"{side}Shoe", "rotation", (0, out * 0.22, "io"), (110, out * 0.22, "io"), (120, out * 0.4, "io"), (134, out * 0.22, "hold"))

    def typing(side, odd):
        out, turn = (-1, 34) if side == "Left" else (1, -214)
        at = lambda dy: ((out * 66, 94 + dy), (out * 150, 60), (out * 150, 130))
        tap = lambda n: -26 if (n + odd) % 2 else 10
        keys = [(n * 8, at(tap(n)), turn + out * tap(n) / 3, "io") for n in range(13)]
        raised = (LEFT_OUT, -30) if side == "Left" else (RIGHT_OUT, -130)
        return p.arm(side, *keys, (110, at(16), turn, "o"), (120, *raised, "io"), (134, at(tap(1)), turn, "io"), (144, *keys[0][1:3], "hold"))

    typing("Left", 0)
    typing("Right", 1)
    p.key("Eyes", "x", (0, -15, "lin"), (34, 15, "o"), (40, -15, "lin"), (72, 15, "o"), (78, -15, "lin"), (104, 6, "io"), (112, 0, "io"), (136, 0, "io"), (144, -15, "hold"))
    p.key("Eyes", "y", (0, 14, "hold"), (106, 14, "io"), (116, -6, "io"), (130, -6, "io"), (142, 14, "hold"))
    smile(p, (0, -0.3, "hold"), (106, -0.3, "back"), (118, 0.6, "io"), (140, -0.3, "hold"))
    return p


def idea(pose):
    """Ponders, then a light bulb pops on and it leaps with an arm in the air."""
    p = pose("Idea", 156, loop=False)
    chin, up = ((104, 96), (-120, 110), (-10, 160)), ((-196, -290), (-210, 40), (-270, -170))
    p.arm("Left", (0, None, 0, "io"), (16, chin, 30, "soft"), (34, ((108, 88), (-120, 108), (-8, 156)), 38, "soft"), (46, chin, 30, "o"),
          (60, up, 12, "soft"), (84, ((-206, -272), (-212, 44), (-280, -156)), 2, "soft"), (112, up, 12, "io"), (144, None, 0, "hold"))
    p.arm("Right", (0, None, 0, "io"), (16, RIGHT_HIP, 62, "soft"), (46, RIGHT_HIP, 62, "o"), (60, RIGHT_OUT, -110, "soft"),
          (112, ((235, 10), (100, 50), (190, 60)), -90, "io"), (144, None, 0, "hold"))
    p.key("Eyes", "x", (0, 0, "io"), (14, 18, "io"), (30, -16, "io"), (44, 0, "io"), (150, 0, "hold"))
    p.key("Eyes", "y", (0, 0, "io"), (14, -14, "io"), (44, -16, "io"), (120, -18, "io"), (140, 0, "hold"))
    p.key("Body", "rotation", (0, 0, "io"), (16, 0.08, "soft"), (44, 0.05, "o"), (60, -0.03, "soft"), (100, 0.02, "io"), (140, 0, "hold"))
    p.key("Mascot", "y", (0, 0, "hold"), (50, 0, "o"), (62, -62, "i"), (74, 0, "hold"))
    p.key("Body", "y", (0, 0, "io"), (16, 12, "io"), (42, 8, "io"), (49, 48, "o"), (58, -20, "io"), (74, 0, "o"), (80, 42, "io"), (92, -12, "io"), (106, 0, "hold"))
    p.key("Body", "scaleY", (0, 0, "io"), (42, 0, "io"), (49, -0.14, "o"), (58, 0.11, "io"), (74, 0.03, "o"), (80, -0.12, "io"), (92, 0.04, "io"), (106, 0, "hold"))
    p.key("Body", "scaleX", (0, 0, "io"), (42, 0, "io"), (49, 0.1, "o"), (58, -0.07, "io"), (74, -0.02, "o"), (80, 0.09, "io"), (92, -0.02, "io"), (106, 0, "hold"))
    p.spread((0, 0, "hold"), (49, -0.2, "o"), (60, 1.6, "io"), (80, 0.4, "io"), (106, 0, "hold"))
    p.key("GroundShadow", "scaleX", (0, 0, "hold"), (50, 0, "o"), (62, -0.3, "i"), (74, 0, "hold"))
    p.pop("Bulb", 46, 146).key("Bulb", "y", (0, 0, "hold"), (50, 0, "o"), (62, -84, "io"), (80, 0, "soft"), (110, -14, "soft"), (140, 0, "hold"))
    p.key("Bulb", "rotation", (0, 0, "hold"), (48, -0.3, "io"), (58, 0.22, "io"), (68, -0.14, "io"), (78, 0.08, "io"), (88, 0, "hold"))
    smile(p, (0, 0, "io"), (14, -0.5, "io"), (46, -0.5, "back"), (60, 0.8, "soft"), (124, 0.6, "io"), (146, 0, "hold"))
    land(p, 74, 0.8)
    return p


def search(pose):
    """Creeps from side to side behind a magnifying glass."""
    p = pose("Search", 200, loop=True)
    p.show("Magnifier")
    glass, lower = ((81, 122), (-130, 70), (-60, 170)), ((74, 132), (-130, 72), (-64, 174))
    p.arm("Left", (0, glass, 40, "soft"), (50, lower, 35, "soft"), (100, glass, 40, "soft"), (150, lower, 35, "soft"), (200, glass, 40, "hold"))
    down, out = ((170, 110), (110, 30), (190, 60)), ((200, 60), (110, 30), (200, 40))
    p.arm("Right", (0, down, -20, "soft"), (50, out, -60, "soft"), (100, down, -20, "soft"), (150, out, -60, "soft"), (200, down, -20, "hold"))
    p.key("Body", "x", (0, -70, "io"), (80, 74, "soft"), (100, 74, "io"), (180, -70, "soft"), (200, -70, "hold"))
    p.key("Body", "rotation", (0, -0.07, "io"), (40, 0.1, "io"), (80, 0.07, "soft"), (100, 0.07, "io"), (140, -0.1, "io"), (180, -0.07, "soft"), (200, -0.07, "hold"))
    creep = [(f, n % 2, "io") for n, f in enumerate((0, 20, 40, 60, 80))] + [(f, n % 2, "io") for n, f in enumerate((100, 120, 140, 160, 180))] + [(200, 0, "hold")]
    p.key("Body", "y", *[(f, 14 if up else 35, e) for f, up, e in creep]).key("Body", "scaleY", *[(f, 0.01 if up else -0.04, e) for f, up, e in creep])
    for side, first, second, low, high in (("Left", 20, 100, -60, 46), ("Right", 0, 120, -46, 60)):
        p.foot(side, "x", (0, low, "hold"), (first, low, "io"), (first + 40, high, "hold"), (second, high, "io"), (second + 40, low, "hold"), (200, low, "hold"))
        p.foot(side, "y", (0, 0, "hold"), (first, 0, "o"), (first + 20, -56, "i"), (first + 40, 0, "hold"), (second, 0, "o"), (second + 20, -56, "i"), (second + 40, 0, "hold"), (200, 0, "hold"))
    p.key("Eyes", "x", (0, -16, "io"), (30, 16, "io"), (90, 16, "io"), (130, -16, "hold")).key("Eyes", "y", (0, 6, "hold"))
    smile(p, (0, -0.35, "hold"))
    return p


def love(pose):
    """Heart eyes, a hand to its cheek, and hearts drifting up."""
    p = pose("Love", 144, loop=True)
    p.face("Heart", "Smile")
    once = ((0, 0, "o"), (8, 0.22, "io"), (20, 0, "o"), (28, 0.14, "io"), (42, 0, "hold"))
    beat = [(f + start, v, e) for start in (0, 72) for f, v, e in once] + [(144, 0, "hold")]
    p.scale("EyesHeart", *beat).scale("Blush", *beat).show("Blush")
    p.trace("Body", "rotation", wave(0.085)).trace("Body", "x", wave(26))
    p.key("Body", "y", *[(f, 10 - v * 90, e) for f, v, e in beat]).key("Body", "scaleY", *[(f, v * 0.2, e) for f, v, e in beat])
    p.spread(*[(f, v * 4, e) for f, v, e in beat])
    cheek = ((6, 62), (-150, 100), (-90, 150))
    p.arm("Left", (0, cheek, 24, "soft"), (72, ((14, 50), (-150, 96), (-84, 142)), 34, "soft"), (144, cheek, 24, "hold"))
    side, lower = ((214, -110), (170, 60), (262, -10)), ((222, -90), (170, 64), (264, 6))
    p.arm("Right", (0, side, -152, "soft"), (36, lower, -132, "soft"), (72, side, -152, "soft"), (108, lower, -132, "soft"), (144, side, -152, "hold"))
    for foot, lift in (("Left", 0), ("Right", 0.5)):
        for part in (f"{foot}Shoe", f"{foot}Leg1"):
            p.trace(part, "y", lambda u, at=lift: min(0, -34 * math.sin(TURN * (u + at))))
    for n, name in enumerate("ABC"):
        heart, rise = f"Heart{name}", lambda u, at=n / 3: (u + at) % 1
        p.trace(heart, "y", lambda u, r=rise: 150 - 400 * r(u)).trace(heart, "x", lambda u, r=rise: 34 * math.sin(TURN * r(u) * 1.5))
        p.trace(heart, "opacity", lambda u, r=rise: max(0, min(1, r(u) * 6, (1 - r(u)) * 3.2)))
        for prop in ("scaleX", "scaleY"):
            p.trace(heart, prop, lambda u, r=rise: -0.7 + 0.85 * min(1, r(u) * 2.4))
    smile(p, (0, 0.5, "soft"), (72, 0.7, "soft"), (144, 0.5, "hold"))
    return p


def cool(pose):
    """Sunglasses drop on, it leans back and gives a slow nod."""
    p = pose("Cool", 190, loop=False)
    p.show("Shades", 4, 182)
    p.key("Shades", "y", (0, -620, "hold"), (4, -620, "i"), (26, 0, "o"), (31, -16, "io"), (38, 0, "hold"), (164, 0, "i"), (182, -700, "hold"))
    p.key("Shades", "rotation", (0, -0.5, "hold"), (4, -0.5, "io"), (26, 0.04, "io"), (38, 0, "hold"), (164, 0, "io"), (182, 0.6, "hold"))
    p.key("Body", "y", (0, 0, "hold"), (25, 0, "o"), (31, 40, "io"), (46, -8, "io"), (60, 8, "soft"), (82, 24, "io"), (96, 2, "io"), (112, 24, "io"), (128, 6, "io"), (156, 12, "o"), (168, -22, "io"), (186, 0, "hold"))
    p.key("Body", "scaleY", (0, 0, "hold"), (25, 0, "o"), (31, -0.1, "io"), (46, 0.03, "io"), (60, 0, "io"), (82, -0.05, "io"), (96, 0.02, "io"), (112, -0.05, "io"), (128, 0, "io"), (156, -0.04, "o"), (168, 0.06, "io"), (186, 0, "hold"))
    p.key("Body", "rotation", (0, 0, "io"), (30, 0.02, "io"), (58, -0.14, "soft"), (82, -0.1, "io"), (96, -0.15, "io"), (112, -0.1, "io"), (128, -0.14, "io"), (156, -0.1, "io"), (180, 0, "hold"))
    p.key("Body", "x", (0, 0, "io"), (58, -24, "soft"), (150, -24, "io"), (180, 0, "hold"))
    p.foot("Right", "x", (0, 0, "hold"), (40, 0, "io"), (58, 70, "hold"), (156, 70, "io"), (176, 0, "hold"))
    p.foot("Right", "y", (0, 0, "hold"), (40, 0, "o"), (49, -40, "i"), (58, 0, "hold"), (156, 0, "o"), (166, -40, "i"), (176, 0, "hold"))
    p.key("RightShoe", "rotation", (0, 0, "hold"), *[(60 + 12 * n, -0.3 * (n % 2), "io") for n in range(7)])
    snap, wide = ((-236, -64), (-160, 80), (-280, 40)), ((-250, -20), (-160, 90), (-280, 70))
    p.arm("Left", (0, None, 0, "io"), (34, ((-190, 70), (-80, 80), (-160, 100)), -30, "io"), (58, snap, -10, "io"), (82, wide, -44, "io"), (96, snap, -10, "io"),
          (112, wide, -44, "io"), (128, snap, -10, "io"), (156, snap, -14, "io"), (186, None, 0, "hold"))
    p.arm("Right", (0, None, 0, "io"), (34, ((170, 90), (80, 60), (160, 90)), -20, "io"), (58, RIGHT_HIP, 62, "soft"), (156, RIGHT_HIP, 60, "io"), (186, None, 0, "hold"))
    smile(p, (0, 0, "io"), (30, -0.3, "back"), (56, 0.3, "soft"), (156, 0.35, "io"), (186, 0, "hold"))
    return p


def vibe(pose):
    """Headphones on, lost in the music."""
    p = pose("Vibe", 96, loop=True)
    p.show("Headphones").face("Happy", "Smile")
    beat = [(f, -1 if n % 2 else 1, "io" if n % 2 else "o") for n, f in enumerate(range(0, 96, 12))] + [(96, 1, "hold")]
    on_beat = lambda middle, size: [(f, middle + size * v, e) for f, v, e in beat]
    p.key("Body", "y", *on_beat(12, 20)).key("Body", "scaleY", *on_beat(0, -0.045)).key("Body", "scaleX", *on_beat(0, 0.03))
    p.trace("Body", "rotation", wave(0.1)).trace("Body", "x", wave(34))
    p.key("Headphones", "y", *on_beat(0, 5)).spread(*on_beat(0.4, 0.4))
    p.knee("Left", *on_beat(0.22, 0.2)).knee("Right", *on_beat(0.22, 0.2)).key("RightShoe", "rotation", *on_beat(-0.16, 0.16))
    cup = ((-150, -96), (-190, 60), (-250, -20))
    p.arm("Left", (0, cup, 52, "soft"), (48, ((-160, -84), (-190, 64), (-254, -10)), 44, "soft"), (96, cup, 52, "hold"))
    near, far = ((190, -90), (120, 70), (220, 10)), ((252, -60), (130, 60), (250, 30))
    p.arm("Right", (0, near, -168, "soft"), (24, far, -126, "soft"), (48, near, -168, "soft"), (72, far, -126, "soft"), (96, near, -168, "hold"))
    for note, at, way in (("NoteA", 0.0, -1), ("NoteB", 0.5, 1)):
        rise = lambda u, at=at: (u + at) % 1
        p.trace(note, "y", lambda u, r=rise: 120 - 300 * r(u)).trace(note, "x", lambda u, r=rise, w=way: w * 70 * r(u) + 18 * math.sin(TURN * 2 * r(u)))
        p.trace(note, "opacity", lambda u, r=rise: max(0, min(1, r(u) * 7, (1 - r(u)) * 3.5)))
        p.trace(note, "rotation", lambda u, r=rise: 0.25 * math.sin(TURN * 2 * r(u)))
    smile(p, (0, 0.5, "soft"), (48, 0.3, "soft"), (96, 0.5, "hold"))
    return p


def dizzy(pose):
    """Spiral eyes, wobbling knees and stars circling overhead."""
    p = pose("Dizzy", 120, loop=True)
    p.face("Dizzy", "Surprised")
    for side in ("Left", "Right"):
        p.key(f"Spiral{side}", "rotation", (0, 0, "lin"), (120, -TURN * 2, "hold"))
        p.trace(f"{side}Leg0", "outRotation", wave(0.4, 2)).trace(f"{side}Leg1", "inRotation", wave(0.4, 2, 0.5))
    p.trace("Body", "x", wave(52)).trace("Body", "y", wave(16, 2, 0.1, 20)).trace("Body", "rotation", wave(0.13, 1, 0.12)).trace("Body", "scaleY", wave(0.03, 2))
    for n, (bar, prop) in enumerate((("BlueBar", "x"), ("RedBar", "y"), ("GreenBar", "x"), ("YellowBar", "y"))):
        p.trace(bar, prop, wave(9, 2, n * 0.2))
    for n, name in enumerate("ABC"):
        star, angle = f"Star{name}", lambda u, at=n / 3: TURN * (u + at)
        p.show(star).trace(star, "x", lambda u, a=angle: 10 + 270 * math.cos(a(u)) + 60 * math.sin(TURN * u))
        p.trace(star, "y", lambda u, a=angle: 52 * math.sin(a(u)) - 20).trace(star, "rotation", lambda u: TURN * u)
        for prop in ("scaleX", "scaleY"):
            p.trace(star, prop, lambda u, a=angle: -0.08 + 0.3 * math.sin(a(u)))
    limp_left, limp_right = ((-180, 120), (-110, 50), (-180, 70)), ((170, 130), (110, 50), (180, 70))
    flung_left, flung_right = ((-225, 60), (-110, 50), (-200, 50)), ((225, 60), (110, 50), (200, 50))
    p.arm("Left", (0, limp_left, -60, "soft"), (60, flung_left, -50, "soft"), (120, limp_left, -60, "hold"))
    p.arm("Right", (0, flung_right, -50, "soft"), (60, limp_right, -10, "soft"), (120, flung_right, -50, "hold"))
    return p


SCENES = (code, idea, search, love, cool, vibe, dizzy)

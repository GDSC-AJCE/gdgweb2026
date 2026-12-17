"""Moods for guiding visitors: walking, pointing, thinking, talking, and small moments between them."""
from poses_base import LEFT_UP, RIGHT_UP

LEFT_BELLY = ((-28, 92), (-205, 20), (-190, 170))
RIGHT_OUT = ((186, 64), (84, 74), (150, 118))


def _walk(pose, name, direction):
    """Walks on the spot; the page moves the mascot. One loop is two steps."""
    p = pose(name, 48, loop=True)
    reach = 40 * direction
    p.foot("Left", "x", (0, -reach, "io"), (24, reach, "lin"), (48, -reach, "hold"))
    p.foot("Left", "y", (0, 0, "o"), (11, -46, "i"), (24, 0, "hold"), (48, 0, "hold"))
    p.foot("Right", "x", (0, reach, "lin"), (24, -reach, "io"), (48, reach, "hold"))
    p.foot("Right", "y", (0, 0, "hold"), (24, 0, "o"), (35, -46, "i"), (48, 0, "hold"))
    tilt = 0.16 * direction
    p.key("LeftShoe", "rotation", (0, tilt, "io"), (11, -tilt / 2, "io"), (24, 0, "hold"), (40, 0, "io"), (48, tilt, "hold"))
    p.key("RightShoe", "rotation", (0, 0, "hold"), (16, 0, "io"), (24, tilt, "io"), (35, -tilt / 2, "io"), (48, 0, "hold"))
    p.key("Body", "y", (0, 12, "io"), (12, -14, "io"), (24, 12, "io"), (36, -14, "io"), (48, 12, "hold"))
    p.key("Body", "scaleY", (0, -0.025, "io"), (12, 0.02, "io"), (24, -0.025, "io"), (36, 0.02, "io"), (48, -0.025, "hold"))
    p.key("Body", "rotation", (0, 0.045 * direction - 0.035, "io"), (24, 0.045 * direction + 0.035, "io"), (48, 0.045 * direction - 0.035, "hold"))
    p.key("Eyes", "x", (0, 13 * direction, "hold"))
    back, front = ((-205, 78), (-80, 100), (-165, 130)), ((-128, 60), (-70, 80), (-128, 100))
    p.arm("Left", (0, back, -60, "io"), (24, front, -18, "io"), (48, back, -60, "hold"))
    back, front = ((72, 160), (56, 50), (86, 100)), ((165, 118), (74, 60), (140, 110))
    p.arm("Right", (0, back, 12, "io"), (24, front, -38, "io"), (48, back, 12, "hold"))
    return p


def walk_right(pose):
    return _walk(pose, "WalkRight", 1)


def walk_left(pose):
    return _walk(pose, "WalkLeft", -1)


def point_left(pose):
    """Presents something on the left with an open palm, nudging towards it."""
    p = pose("PointLeft", 120, loop=True)
    near, far = ((-268, -58), (-110, 66), (-190, 10)), ((-296, -70), (-120, 60), (-214, -6))
    p.arm("Left", (0, near, -78, "io"), (18, far, -86, "soft"), (36, near, -78, "io"), (54, far, -86, "soft"), (84, near, -78, "soft"), (120, near, -78, "hold"))
    p.arm("Right", (0, None, 8, "soft"), (60, ((100, 138), (66, 46), (98, 86)), -2, "soft"), (120, None, 8, "hold"))
    p.key("Body", "rotation", (0, -0.03, "io"), (18, -0.06, "soft"), (36, -0.03, "io"), (54, -0.06, "soft"), (84, -0.03, "soft"), (120, -0.03, "hold"))
    p.key("Body", "x", (0, -6, "io"), (18, -16, "soft"), (36, -6, "io"), (54, -16, "soft"), (84, -6, "soft"), (120, -6, "hold"))
    p.key("Eyes", "x", (0, -15, "hold"), (84, -15, "io"), (92, 4, "hold"), (110, 4, "io"), (118, -15, "hold"))
    p.key("MouthSmile", "scaleY", (0, 0.18, "hold")).key("MouthSmile", "scaleX", (0, 0.1, "hold"))
    return p


def point_right(pose):
    p = pose("PointRight", 120, loop=True)
    near, far = ((262, -52), (110, 70), (186, 16)), ((290, -64), (120, 64), (210, 0))
    p.arm("Right", (0, near, -100, "io"), (18, far, -94, "soft"), (36, near, -100, "io"), (54, far, -94, "soft"), (84, near, -100, "soft"), (120, near, -100, "hold"))
    p.arm("Left", (0, None, -8, "soft"), (60, ((-165, 2), (-69, 68), (-129, 50)), 2, "soft"), (120, None, -8, "hold"))
    p.key("Body", "rotation", (0, 0.03, "io"), (18, 0.06, "soft"), (36, 0.03, "io"), (54, 0.06, "soft"), (84, 0.03, "soft"), (120, 0.03, "hold"))
    p.key("Body", "x", (0, 6, "io"), (18, 16, "soft"), (36, 6, "io"), (54, 16, "soft"), (84, 6, "soft"), (120, 6, "hold"))
    p.key("Eyes", "x", (0, 15, "hold"), (84, 15, "io"), (92, -4, "hold"), (110, -4, "io"), (118, 15, "hold"))
    p.key("MouthSmile", "scaleY", (0, 0.18, "hold")).key("MouthSmile", "scaleX", (0, 0.1, "hold"))
    return p


def think(pose):
    """Scratches its head and looks for the answer."""
    p = pose("Think", 240, loop=True)
    rest, scratch = ((-112, -352), (-262, 40), (-290, -330)), ((-100, -362), (-262, 34), (-282, -342))
    strokes = [(40 + 9 * i, scratch if i % 2 else rest, 92 if i % 2 else 108, "io") for i in range(9)]
    p.arm("Left", (0, rest, 108, "soft"), *strokes, (150, rest, 104, "soft"), (240, rest, 108, "hold"))
    p.arm("Right", (0, ((70, 150), (66, 50), (90, 96)), 14, "soft"), (120, ((78, 142), (66, 46), (94, 88)), 4, "soft"), (240, ((70, 150), (66, 50), (90, 96)), 14, "hold"))
    p.key("Body", "rotation", (0, 0.05, "soft"), (120, 0.075, "soft"), (240, 0.05, "hold"))
    p.key("Body", "y", (0, 0, "soft"), (120, -8, "soft"), (240, 0, "hold"))
    p.key("Eyes", "x", (0, 14, "hold"), (124, 14, "io"), (138, -14, "hold"), (204, -14, "io"), (218, 14, "hold"))
    p.key("Eyes", "y", (0, -15, "hold"), (124, -15, "io"), (131, -8, "io"), (138, -15, "hold"), (204, -15, "io"), (211, -8, "io"), (218, -15, "hold"))
    p.key("MouthSmile", "scaleX", (0, -0.3, "soft"), (120, -0.22, "soft"), (240, -0.3, "hold"))
    p.key("MouthSmile", "scaleY", (0, -0.52, "soft"), (120, -0.45, "soft"), (240, -0.52, "hold"))
    return p


def talk(pose):
    """Explains something: the mouth works, the free hand helps."""
    p = pose("Talk", 144, loop=True)
    shut, half, wide = (0.02, -0.62), (0.0, -0.2), (0.14, 0.34)
    syllables = [(0, half), (8, wide), (15, shut), (22, wide), (30, half), (37, wide), (45, shut), (58, shut), (65, wide), (73, half), (80, wide),
                 (88, shut), (95, half), (103, wide), (111, shut), (132, shut), (144, half)]
    for axis, prop in enumerate(("scaleX", "scaleY")):
        p.key("MouthSmile", prop, *[(f, shape[axis], "io") for f, shape in syllables])
    low, high = RIGHT_OUT, ((206, 10), (96, 70), (190, 80))
    p.arm("Right", (0, low, -104, "io"), (22, high, -128, "io"), (45, low, -100, "io"), (72, high, -126, "io"), (104, low, -104, "soft"), (144, low, -104, "hold"))
    p.arm("Left", (0, None, -6, "soft"), (48, ((-168, 2), (-69, 68), (-129, 50)), 8, "soft"), (96, None, -6, "soft"), (144, None, -6, "hold"))
    p.key("Body", "rotation", (0, 0, "io"), (22, 0.03, "io"), (58, -0.02, "io"), (80, 0.03, "io"), (120, 0, "soft"), (144, 0, "hold"))
    p.key("Body", "y", (0, 0, "io"), (22, -10, "io"), (45, 3, "io"), (72, -10, "io"), (104, 2, "soft"), (144, 0, "hold"))
    return p


def laugh(pose):
    """Holds its belly and shakes."""
    p = pose("Laugh", 60, loop=True)
    beats = range(0, 61, 6)
    p.key("Body", "y", *[(f, 14 if (f // 6) % 2 == 0 else -6, "io") for f in beats])
    p.key("Body", "scaleY", *[(f, -0.035 if (f // 6) % 2 == 0 else 0.02, "io") for f in beats])
    p.key("Body", "rotation", (0, -0.055, "io"), (30, 0.03, "io"), (60, -0.055, "hold"))
    p.spread(*[(f, 0.1 if (f // 6) % 2 == 0 else 0.7, "io") for f in beats])
    p.face("Happy", "Smile")
    p.key("MouthSmile", "scaleX", (0, 0.32, "hold"))
    p.key("MouthSmile", "scaleY", *[(f, 0.72 if (f // 6) % 2 == 0 else 0.5, "io") for f in beats])
    shaken = ((-28, 84), (-205, 14), (-190, 162))
    p.arm("Left", *[(f, LEFT_BELLY if (f // 6) % 2 == 0 else shaken, 84, "io") for f in beats])
    p.arm("Right", (0, ((150, 112), (80, 50), (142, 92)), -30, "io"), (30, ((138, 124), (80, 50), (136, 96)), -16, "io"), (60, ((150, 112), (80, 50), (142, 92)), -30, "hold"))
    return p


def bow(pose):
    """Thanks the visitor, hand on heart."""
    p = pose("Bow", 116, loop=False)
    p.key("Body", "y", (0, 0, "io"), (12, -12, "io"), (36, 46, "soft"), (68, 46, "io"), (90, -8, "io"), (108, 0, "hold"))
    p.key("Body", "scaleY", (0, 0, "io"), (12, 0.03, "io"), (36, -0.13, "soft"), (68, -0.13, "io"), (90, 0.03, "io"), (108, 0, "hold"))
    p.key("Body", "scaleX", (0, 0, "io"), (12, -0.015, "io"), (36, 0.045, "soft"), (68, 0.045, "io"), (90, -0.01, "io"), (108, 0, "hold"))
    p.key("Body", "rotation", (0, 0, "io"), (36, 0.06, "soft"), (68, 0.06, "io"), (100, 0, "hold"))
    p.key("Eyes", "y", (0, 0, "io"), (36, 22, "hold"), (68, 22, "io"), (90, 0, "hold"))
    p.face("Sleepy", "Smile", during=(26, 76))
    p.arm("Left", (0, None, -5, "io"), (30, LEFT_BELLY, 80, "soft"), (70, LEFT_BELLY, 80, "io"), (106, None, -5, "hold"))
    p.arm("Right", (0, None, 4, "io"), (34, ((222, 30), (90, 90), (180, 96)), -112, "soft"), (70, ((222, 30), (90, 90), (180, 96)), -112, "io"), (106, None, 4, "hold"))
    return p


def stretch(pose):
    """Yawns and stretches while nobody needs it."""
    p = pose("Stretch", 170, loop=False)
    p.key("Body", "y", (0, 0, "io"), (24, 18, "io"), (60, -24, "soft"), (104, -24, "io"), (126, 14, "io"), (150, 0, "hold"))
    p.key("Body", "scaleY", (0, 0, "io"), (24, -0.05, "io"), (60, 0.085, "soft"), (104, 0.09, "io"), (126, -0.04, "io"), (150, 0, "hold"))
    p.key("Body", "scaleX", (0, 0, "io"), (24, 0.03, "io"), (60, -0.045, "soft"), (104, -0.05, "io"), (126, 0.03, "io"), (150, 0, "hold"))
    p.key("Body", "rotation", (0, 0, "io"), (60, -0.05, "soft"), (84, 0.05, "soft"), (108, 0, "hold"))
    p.spread((0, 0, "io"), (24, -0.2, "io"), (60, 0.9, "soft"), (104, 0.9, "io"), (126, 0, "hold"))
    p.face("Sleepy", "Surprised", during=(28, 112))
    p.key("MouthSurprised", "scaleY", (0, -0.5, "hold"), (28, -0.5, "io"), (60, 0.35, "soft"), (96, 0.35, "io"), (112, -0.4, "hold"))
    p.key("MouthSurprised", "scaleX", (0, -0.4, "hold"), (28, -0.4, "io"), (60, 0.2, "soft"), (96, 0.2, "io"), (112, -0.3, "hold"))
    p.arm("Left", (0, None, -5, "io"), (24, ((-180, 60), (-80, 90), (-160, 110)), -40, "io"), (60, LEFT_UP, 6, "soft"), (104, LEFT_UP, -8, "io"),
          (134, ((-185, 50), (-75, 90), (-155, 100)), -24, "io"), (162, None, -5, "hold"))
    p.arm("Right", (0, None, 4, "io"), (24, ((130, 130), (80, 50), (130, 90)), -10, "io"), (60, RIGHT_UP, -170, "soft"), (104, RIGHT_UP, -156, "io"),
          (134, ((130, 120), (80, 40), (130, 80)), -8, "io"), (162, None, 4, "hold"))
    return p


def look_around(pose):
    """Leans over for a look to each side."""
    p = pose("LookAround", 170, loop=False)
    p.key("Body", "rotation", (0, 0, "io"), (24, -0.09, "soft"), (66, -0.09, "io"), (94, 0.09, "soft"), (134, 0.09, "io"), (160, 0, "hold"))
    p.key("Body", "x", (0, 0, "io"), (24, -20, "soft"), (66, -20, "io"), (94, 20, "soft"), (134, 20, "io"), (160, 0, "hold"))
    p.key("Body", "y", (0, 0, "io"), (24, -8, "soft"), (66, -8, "io"), (80, 10, "io"), (94, -8, "soft"), (134, -8, "io"), (160, 0, "hold"))
    p.key("Eyes", "x", (0, 0, "io"), (12, -18, "hold"), (70, -18, "io"), (84, 18, "hold"), (138, 18, "io"), (152, 0, "hold"))
    p.key("MouthSmile", "scaleX", (0, 0, "io"), (20, -0.2, "hold"), (136, -0.2, "io"), (156, 0, "hold"))
    p.key("MouthSmile", "scaleY", (0, 0, "io"), (20, -0.4, "hold"), (136, -0.4, "io"), (156, 0, "hold"))
    shade = ((-214, -262), (-250, 60), (-320, -190))
    p.arm("Left", (0, None, -5, "io"), (26, shade, 74, "soft"), (134, shade, 70, "io"), (162, None, -5, "hold"))
    p.arm("Right", (0, None, 4, "io"), (30, ((110, 136), (70, 46), (106, 90)), -8, "soft"), (134, ((78, 148), (66, 50), (90, 94)), 8, "io"), (160, None, 4, "hold"))
    return p


GUIDE = (walk_right, walk_left, point_left, point_right, think, talk, laugh, bow, stretch, look_around)

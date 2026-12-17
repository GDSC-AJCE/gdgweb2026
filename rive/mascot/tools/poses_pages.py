"""One pose per job around the website: drawing a page in, leading the way, and a scene for each page."""
import math

from poses_tricks import LEFT_HIP, LEFT_OUT, RIGHT_HIP, RIGHT_OUT, TURN, smile, wave


def draw(pose):
    """Runs to the right while scribbling with a pencil as tall as itself. The page moves it along."""
    p = pose("Draw", 32, loop=True)
    p.show("Pencil")
    for side, (start, half) in (("Left", (-70, 76)), ("Right", (76, -70))):
        ahead = start > 0
        p.foot(side, "x", (0, start, "lin" if ahead else "io"), (16, half, "io" if ahead else "lin"), (32, start, "hold"))
        lift = ((0, 0, "hold"), (16, 0, "o"), (24, -78, "i"), (32, 0, "hold")) if ahead else ((0, 0, "o"), (8, -78, "i"), (16, 0, "hold"))
        p.foot(side, "y", *lift)
    p.key("Body", "y", (0, 18, "io"), (8, -20, "io"), (16, 18, "io"), (24, -20, "io"), (32, 18, "hold"))
    p.key("Body", "scaleY", (0, -0.04, "io"), (8, 0.03, "io"), (16, -0.04, "io"), (24, 0.03, "io"), (32, -0.04, "hold"))
    p.key("Body", "rotation", (0, 0.1, "io"), (16, 0.15, "io"), (32, 0.1, "hold"))
    high, low = ((232, -70), (110, 60), (190, 10)), ((196, 84), (90, 40), (160, 100))
    p.arm("Right", (0, high, -114, "io"), (8, low, -92, "io"), (16, high, -114, "io"), (24, low, -92, "io"), (32, high, -114, "hold"))
    back, front = ((-214, 60), (-80, 100), (-175, 120)), ((-140, 40), (-70, 80), (-138, 90))
    p.arm("Left", (0, back, -66, "io"), (16, front, -10, "io"), (32, back, -66, "hold"))
    p.key("Eyes", "x", (0, 16, "hold")).key("Eyes", "y", (0, 8, "hold"))
    smile(p, (0, 0.5, "hold"))
    return p


def sketch(pose):
    """Stands and draws with great care, then leans back to judge the result."""
    p = pose("Sketch", 168, loop=True)
    p.show("Pencil")
    up, down, away = ((214, -22), (110, 60), (180, 30)), ((196, 60), (96, 46), (166, 90)), ((206, -96), (120, 60), (190, -10))
    strokes = [(n * 12, down if n % 2 else up, -96 if n % 2 else -110, "io") for n in range(9)]
    p.arm("Right", *strokes, (112, away, -128, "soft"), (146, away, -124, "io"), (168, up, -110, "hold"))
    p.arm("Left", (0, LEFT_HIP, -58, "soft"), (96, LEFT_HIP, -58, "hold"), (168, LEFT_HIP, -58, "hold"))
    p.key("Body", "rotation", *[(n * 12, 0.07 if n % 2 else 0.04, "io") for n in range(9)], (114, -0.09, "soft"), (146, -0.07, "io"), (168, 0.04, "hold"))
    p.key("Body", "y", *[(n * 12, 14 if n % 2 else 6, "io") for n in range(9)], (114, -6, "soft"), (146, -2, "io"), (168, 6, "hold"))
    p.key("Eyes", "x", (0, 17, "hold"), (146, 17, "hold")).key("Eyes", "y", (0, 12, "hold"), (98, 12, "io"), (112, 2, "hold"), (146, 2, "io"), (164, 12, "hold"))
    smile(p, (0, -0.35, "hold"), (98, -0.35, "back"), (114, 0.55, "soft"), (146, 0.5, "io"), (166, -0.35, "hold"))
    return p


def beckon(pose):
    """This way! Big scooping waves towards the right."""
    p = pose("Beckon", 96, loop=True)
    out, scoop = ((262, -96), (120, 60), (210, -20)), ((206, -214), (170, 50), (262, -110))
    p.arm("Right", (0, out, -104, "io"), (16, scoop, -196, "io"), (32, out, -104, "io"), (48, scoop, -196, "io"), (64, out, -104, "soft"), (80, out, -98, "soft"), (96, out, -104, "hold"))
    p.arm("Left", (0, LEFT_HIP, -58, "hold"))
    p.key("Body", "rotation", (0, 0.1, "io"), (16, 0.02, "io"), (32, 0.1, "io"), (48, 0.02, "io"), (64, 0.1, "soft"), (96, 0.1, "hold"))
    p.key("Body", "x", (0, 20, "io"), (16, -6, "io"), (32, 20, "io"), (48, -6, "io"), (64, 20, "hold"))
    p.key("Body", "y", (0, 8, "io"), (16, -14, "io"), (32, 8, "io"), (48, -14, "io"), (64, 8, "hold"))
    p.foot("Right", "x", (0, 44, "hold")).key("RightShoe", "rotation", (0, 0, "io"), (16, -0.22, "io"), (32, 0, "io"), (48, -0.22, "io"), (64, 0, "hold"))
    p.key("Eyes", "x", (0, 16, "hold"), (66, 16, "io"), (74, 0, "hold"), (86, 0, "io"), (94, 16, "hold"))
    smile(p, (0, 0.45, "io"), (16, 0.7, "io"), (32, 0.45, "io"), (48, 0.7, "io"), (64, 0.45, "hold"))
    return p


def read_map(pose):
    """Follows a route on a fold-out map and looks up when it knows the way."""
    p = pose("Map", 180, loop=True)
    p.show("Map").key("Map", "y", (0, 0, "soft"), (60, 8, "soft"), (118, 0, "io"), (130, 28, "soft"), (160, 28, "io"), (180, 0, "hold"))
    p.trace("Map", "rotation", wave(0.025, 2))
    left, right = ((-44, 232), (-150, 80), (-130, 220)), ((40, 250), (150, 70), (140, 230))
    p.arm("Left", (0, left, 8, "soft"), (60, ((-44, 240), (-150, 84), (-130, 228)), 12, "soft"), (130, ((-44, 258), (-150, 90), (-130, 240)), 8, "soft"), (180, left, 8, "hold"))
    p.arm("Right", (0, right, -160, "soft"), (60, ((40, 258), (150, 74), (140, 238)), -164, "soft"), (130, ((40, 276), (150, 80), (140, 250)), -160, "soft"), (180, right, -160, "hold"))
    p.key("Eyes", "x", (0, -14, "soft"), (56, 14, "io"), (66, -14, "soft"), (112, 14, "io"), (126, 0, "hold"), (164, 0, "io"), (178, -14, "hold"))
    p.key("Eyes", "y", (0, 18, "hold"), (114, 18, "io"), (126, -4, "hold"), (164, -4, "io"), (178, 18, "hold"))
    p.key("Body", "rotation", (0, -0.04, "soft"), (60, 0.04, "soft"), (112, -0.02, "io"), (130, 0.02, "soft"), (180, -0.04, "hold"))
    p.key("Body", "y", (0, 6, "soft"), (60, 12, "soft"), (112, 10, "o"), (124, -24, "io"), (138, 4, "io"), (180, 6, "hold"))
    smile(p, (0, -0.3, "hold"), (114, -0.3, "back"), (126, 0.6, "soft"), (164, 0.5, "io"), (178, -0.3, "hold"))
    return p


def mic(pose):
    """On stage: talks into a microphone and works the crowd."""
    p = pose("Mic", 144, loop=True)
    p.show("Mic")
    near, shift = ((-30, 196), (-160, 70), (-140, 190)), ((-24, 188), (-160, 66), (-136, 182))
    p.arm("Left", (0, near, 24, "soft"), (72, shift, 30, "soft"), (144, near, 24, "hold"))
    wide, high, low = RIGHT_OUT, ((236, -176), (170, 60), (270, -60)), ((190, 70), (100, 60), (170, 80))
    p.arm("Right", (0, low, -70, "io"), (22, wide, -112, "soft"), (44, low, -70, "io"), (70, high, -166, "soft"), (104, high, -158, "io"), (126, low, -70, "soft"), (144, low, -70, "hold"))
    beats = [(n * 9, (0.5, -0.45, 0.8, -0.2)[n % 4], "io") for n in range(12)]
    smile(p, *beats, (108, 0.7, "soft"), (134, 0.6, "io"), (144, 0.5, "hold"))
    p.trace("Body", "rotation", wave(0.06)).trace("Body", "x", wave(22))
    p.key("Body", "y", *[(n * 18, 12 if n % 2 else -8, "io") for n in range(8)], (144, -8, "hold"))
    p.key("Eyes", "x", (0, -12, "io"), (40, 12, "io"), (84, 0, "io"), (120, -12, "hold")).key("Eyes", "y", (0, -4, "hold"))
    p.key("LeftShoe", "rotation", *[(n * 18, 0.2 if n % 2 else 0, "io") for n in range(8)], (144, 0, "hold"))
    return p


def flag(pose):
    """Swings the chapter flag from side to side."""
    p = pose("Flag", 120, loop=True)
    p.show("Flag").face("Happy", "Smile")
    near, far = ((190, -120), (150, 60), (240, -30)), ((250, -60), (140, 60), (246, 20))
    p.arm("Right", (0, near, -110, "soft"), (60, far, -86, "soft"), (120, near, -110, "hold"))
    p.key("Flag", "scaleY", *[(n * 15, -0.1 if n % 2 else 0.04, "io") for n in range(8)], (120, 0.04, "hold"))
    p.arm("Left", (0, LEFT_OUT, -30, "soft"), (60, LEFT_HIP, -58, "soft"), (120, LEFT_OUT, -30, "hold"))
    p.trace("Body", "rotation", lambda u: -0.07 * math.cos(TURN * u)).trace("Body", "x", lambda u: -26 * math.cos(TURN * u))
    p.key("Body", "y", *[(n * 15, 16 if n % 2 else -12, "io") for n in range(8)], (120, -12, "hold"))
    for side, lift in (("Left", 0.5), ("Right", 0)):
        for part in (f"{side}Shoe", f"{side}Leg1"):
            p.trace(part, "y", lambda u, at=lift: min(0, -36 * math.sin(TURN * (u + at))))
    smile(p, (0, 0.6, "hold"))
    return p


def camera(pose):
    """Frames the shot, flash, then checks the picture with a grin."""
    p = pose("Camera", 168, loop=True)
    low = 226
    p.show("Camera").key("Camera", "y", (0, low, "io"), (24, 0, "soft"), (56, -4, "o"), (62, 10, "io"), (74, 0, "hold"), (88, 0, "io"), (112, low, "soft"), (140, low + 8, "soft"), (168, low, "hold"))
    p.key("Camera", "rotation", (0, 0.04, "io"), (24, -0.04, "soft"), (50, 0.03, "io"), (62, 0, "hold"), (90, 0, "io"), (112, 0.04, "hold"))

    def hold(side):
        out, turn = (-1, 16) if side == "Left" else (1, -176)
        grip = lambda y: ((44 if out > 0 else 16, y), (out * 150, y * 0.3 + 20), (out * 110, y - 10))
        return p.arm(side, (0, grip(256), turn, "io"), (24, grip(60), turn, "soft"), (62, grip(68), turn, "io"), (88, grip(60), turn, "io"), (112, grip(256), turn, "soft"), (140, grip(264), turn, "soft"), (168, grip(256), turn, "hold"))

    hold("Left")
    hold("Right")
    p.key("Flash", "opacity", (0, 0, "hold"), (60, 1, "o"), (76, 0, "hold")).scale("Flash", (0, -0.7, "hold"), (60, -0.5, "o"), (76, 0.5, "hold"))
    p.key("Flash", "rotation", (0, 0, "hold"), (60, 0, "o"), (76, 0.4, "hold"))
    p.key("Body", "rotation", (0, 0, "io"), (24, -0.09, "soft"), (50, 0.05, "io"), (62, 0, "hold"), (112, 0, "soft"), (140, 0.03, "soft"), (168, 0, "hold"))
    p.key("Body", "y", (0, 4, "io"), (24, 36, "soft"), (58, 40, "o"), (66, 8, "io"), (84, 26, "io"), (112, 0, "soft"), (126, -16, "io"), (140, 4, "hold"))
    p.knee("Left", (0, 0, "io"), (24, 0.4, "hold"), (84, 0.4, "io"), (112, 0, "hold")).knee("Right", (0, 0, "io"), (24, 0.4, "hold"), (84, 0.4, "io"), (112, 0, "hold"))
    p.key("Eyes", "y", (0, 16, "hold"), (4, 16, "io"), (20, 0, "hold"), (96, 0, "io"), (112, 16, "hold"))
    smile(p, (0, 0.5, "io"), (20, -0.2, "hold"), (90, -0.2, "back"), (116, 0.8, "soft"), (168, 0.5, "hold"))
    return p


def trophy(pose):
    """Holds the cup overhead and hops for the crowd."""
    p = pose("Trophy", 96, loop=True)
    p.show("Trophy").face("Happy", "Smile")
    hop = [(0, 0), (12, 1), (24, 0), (36, 0), (48, 1), (60, 0)]
    p.key("Mascot", "y", *[(f, -70 * v, "i" if v else "o") for f, v in hop], (96, 0, "hold"))
    p.key("Body", "y", (0, 26, "o"), (10, -16, "io"), (24, 10, "o"), (30, 34, "io"), (46, -16, "io"), (60, 10, "o"), (66, 34, "io"), (80, 0, "io"), (96, 26, "hold"))
    p.key("Body", "scaleY", (0, -0.08, "o"), (10, 0.07, "io"), (30, -0.1, "io"), (46, 0.07, "io"), (66, -0.1, "io"), (80, 0.02, "io"), (96, -0.08, "hold"))
    p.key("Trophy", "y", (0, 0, "o"), (14, -26, "io"), (30, 10, "io"), (50, -26, "io"), (66, 10, "io"), (80, 0, "hold"))
    p.trace("Trophy", "rotation", wave(0.07, 2)).key("GroundShadow", "scaleX", *[(f, -0.2 * v, "i" if v else "o") for f, v in hop], (96, 0, "hold"))
    left, right = ((24, -500), (-230, -90), (-80, -420)), ((-20, -500), (230, -90), (80, -420))
    p.arm("Left", (0, left, 12, "hold")).arm("Right", (0, right, -192, "hold"))
    for side in ("Left", "Right"):
        p.knee(side, (0, 0.3, "o"), (10, 0, "io"), (30, 0.4, "o"), (46, 0, "io"), (66, 0.4, "io"), (80, 0, "io"), (96, 0.3, "hold"))
    for n, (name, x, y) in enumerate((("A", -300, 40), ("B", 300, 0), ("C", 210, -150))):
        star, at = f"Star{name}", n * 30
        p.key(star, "x", (0, x, "hold")).key(star, "y", (0, y, "hold"))
        p.show(star).scale(star, (0, -0.98, "hold"), (at + 4, -0.98, "back"), (at + 16, 0.1, "io"), (at + 30, -0.98, "hold"))
        p.key(star, "rotation", (0, 0, "hold"), (at + 4, -0.5, "o"), (at + 30, 0.6, "hold"))
    smile(p, (0, 0.8, "hold"))
    return p


def mail(pose):
    """Throws a paper plane, watches it loop overhead and catches it again."""
    p = pose("Mail", 192, loop=True)
    throw, back = 30, 138
    ready, pull, follow = ((206, -60), (150, 60), (234, 10)), ((150, -120), (190, 40), (230, -50)), ((270, -60), (120, 40), (210, -20))
    p.arm("Right", (0, ready, -150, "io"), (20, pull, -190, "i"), (throw + 2, follow, -104, "soft"), (56, RIGHT_HIP, 62, "soft"), (112, RIGHT_HIP, 62, "io"), (back - 4, ready, -140, "o"), (back + 6, pull, -170, "io"), (160, ready, -150, "hold"))
    p.arm("Left", (0, LEFT_HIP, -58, "hold"), (44, LEFT_HIP, -58, "io"), (64, LEFT_OUT, -20, "soft"), (112, LEFT_OUT, -30, "io"), (back, LEFT_HIP, -58, "hold"))
    # Where the fingers hold it, seen from the plane's own resting place above the head.
    held = {0: (470, 180), 20: (400, 110), throw: (500, 190), back: (470, 190), back + 6: (404, 120), 160: (470, 180), 192: (470, 180)}

    def flight(u):
        frame = u * 192
        marks = sorted(held)
        if throw <= frame <= back:
            t = (frame - throw) / (back - throw)
            turn = TURN * t
            x = 500 - 30 * t + 170 * math.sin(math.pi * min(1, t * 4)) - 470 * (1 - math.cos(turn)) * 0.98
            return x, 190 - 450 * math.sin(math.pi * t) ** 0.8 - 60 * math.sin(turn * 2) * t
        a = max(m for m in marks if m <= frame)
        b = min((m for m in marks if m >= frame), default=a)
        t = 0 if a == b else (1 - math.cos(math.pi * (frame - a) / (b - a))) / 2
        return tuple(held[a][n] + (held[b][n] - held[a][n]) * t for n in (0, 1))

    def heading(u):
        frame = u * 192
        if not throw <= frame <= back:
            return -0.25 if frame < throw else -0.25 - TURN
        (x0, y0), (x1, y1) = flight(u - 0.006), flight(u + 0.006)
        angle = math.atan2(y1 - y0, x1 - x0)
        t = (frame - throw) / (back - throw)
        expected = -0.25 - TURN * t
        return angle + round((expected - angle) / TURN) * TURN

    p.show("Plane").trace("Plane", "x", lambda u: flight(u)[0]).trace("Plane", "y", lambda u: flight(u)[1])
    p.trace("Plane", "rotation", lambda u: heading(u) if u < 0.999 else -0.25)
    p.key("Eyes", "x", (0, 16, "hold"), (throw, 18, "io"), (84, -18, "io"), (back, 18, "hold")).key("Eyes", "y", (0, -2, "io"), (50, -16, "hold"), (112, -16, "io"), (back, -2, "hold"))
    p.key("Body", "rotation", (0, 0, "io"), (20, -0.09, "i"), (throw, 0.12, "io"), (84, -0.06, "io"), (back, 0.07, "io"), (160, 0, "hold"))
    p.key("Body", "y", (0, 4, "io"), (20, 26, "o"), (throw, -14, "io"), (52, 4, "io"), (back - 8, -16, "o"), (back + 6, 24, "io"), (160, 4, "hold"))
    smile(p, (0, 0.1, "io"), (throw, 0.6, "soft"), (84, 0.2, "io"), (back + 4, 0.8, "soft"), (176, 0.1, "hold"))
    return p


def fly(pose):
    """Rides a rocket pencil: how it gets from one place to the next."""
    p = pose("Fly", 48, loop=True)
    p.show("Rocket")
    p.show("Flame")
    p.trace("Flame", "scaleX", wave(0.22, 4)).trace("Flame", "scaleY", wave(0.1, 3, 0.3))
    p.trace("Mascot", "y", wave(16, 1, 0, -40))
    for side, x in (("Left", -10), ("Right", 30)):
        p.foot(side, "x", (0, x, "hold")).foot(side, "y", (0, -66, "hold"))
        p.knee(side, (0, 0.35, "io"), (24, 0.5, "io"), (48, 0.35, "hold"))
    p.key("Body", "y", (0, -36, "io"), (24, -52, "io"), (48, -36, "hold"))
    p.key("Body", "rotation", (0, 0.13, "io"), (24, 0.08, "io"), (48, 0.13, "hold"))
    out, lift = ((262, -96), (130, 60), (240, -10)), ((250, -150), (160, 60), (270, -50))
    p.arm("Right", (0, out, -110, "io"), (24, lift, -130, "io"), (48, out, -110, "hold"))
    back = ((-262, -40), (-130, 70), (-240, 20))
    p.arm("Left", (0, back, -46, "hold"))
    p.key("Eyes", "x", (0, 16, "hold")).key("Eyes", "y", (0, 0, "hold"))
    smile(p, (0, 0.55, "hold"))
    return p


def leap(pose):
    """A jump from pose to pose: crouch, kick off with everything stretched, tuck, then reach for the ground.

    The page moves it along its arc and squashes it, and holds the last frame until it lands.
    """
    p = pose("Leap", 50, loop=False)
    back, high, out = ((-206, 96), (-70, 80), (-150, 140)), ((-150, -330), (-230, 30), (-262, -200)), ((-240, -130), (-140, 60), (-260, -30))
    flip = lambda shape: tuple((-x, y) for x, y in shape)
    p.arm("Left", (0, None, 0, "io"), (9, back, -58, "o"), (18, high, 22, "soft"), (34, out, 24, "soft"), (50, out, -10, "hold"))
    p.arm("Right", (0, None, 0, "io"), (9, flip(back), -96, "o"), (18, flip(high), -202, "soft"), (34, flip(out), -186, "soft"), (50, flip(out), -150, "hold"))
    p.key("Body", "y", (0, 0, "io"), (9, 62, "o"), (17, -40, "soft"), (30, 6, "soft"), (44, -20, "hold"))
    p.key("Body", "scaleY", (0, 0, "io"), (9, -0.08, "o"), (17, 0.09, "soft"), (30, -0.03, "soft"), (44, 0.05, "hold"))
    for side, way in (("Left", -1), ("Right", 1)):
        p.foot(side, "x", (0, 0, "io"), (9, way * 22, "hold"), (12, way * 22, "soft"), (28, way * -6, "soft"), (44, way * 34, "hold"))
        p.foot(side, "y", (0, 0, "hold"), (12, 0, "soft"), (17, 26, "o"), (29, -104, "soft"), (44, 14, "hold"))
        p.key(f"{side}Shoe", "rotation", (0, 0, "hold"), (12, 0, "soft"), (18, way * 0.5, "soft"), (30, way * 0.12, "soft"), (44, way * -0.16, "hold"))
        p.knee(side, (0, 0, "io"), (9, 0.95, "o"), (17, 0, "soft"), (29, 1.0, "soft"), (44, 0.15, "hold"))
    p.key("GroundShadow", "opacity", (0, 0, "hold"), (11, 0, "o"), (17, -1, "hold"))
    p.key("Eyes", "y", (0, 0, "io"), (9, 12, "o"), (18, -12, "soft"), (36, 12, "hold"))
    p.face("Happy", "Smile", (14, 34))
    smile(p, (0, 0, "io"), (9, -0.3, "back"), (18, 0.75, "soft"), (50, 0.5, "hold"))
    return p


def tumble(pose):
    """Rolled up in a ball, holding its knees. The page does the spinning."""
    p = pose("Tumble", 40, loop=True)
    hold_left = ((-92, 176), (-190, 40), (-196, 150))
    p.arm("Left", (0, hold_left, -96, "hold"))
    p.arm("Right", (0, tuple((-x, y) for x, y in hold_left), -60, "hold"))
    for side, way in (("Left", -1), ("Right", 1)):
        p.foot(side, "x", (0, way * -4, "hold")).foot(side, "y", (0, -118, "hold")).knee(side, (0, 1.1, "hold"))
        p.key(f"{side}Shoe", "rotation", (0, way * 0.2, "hold"))
    p.key("Body", "scaleY", (0, -0.05, "hold")).key("Body", "y", (0, 14, "hold"))
    p.key("GroundShadow", "opacity", (0, -1, "hold"))
    p.face("Happy", "Smile")
    smile(p, (0, 0.7, "hold"))
    return p


def peek(pose):
    """Peeking over the edge of a cloud: up for a look, then down again. The arms hang out of sight,
    because the page draws the fingers that hold on to the cloud."""
    p = pose("Peek", 168, loop=True)
    p.key("Body", "y", (0, 0, "io"), (58, -40, "soft"), (112, -34, "io"), (168, 0, "hold"))
    p.key("Body", "rotation", (0, 0, "io"), (58, -0.03, "io"), (112, 0.03, "io"), (168, 0, "hold"))
    p.arm("Left", (0, ((-20, 330), (-50, 110), (-40, 230)), 0, "hold"))
    p.arm("Right", (0, ((20, 330), (50, 110), (40, 230)), 0, "hold"))
    return p


PAGES = (draw, sketch, beckon, read_map, mic, flag, camera, trophy, mail, fly, leap, tumble, peek)

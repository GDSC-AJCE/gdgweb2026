"""Expressive poses and reactions: clapping, running, sitting, listening, proud, shy, shock, grumpy, ta-da."""
import math

from poses_base import LEFT_UP, RIGHT_UP


def clap(pose):
    """Claps above its head, bouncing on each beat and letting the bars jump apart."""
    p = pose("Clap", 64, loop=True)
    together = [(0, "o"), (16, "i"), (32, "o"), (48, "i"), (64, "hold")]
    eased = lambda ease: "hold" if ease == "hold" else "io"
    left_open, right_open = ((-232, -270), (-215, 60), (-300, -130)), ((232, -262), (215, 60), (300, -125))
    left_shut, right_shut = ((134, -478), (-290, 10), (-120, -420)), ((-150, -476), (290, 10), (120, -420))
    p.arm("Left", *[(f, left_open if n % 2 else left_shut, -22 if n % 2 else 24, e) for n, (f, e) in enumerate(together)])
    p.arm("Right", *[(f, right_open if n % 2 else right_shut, -160 if n % 2 else -204, e) for n, (f, e) in enumerate(together)])
    p.key("Body", "y", *[(f, -14 if n % 2 else 30, eased(e)) for n, (f, e) in enumerate(together)])
    p.key("Body", "scaleY", *[(f, 0.035 if n % 2 else -0.05, eased(e)) for n, (f, e) in enumerate(together)])
    p.key("Body", "scaleX", *[(f, -0.02 if n % 2 else 0.04, eased(e)) for n, (f, e) in enumerate(together)])
    p.key("Body", "rotation", (0, -0.05, "soft"), (32, 0.05, "soft"), (64, -0.05, "hold"))
    p.spread(*[(f, 0 if n % 2 else 0.8, eased(e)) for n, (f, e) in enumerate(together)])
    p.foot("Left", "y", (0, 0, "hold"), (32, 0, "o"), (48, -34, "i"), (64, 0, "hold"))
    p.foot("Right", "y", (0, 0, "o"), (16, -34, "i"), (32, 0, "hold"), (64, 0, "hold"))
    p.face("Happy", "Smile")
    p.key("MouthSmile", "scaleX", (0, 0.35, "io"), (16, 0.2, "io"), (32, 0.35, "io"), (48, 0.2, "io"), (64, 0.35, "hold"))
    p.key("MouthSmile", "scaleY", (0, 0.65, "io"), (16, 0.3, "io"), (32, 0.65, "io"), (48, 0.3, "io"), (64, 0.65, "hold"))
    return p


def run(pose):
    """A cartoon sprint: big strides, pumping arms, and speed lines rushing past."""
    p = pose("Run", 28, loop=True)
    for side, phase in (("Left", 0.0), ("Right", 0.5)):
        swing = lambda u, at=phase: math.tau * (u + at)
        for part in (f"{side}Shoe", f"{side}Leg1"):
            p.trace(part, "x", lambda u, a=swing: 165 * math.cos(a(u)), 2)
            p.trace(part, "y", lambda u, a=swing: min(0, 120 * math.sin(a(u))) - 34, 2)
        p.trace(f"{side}Shoe", "rotation", lambda u, a=swing: -0.36 * math.cos(a(u)) + 0.12, 2)
    p.key("Body", "rotation", (0, 0.17, "soft"), (14, 0.21, "soft"), (28, 0.17, "hold"))
    p.key("Body", "x", (0, 34, "hold"))
    p.key("Body", "y", (0, 18, "io"), (7, -26, "io"), (14, 18, "io"), (21, -26, "io"), (28, 18, "hold"))
    p.key("Body", "scaleY", (0, -0.05, "io"), (7, 0.04, "io"), (14, -0.05, "io"), (21, 0.04, "io"), (28, -0.05, "hold"))
    p.key("GroundShadow", "scaleX", (0, 0, "io"), (7, -0.2, "io"), (14, 0, "io"), (21, -0.2, "io"), (28, 0, "hold"))
    p.key("Eyes", "x", (0, 18, "hold"))
    back, front = ((-285, 30), (-130, 40), (-230, 110)), ((-70, -80), (-150, 70), (-190, 10))
    p.arm("Left", (0, back, -80, "io"), (14, front, 30, "io"), (28, back, -80, "hold"))
    back, front = ((90, 170), (40, 70), (60, 140)), ((250, -60), (110, 90), (250, 60))
    p.arm("Right", (0, front, -120, "io"), (14, back, 30, "io"), (28, front, -120, "hold"))
    p.key("SpeedLines", "opacity", (0, 0.9, "hold")).trace("SpeedLines", "x", lambda u: 1180 - 1500 * u, 14)
    p.key("MouthSmile", "scaleX", (0, 0.2, "hold")).key("MouthSmile", "scaleY", (0, 0.45, "hold"))
    return p


def sit(pose):
    """Calm seated resting pose with gentle breathing."""
    p = pose("Sit", 240, loop=True)
    p.key("Body", "y", (0, 118, "soft"), (120, 110, "soft"), (240, 118, "hold"))
    p.key("Body", "scaleY", (0, -0.04, "soft"), (120, -0.025, "soft"), (240, -0.04, "hold"))
    p.key("Body", "scaleX", (0, 0.03, "soft"), (120, 0.02, "soft"), (240, 0.03, "hold"))
    p.key("Body", "rotation", (0, -0.015, "soft"), (120, 0.015, "soft"), (240, -0.015, "hold"))
    p.foot("Left", "x", (0, -34, "hold"))
    p.foot("Left", "y", (0, -56, "hold"))
    p.foot("Right", "x", (0, 34, "hold"))
    p.foot("Right", "y", (0, -56, "hold"))
    p.key("LeftShoe", "rotation", (0, -0.32, "hold"))
    p.key("RightShoe", "rotation", (0, 0.32, "hold"))
    p.key("GroundShadow", "scaleX", (0, 0.12, "hold"))
    p.face("Sleepy", "Smile")
    p.key("Eyes", "y", (0, 6, "hold"))
    p.arm(
        "Left",
        (0, ((-142, 108), (-65, 95), (-122, 112)), -12, "soft"),
        (120, ((-146, 102), (-65, 92), (-126, 108)), -8, "soft"),
        (240, ((-142, 108), (-65, 95), (-122, 112)), -12, "hold"),
    )
    p.arm(
        "Right",
        (0, ((112, 152), (65, 65), (102, 118)), 10, "soft"),
        (120, ((116, 146), (65, 62), (106, 114)), 6, "soft"),
        (240, ((112, 152), (65, 65), (102, 118)), 10, "hold"),
    )
    return p


def listen(pose):
    """Cups an ear, leans right in, and nods along."""
    p = pose("Listen", 180, loop=True)
    p.key("Body", "rotation", (0, -0.15, "soft"), (60, -0.19, "io"), (74, -0.12, "io"), (88, -0.19, "io"), (102, -0.12, "io"), (120, -0.17, "soft"), (180, -0.15, "hold"))
    p.key("Body", "x", (0, -44, "soft"), (90, -56, "soft"), (180, -44, "hold"))
    p.key("Body", "y", (0, 10, "soft"), (60, 2, "io"), (74, 20, "io"), (88, 2, "io"), (102, 20, "io"), (120, 8, "soft"), (180, 10, "hold"))
    p.key("Eyes", "x", (0, -18, "hold"))
    p.key("Eyes", "y", (0, -6, "io"), (60, -6, "io"), (74, 6, "io"), (88, -6, "io"), (102, 6, "io"), (120, -6, "hold"))
    p.foot("Right", "y", (0, -10, "hold")).key("RightShoe", "rotation", (0, 0.2, "hold"))
    ear, closer = ((-168, -150), (-200, 60), (-262, -60)), ((-156, -160), (-204, 60), (-256, -66))
    p.arm("Left", (0, ear, 46, "soft"), (60, closer, 56, "soft"), (120, closer, 50, "soft"), (180, ear, 46, "hold"))
    hip = ((64, 96), (170, 30), (150, 120))
    p.arm("Right", (0, hip, 62, "soft"), (90, ((68, 92), (174, 26), (154, 116)), 58, "soft"), (180, hip, 62, "hold"))
    return p


def proud(pose):
    """Confident hands-on-hips stance with happy eyes."""
    p = pose("Proud", 180, loop=True)
    p.key("Body", "y", (0, -12, "soft"), (90, -18, "soft"), (180, -12, "hold"))
    p.key("Body", "scaleY", (0, 0.03, "soft"), (90, 0.045, "soft"), (180, 0.03, "hold"))
    p.key("Body", "scaleX", (0, -0.015, "soft"), (90, -0.02, "soft"), (180, -0.015, "hold"))
    p.key("Body", "rotation", (0, -0.018, "soft"), (90, 0.018, "soft"), (180, -0.018, "hold"))
    p.spread((0, 0.25, "soft"), (90, 0.45, "soft"), (180, 0.25, "hold"))
    p.face("Happy", "Smile")
    p.key("MouthSmile", "scaleX", (0, 0.18, "hold"))
    p.key("MouthSmile", "scaleY", (0, 0.25, "hold"))
    p.arm(
        "Left",
        (0, ((-52, 95), (-175, 45), (-135, 115)), 68, "soft"),
        (90, ((-56, 90), (-178, 42), (-138, 110)), 72, "soft"),
        (180, ((-52, 95), (-175, 45), (-135, 115)), 68, "hold"),
    )
    p.arm(
        "Right",
        (0, ((38, 102), (165, 45), (125, 115)), -68, "soft"),
        (90, ((42, 97), (168, 42), (128, 110)), -72, "soft"),
        (180, ((38, 102), (165, 45), (125, 115)), -68, "hold"),
    )
    return p


def shy(pose):
    """Blushing, one hand behind its back, drawing circles on the floor with a toe."""
    p = pose("Shy", 160, loop=True)
    circle = lambda u: math.tau * 2 * u
    p.key("Body", "rotation", (0, 0.06, "soft"), (80, 0.11, "soft"), (160, 0.06, "hold"))
    p.key("Body", "y", (0, 22, "soft"), (40, 14, "soft"), (80, 24, "soft"), (120, 14, "soft"), (160, 22, "hold"))
    p.key("Body", "scaleY", (0, -0.04, "soft"), (80, -0.02, "soft"), (160, -0.04, "hold"))
    for part in ("LeftShoe", "LeftLeg1"):
        p.trace(part, "x", lambda u: 60 + 30 * math.cos(circle(u))).trace(part, "y", lambda u: -16 + 10 * math.sin(circle(u)))
    p.trace("LeftShoe", "rotation", lambda u: 0.34 + 0.12 * math.sin(circle(u)))
    p.knee("Left", (0, 0.35, "hold"))
    p.key("Eyes", "x", (0, 18, "io"), (50, 18, "io"), (62, -14, "io"), (84, -14, "io"), (96, 18, "hold"))
    p.key("Eyes", "y", (0, 12, "io"), (50, 12, "io"), (62, -8, "io"), (84, -8, "io"), (96, 12, "hold"))
    p.show("Blush").scale("Blush", (0, 0, "soft"), (80, 0.06, "soft"), (160, 0, "hold"))
    p.key("MouthSmile", "scaleX", (0, -0.25, "hold")).key("MouthSmile", "scaleY", (0, -0.35, "hold"))
    cheek = ((22, 78), (-120, 100), (-76, 150))
    p.arm("Left", (0, cheek, 38, "soft"), (80, ((30, 68), (-120, 98), (-72, 144)), 44, "soft"), (160, cheek, 38, "hold"))
    p.arm("Right", (0, ((-20, 60), (110, 60), (90, 120)), 80, "hold"))
    return p


def shock(pose):
    """Quick upward pop with wide eyes and arms flung out in surprise."""
    p = pose("Shock", 96, loop=False)
    p.key("Mascot", "y", (0, 0, "o"), (12, -68, "i"), (26, 0, "hold"))
    p.key("GroundShadow", "scaleX", (0, 0, "o"), (12, -0.25, "i"), (26, 0, "hold"))
    p.key("GroundShadow", "opacity", (0, 0, "o"), (12, -0.28, "i"), (26, 0, "hold"))
    p.key("Body", "y", (0, 0, "o"), (12, -12, "i"), (26, 20, "io"), (40, -6, "io"), (56, 0, "hold"))
    p.key("Body", "scaleY", (0, 0, "o"), (12, 0.12, "i"), (26, -0.08, "io"), (40, 0.03, "io"), (56, 0, "hold"))
    p.key("Body", "scaleX", (0, 0, "o"), (12, -0.08, "i"), (26, 0.06, "io"), (40, -0.02, "io"), (56, 0, "hold"))
    p.spread((0, 0, "o"), (14, 1.5, "back"), (62, 1.1, "io"), (88, 0, "hold"))
    p.face("Open", "Surprised", during=(2, 84))
    p.key("MouthSurprised", "scaleX", (0, 0, "o"), (10, 0.25, "back"), (72, 0.18, "io"), (84, 0, "hold"))
    p.key("MouthSurprised", "scaleY", (0, 0, "o"), (10, 0.35, "back"), (72, 0.25, "io"), (84, 0, "hold"))
    p.arm(
        "Left",
        (0, None, -5, "o"),
        (14, ((-260, -140), (-150, 60), (-260, -40)), -20, "back"),
        (68, ((-248, -125), (-145, 65), (-248, -32)), -18, "io"),
        (92, None, -5, "hold"),
    )
    p.arm(
        "Right",
        (0, None, 4, "o"),
        (14, ((235, -135), (140, 60), (240, -40)), -158, "back"),
        (68, ((222, -120), (135, 65), (228, -32)), -160, "io"),
        (92, None, 4, "hold"),
    )
    return p


def grumpy(pose):
    """Brows down, fists on hips, stamping a foot, with the bars puffing up as it huffs."""
    p = pose("Grumpy", 120, loop=True)
    p.foot("Left", "x", (0, -34, "hold")).foot("Right", "x", (0, 30, "hold"))
    p.foot("Right", "y", (0, 0, "hold"), (64, 0, "o"), (74, -66, "i"), (81, 0, "hold"), (90, 0, "o"), (100, -66, "i"), (107, 0, "hold"), (120, 0, "hold"))
    p.key("RightShoe", "rotation", (0, 0, "hold"), (64, 0, "o"), (74, -0.22, "i"), (81, 0, "hold"), (90, 0, "o"), (100, -0.22, "i"), (107, 0, "hold"))
    p.key("Body", "y", (0, 16, "soft"), (30, 4, "o"), (44, 24, "io"), (64, 16, "io"), (81, 30, "io"), (90, 14, "io"), (107, 30, "io"), (120, 16, "hold"))
    p.key("Body", "scaleY", (0, -0.03, "soft"), (30, 0.05, "o"), (44, -0.07, "io"), (64, -0.03, "io"), (81, -0.07, "io"), (90, -0.02, "io"), (107, -0.07, "io"), (120, -0.03, "hold"))
    p.key("Body", "rotation", (0, -0.03, "io"), (30, 0.02, "io"), (44, -0.03, "io"), (81, 0.05, "io"), (107, -0.05, "io"), (120, -0.03, "hold"))
    p.spread((0, 0, "soft"), (30, 0.9, "o"), (44, -0.15, "io"), (64, 0, "hold"))
    p.show("Brows").key("Brows", "y", (0, 4, "io"), (30, -8, "o"), (44, 12, "io"), (64, 4, "hold"))
    p.key("Eyes", "y", (0, 8, "hold")).key("Eyes", "x", (0, -8, "io"), (30, 6, "io"), (64, -8, "hold"))
    p.key("MouthSmile", "scaleX", (0, -0.1, "hold"))
    p.key("MouthSmile", "scaleY", (0, -1.5, "io"), (30, -1.35, "io"), (44, -1.6, "io"), (64, -1.5, "hold"))
    left, right = ((-92, 84), (-190, 30), (-190, 130)), ((84, 84), (190, 30), (190, 130))
    p.arm("Left", (0, left, 118, "soft"), (30, ((-104, 66), (-200, 20), (-200, 116)), 122, "o"), (44, left, 116, "soft"), (120, left, 118, "hold"))
    p.arm("Right", (0, right, 60, "soft"), (30, ((96, 66), (200, 20), (200, 116)), 56, "o"), (44, right, 62, "soft"), (120, right, 60, "hold"))
    return p


def ta_da(pose):
    """Celebratory presentation hop with arms flung open wide."""
    p = pose("TaDa", 108, loop=False)
    p.key("Mascot", "y", (0, 0, "hold"), (12, 0, "o"), (28, -76, "i"), (46, 0, "hold"))
    p.key("GroundShadow", "scaleX", (0, 0, "hold"), (12, 0, "o"), (28, -0.28, "i"), (46, 0, "hold"))
    p.key("GroundShadow", "opacity", (0, 0, "hold"), (12, 0, "o"), (28, -0.32, "i"), (46, 0, "hold"))
    p.key("Body", "y", (0, 0, "io"), (12, 24, "o"), (28, -14, "io"), (46, 18, "io"), (62, -6, "io"), (82, 0, "hold"))
    p.key("Body", "scaleY", (0, 0, "io"), (12, -0.07, "o"), (28, 0.06, "io"), (46, -0.06, "io"), (62, 0.02, "io"), (82, 0, "hold"))
    p.key("Body", "scaleX", (0, 0, "io"), (12, 0.05, "o"), (28, -0.04, "io"), (46, 0.045, "io"), (62, -0.015, "io"), (82, 0, "hold"))
    p.spread((0, 0, "io"), (12, -0.2, "back"), (30, 1.4, "io"), (74, 0.8, "io"), (98, 0, "hold"))
    p.face("Happy", "Smile", during=(14, 94))
    p.key("MouthSmile", "scaleX", (0, 0, "hold"), (14, 0, "back"), (28, 0.24, "io"), (80, 0.2, "io"), (96, 0, "hold"))
    p.key("MouthSmile", "scaleY", (0, 0, "hold"), (14, 0, "back"), (28, 0.42, "io"), (80, 0.35, "io"), (96, 0, "hold"))
    p.arm(
        "Left",
        (0, None, -5, "io"),
        (12, ((-155, 80), (-75, 90), (-135, 110)), -40, "back"),
        (30, LEFT_UP, -12, "soft"),
        (76, ((-275, -160), (-165, 80), (-280, -30)), -18, "io"),
        (102, None, -5, "hold"),
    )
    p.arm(
        "Right",
        (0, None, 4, "io"),
        (12, ((125, 140), (80, 50), (130, 95)), 14, "back"),
        (30, RIGHT_UP, -155, "soft"),
        (76, ((255, -160), (155, 80), (260, -30)), -158, "io"),
        (102, None, 4, "hold"),
    )
    return p


EXPRESSIONS = (clap, run, sit, listen, proud, shy, shock, grumpy, ta_da)

"""Showpieces: tricks and stunts. Each one reads from its outline alone."""
import math

from poses_base import LEFT_UP, RIGHT_UP

TURN = math.tau
LEFT_OUT, RIGHT_OUT = ((-250, -20), (-100, 40), (-190, 30)), ((245, -20), (100, 40), (190, 30))
LEFT_TUCK, RIGHT_TUCK = ((-70, 120), (-120, 60), (-140, 130)), ((70, 120), (120, 60), (140, 130))
LEFT_HIP, RIGHT_HIP = ((-70, 96), (-176, 30), (-160, 124)), ((64, 96), (170, 30), (150, 120))


def wave(size, times=1, phase=0.0, middle=0.0):
    return lambda u: middle + size * math.sin(TURN * (u * times + phase))


def smile(p, *keys):
    """Keys are (frame, how much bigger than usual, ease)."""
    p.key("MouthSmile", "scaleX", *[(f, v * 0.55, e) for f, v, e in keys])
    return p.key("MouthSmile", "scaleY", *[(f, v, e) for f, v, e in keys])


def land(p, frame, size=1.0):
    """Two puffs of dust where the feet come down."""
    for side, push in (("Left", -120), ("Right", 120)):
        dust = f"Dust{side}"
        p.key(dust, "opacity", (0, 0, "hold"), (frame, 0.95, "o"), (frame + 26, 0, "hold"))
        p.key(dust, "x", (0, 0, "hold"), (frame, 0, "o"), (frame + 26, push * size, "hold"))
        p.key(dust, "y", (0, 0, "hold"), (frame, 0, "o"), (frame + 26, -34 * size, "hold"))
        p.scale(dust, (0, -0.7, "hold"), (frame, -0.7, "o"), (frame + 26, 0.5 * size, "hold"))


def backflip(pose):
    """Winds up, tucks into a full backwards somersault and sticks the landing."""
    p = pose("Backflip", 132, loop=False)
    p.key("Mascot", "y", (0, 0, "hold"), (20, 0, "o"), (42, -330, "i"), (64, 0, "hold"))
    p.key("Flip", "rotation", (0, 0, "io"), (16, 0.07, "i"), (24, -0.3, "lin"), (58, -TURN + 0.12, "o"), (64, -TURN, "hold"), (65, 0, "hold"))
    p.scale("Flip", (0, 0, "hold"), (22, 0, "o"), (42, -0.12, "i"), (62, 0, "hold"))
    p.key("Body", "y", (0, 0, "io"), (16, 74, "o"), (24, -26, "io"), (42, 10, "io"), (62, -14, "o"), (70, 66, "io"), (84, -24, "io"), (98, 6, "io"), (110, 0, "hold"))
    p.key("Body", "scaleY", (0, 0, "io"), (16, -0.19, "o"), (24, 0.14, "io"), (42, -0.04, "io"), (62, 0.1, "o"), (70, -0.2, "io"), (84, 0.08, "io"), (98, -0.02, "io"), (110, 0, "hold"))
    p.key("Body", "scaleX", (0, 0, "io"), (16, 0.14, "o"), (24, -0.09, "io"), (42, 0.03, "io"), (62, -0.06, "o"), (70, 0.16, "io"), (84, -0.05, "io"), (98, 0.01, "io"), (110, 0, "hold"))
    for side, out in (("Left", -1), ("Right", 1)):
        p.foot(side, "y", (0, 0, "hold"), (22, 0, "o"), (34, -120, "io"), (50, -120, "io"), (62, 0, "hold"))
        p.foot(side, "x", (0, 0, "io"), (22, 0, "o"), (34, -out * 34, "io"), (50, -out * 34, "io"), (62, out * 22, "io"), (100, out * 22, "io"), (116, 0, "hold"))
        p.knee(side, (0, 0, "io"), (16, 0.7, "o"), (24, 0, "io"), (34, 0.9, "io"), (50, 0.9, "io"), (62, 0, "o"), (70, 0.75, "io"), (86, 0, "hold"))
    back_left, back_right = ((-230, 110), (-100, 60), (-190, 120)), ((220, 120), (100, 60), (190, 120))
    p.arm("Left", (0, None, 0, "io"), (16, back_left, -80, "o"), (26, LEFT_UP, 0, "io"), (36, LEFT_TUCK, 40, "io"), (52, LEFT_TUCK, 40, "o"),
          (66, LEFT_OUT, -50, "io"), (84, LEFT_UP, -10, "soft"), (98, LEFT_UP, 12, "soft"), (112, LEFT_UP, -6, "io"), (130, None, 0, "hold"))
    p.arm("Right", (0, None, 0, "io"), (16, back_right, 30, "o"), (26, RIGHT_UP, -160, "io"), (36, RIGHT_TUCK, 20, "io"), (52, RIGHT_TUCK, 20, "o"),
          (66, RIGHT_OUT, -90, "io"), (84, RIGHT_UP, -150, "soft"), (98, RIGHT_UP, -176, "soft"), (112, RIGHT_UP, -158, "io"), (130, None, 0, "hold"))
    p.spread((0, 0, "io"), (16, -0.3, "o"), (26, 0.5, "io"), (62, 0, "o"), (70, 2.1, "back"), (92, 0, "hold"))
    p.key("GroundShadow", "scaleX", (0, 0, "io"), (16, 0.12, "o"), (42, -0.6, "i"), (64, 0.1, "io"), (84, 0, "hold"))
    p.key("GroundShadow", "opacity", (0, 0, "hold"), (20, 0, "o"), (42, -0.6, "i"), (64, 0, "hold"))
    p.face("Happy", "Smile", (66, 126))
    smile(p, (0, 0, "io"), (16, -0.5, "o"), (26, 0.3, "io"), (64, 0.2, "o"), (78, 0.75, "io"), (112, 0.6, "io"), (128, 0, "hold"))
    land(p, 64, 1.2)
    return p


def shuffle(pose):
    """Its four bars burst off, whirl around the face and click back into place."""
    p = pose("Shuffle", 136, loop=False)
    p.spread((0, 0, "io"), (18, -0.55, "back"), (34, 5.2, "io"), (60, 4.4, "io"), (84, 5.2, "i"), (98, -0.6, "back"), (116, 0, "hold"))
    p.key("Bars", "rotation", (0, 0, "io"), (18, -0.16, "i"), (36, 0.9, "lin"), (80, TURN * 2 - 0.9, "o"), (98, TURN * 2, "hold"), (99, 0, "hold"))
    p.scale("Plate", (0, 0, "io"), (18, -0.04, "back"), (34, -0.2, "soft"), (84, -0.2, "i"), (98, 0.02, "io"), (112, 0, "hold"))
    p.key("Body", "y", (0, 0, "io"), (18, 34, "o"), (36, -46, "soft"), (58, -30, "soft"), (84, -48, "i"), (98, 30, "io"), (112, -12, "io"), (126, 0, "hold"))
    p.key("Body", "scaleY", (0, 0, "io"), (18, -0.1, "o"), (34, 0.03, "io"), (84, 0.03, "i"), (98, -0.12, "io"), (112, 0.05, "io"), (126, 0, "hold"))
    p.key("Body", "scaleX", (0, 0, "io"), (18, 0.07, "o"), (34, 0, "io"), (84, 0, "i"), (98, 0.1, "io"), (112, -0.03, "io"), (126, 0, "hold"))
    is_whirling = lambda u: 0.2 < u < 0.66
    p.trace("Eyes", "x", lambda u: 24 * math.cos(u * 6.2) * is_whirling(u)).trace("Eyes", "y", lambda u: 20 * math.sin(u * 6.2) * is_whirling(u))
    p.arm("Left", (0, None, 0, "io"), (18, LEFT_TUCK, -20, "back"), (36, LEFT_OUT, -40, "soft"), (60, ((-262, 20), (-100, 50), (-200, 60)), -60, "soft"),
          (84, LEFT_OUT, -40, "i"), (98, LEFT_HIP, 112, "soft"), (124, LEFT_HIP, 108, "io"), (136, None, 0, "hold"))
    p.arm("Right", (0, None, 0, "io"), (18, RIGHT_TUCK, 10, "back"), (36, RIGHT_OUT, -100, "soft"), (60, ((256, 20), (100, 50), (200, 60)), -70, "soft"),
          (84, RIGHT_OUT, -100, "i"), (98, RIGHT_HIP, 62, "soft"), (124, RIGHT_HIP, 66, "io"), (136, None, 0, "hold"))
    p.face("Open", "Surprised", (30, 97))
    smile(p, (0, 0, "io"), (98, 0, "back"), (110, 0.6, "io"), (136, 0, "hold"))
    return p


def juggle(pose):
    """Keeps four balls, one in each Google colour, in the air."""
    p = pose("Juggle", 120, loop=True)
    hand_left, hand_right, height, dwell = 262, 1040, 560, 0.2

    def flight(u):
        half, leg = divmod((u % 1) * 2, 1)
        start, end = (hand_left, hand_right) if half == 0 else (hand_right, hand_left)
        if leg < dwell:
            return start, height + 34 * math.sin(math.pi * leg / dwell)
        air, peak = (leg - dwell) / (1 - dwell), 600 if half == 0 else 420
        return start + (end - start) * air, height - 4 * peak * air * (1 - air)

    for n, name in enumerate(("Blue", "Red", "Yellow", "Green")):
        ball = f"Ball{name}"
        p.show(ball)
        p.trace(ball, "x", lambda u, at=n / 4: flight(u + at)[0] - 640, 2).trace(ball, "y", lambda u, at=n / 4: flight(u + at)[1] - 200, 2)
    beats = [(b + f, dy, e) for b in (0, 30, 60, 90) for f, dy, e in ((0, 0, "io"), (6, 38, "o"), (13, -22, "soft"))] + [(120, 0, "hold")]
    p.arm("Left", *[(f, ((-200, 14 + dy), (-84, 120), (-226, 120 + dy / 2)), -8 + dy / 4, e) for f, dy, e in beats])
    p.arm("Right", *[(f, ((190, 16 + dy), (84, 120), (222, 120 + dy / 2)), -166 - dy / 4, e) for f, dy, e in beats])
    p.key("Body", "y", *[(f, 8 + dy * 0.4, e) for f, dy, e in beats]).key("Body", "scaleY", *[(f, -dy * 0.0011, e) for f, dy, e in beats])
    p.trace("Body", "rotation", wave(0.035)).trace("Body", "x", wave(14))
    p.trace("Eyes", "x", wave(20, 2)).key("Eyes", "y", (0, -17, "hold"))
    for side in ("Left", "Right"):
        p.knee(side, *[(f, 0.12 + max(dy, 0) * 0.009, e) for f, dy, e in beats])
    smile(p, (0, 0.3, "soft"), (60, 0.5, "soft"), (120, 0.3, "hold"))
    return p


def skate(pose):
    """Kicks off, then rides the board with its arms out for balance."""
    p = pose("Skate", 132, loop=True)
    p.show("Board").key("Board", "rotation", (0, 0, "io"), (30, 0.02, "io"), (60, -0.03, "soft"), (96, 0.02, "soft"), (132, 0, "hold"))
    p.foot("Left", "x", (0, -24, "io"), (14, 60, "i"), (32, -210, "o"), (50, -24, "hold"))
    p.foot("Left", "y", (0, -84, "o"), (8, -118, "io"), (15, 0, "hold"), (27, 0, "o"), (36, -134, "io"), (50, -84, "hold"))
    p.key("LeftShoe", "rotation", (0, 0, "io"), (15, 0, "io"), (32, 0.6, "o"), (50, 0, "hold"))
    p.foot("Right", "x", (0, 24, "hold")).foot("Right", "y", (0, -84, "hold"))
    p.knee("Right", (0, 0.3, "io"), (15, 0.6, "io"), (32, 0.1, "io"), (60, 0.45, "soft"), (100, 0.25, "soft"), (132, 0.3, "hold"))
    p.knee("Left", (0, 0.3, "hold"))
    p.key("Body", "rotation", (0, 0.04, "io"), (15, 0.13, "io"), (32, 0.18, "io"), (58, -0.07, "soft"), (96, 0.06, "soft"), (132, 0.04, "hold"))
    p.key("Body", "x", (0, 6, "io"), (30, 44, "io"), (58, -10, "soft"), (96, 14, "soft"), (132, 6, "hold"))
    p.key("Body", "y", (0, -44, "io"), (15, -8, "io"), (32, -52, "io"), (56, -14, "soft"), (96, -46, "soft"), (132, -44, "hold"))
    p.key("Body", "scaleY", (0, 0, "io"), (15, -0.06, "io"), (32, 0.05, "io"), (56, -0.04, "soft"), (96, 0.01, "soft"), (132, 0, "hold"))
    glide, push = ((-262, -70), (-120, 60), (-236, 20)), ((-240, 80), (-90, 90), (-190, 110))
    p.arm("Left", (0, glide, -36, "io"), (15, ((-150, 40), (-70, 90), (-130, 110)), -10, "io"), (32, push, -80, "io"),
          (58, ((-250, -130), (-150, 70), (-280, -20)), -18, "soft"), (96, glide, -40, "soft"), (132, glide, -36, "hold"))
    reach = ((252, -50), (120, 50), (236, 30))
    p.arm("Right", (0, reach, -118, "io"), (15, ((246, 40), (100, 70), (200, 90)), -80, "io"), (32, ((250, -120), (150, 60), (280, -20)), -150, "io"),
          (58, ((250, 40), (110, 60), (210, 80)), -86, "soft"), (96, reach, -124, "soft"), (132, reach, -118, "hold"))
    p.key("SpeedLines", "opacity", (0, 0.85, "hold")).trace("SpeedLines", "x", lambda u: 1180 - 1500 * ((u * 3) % 1 if u < 1 else 1))
    p.key("Eyes", "x", (0, 14, "hold")).key("Eyes", "y", (0, 0, "hold"))
    smile(p, (0, 0.2, "io"), (32, 0.55, "soft"), (90, 0.3, "soft"), (132, 0.2, "hold"))
    return p


def floating(pose):
    """Drifts along under four balloons, feet swinging."""
    p = pose("Float", 240, loop=True)
    p.show("Balloons").trace("Balloons", "rotation", wave(0.05, 1, 0.12)).scale("Balloons", (0, -0.06, "soft"), (120, -0.03, "soft"), (240, -0.06, "hold"))
    p.trace("Mascot", "y", wave(34, 1, 0.75, -92)).trace("Mascot", "x", wave(22))
    p.trace("Flip", "rotation", wave(0.06, 1, 0.05, -0.05)).scale("Flip", (0, -0.08, "hold"))
    for side, phase in (("Left", 0.0), ("Right", 0.22)):
        for part in (f"{side}Shoe", f"{side}Leg1"):
            p.trace(part, "x", wave(38, 2, phase)).trace(part, "y", wave(14, 2, phase + 0.2, 12))
        p.trace(f"{side}Shoe", "rotation", wave(0.26, 2, phase + 0.1, 0.1))
    hold = ((208, -178), (130, 0), (230, -90))
    p.arm("Right", (0, hold, -172, "soft"), (120, hold, -166, "soft"), (240, hold, -172, "hold"))
    wave_out, wave_in, loose = ((-246, -90), (-130, 100), (-272, 30)), ((-216, -96), (-124, 100), (-250, 30)), ((-190, 90), (-80, 70), (-160, 90))
    p.arm("Left", (0, loose, -40, "soft"), (50, loose, -32, "io"), (74, wave_out, -26, "soft"), (88, wave_in, 22, "soft"), (102, wave_out, -26, "soft"),
          (116, wave_in, 22, "soft"), (130, wave_out, -26, "io"), (164, loose, -44, "soft"), (240, loose, -40, "hold"))
    p.trace("GroundShadow", "scaleX", wave(0.06, 1, 0.25, -0.42)).key("GroundShadow", "opacity", (0, -0.35, "hold"))
    p.face("Happy", "Smile", (70, 136))
    smile(p, (0, 0.2, "io"), (76, 0.65, "soft"), (130, 0.6, "io"), (160, 0.2, "hold"))
    return p


def graduate(pose):
    """Puts on the cap, throws it spinning into the air and catches it on its head."""
    p = pose("Graduate", 176, loop=False)
    p.show("Cap", 4, 168)
    p.scale("Cap", (0, -0.98, "hold"), (4, -0.98, "back"), (20, 0, "hold"), (156, 0, "i"), (168, -0.98, "hold"))
    p.key("Cap", "y", (0, 0, "hold"), (42, 0, "o"), (74, -400, "i"), (106, 0, "o"), (112, 22, "io"), (122, 0, "hold"))
    p.key("Cap", "rotation", (0, 0, "hold"), (42, 0, "lin"), (106, TURN * 2, "hold"), (107, 0, "io"), (113, 0.1, "io"), (124, 0, "hold"))
    p.key("Body", "y", (0, 0, "io"), (14, 18, "io"), (24, 0, "io"), (36, 58, "o"), (46, -26, "io"), (60, 0, "hold"), (104, 0, "o"), (111, 54, "io"), (126, -16, "io"), (140, 0, "hold"))
    p.key("Body", "scaleY", (0, 0, "io"), (14, -0.05, "io"), (24, 0, "io"), (36, -0.15, "o"), (46, 0.1, "io"), (60, 0, "hold"), (104, 0, "o"), (111, -0.15, "io"), (126, 0.05, "io"), (140, 0, "hold"))
    p.key("Body", "scaleX", (0, 0, "io"), (24, 0, "io"), (36, 0.1, "o"), (46, -0.06, "io"), (60, 0, "hold"), (104, 0, "o"), (111, 0.1, "io"), (126, -0.03, "io"), (140, 0, "hold"))
    p.key("Mascot", "y", (0, 0, "hold"), (38, 0, "o"), (52, -90, "i"), (66, 0, "hold"))
    p.spread((0, 0, "hold"), (36, -0.3, "o"), (48, 1.5, "io"), (66, 0.2, "io"), (104, 0.2, "o"), (112, 1.5, "back"), (134, 0, "hold"))
    grab_left, grab_right = ((-120, -330), (-230, 20), (-270, -220)), ((120, -330), (230, 20), (270, -220))
    p.arm("Left", (0, None, 0, "io"), (12, grab_left, 30, "soft"), (24, grab_left, 30, "io"), (36, ((-150, -250), (-220, 40), (-280, -150)), 30, "o"),
          (48, ((-90, -420), (-240, 0), (-250, -300)), 6, "io"), (78, ((-250, -60), (-120, 70), (-240, 30)), -30, "soft"), (102, ((-250, -60), (-120, 70), (-240, 30)), -44, "o"),
          (118, LEFT_UP, -12, "soft"), (132, LEFT_UP, 14, "soft"), (146, LEFT_UP, -8, "io"), (172, None, 0, "hold"))
    p.arm("Right", (0, None, 0, "io"), (12, grab_right, -210, "soft"), (24, grab_right, -210, "io"), (36, ((150, -250), (220, 40), (280, -150)), -210, "o"),
          (48, ((90, -420), (240, 0), (250, -300)), -186, "io"), (78, ((246, -60), (120, 70), (236, 30)), -120, "soft"), (102, ((246, -60), (120, 70), (236, 30)), -106, "o"),
          (118, RIGHT_UP, -152, "soft"), (132, RIGHT_UP, -178, "soft"), (146, RIGHT_UP, -158, "io"), (172, None, 0, "hold"))
    p.key("Eyes", "y", (0, 0, "io"), (12, -14, "io"), (48, -18, "io"), (80, -18, "io"), (104, -10, "io"), (120, 0, "hold"))
    p.key("GroundShadow", "scaleX", (0, 0, "hold"), (38, 0, "o"), (52, -0.3, "i"), (66, 0, "hold"))
    p.face("Happy", "Smile", (110, 164))
    smile(p, (0, 0, "io"), (34, 0, "back"), (48, 0.6, "io"), (80, 0.2, "io"), (106, 0.1, "back"), (118, 0.8, "soft"), (150, 0.6, "io"), (172, 0, "hold"))
    land(p, 66, 0.8)
    return p


TRICKS = (backflip, shuffle, juggle, skate, floating, graduate)

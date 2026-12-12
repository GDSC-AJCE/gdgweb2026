"""The mascot's first moods: standing, greeting, celebrating, confused, asleep, dancing and dropping in.

Arm shapes are (wrist, first control, second control), measured from the shoulder.
"""
LEFT_UP = ((-270, -230), (-195, 100), (-305, -80))
RIGHT_UP = ((245, -230), (175, 90), (280, -80))
WAVE_OUT = ((-253, -108), (-135, 110), (-285, 20))
WAVE_IN = ((-219, -98), (-125, 108), (-255, 30))
WAVE_MID = ((-237, -90), (-129, 108), (-269, 30))


def idle(pose):
    p = pose("Idle", 240, loop=True)
    p.key("Body", "y", (0, 0, "soft"), (120, -9, "soft"), (240, 0, "hold"))
    p.key("Body", "scaleY", (0, 0, "soft"), (120, 0.014, "soft"), (240, 0, "hold"))
    p.key("Body", "rotation", (0, -0.012, "soft"), (120, 0.014, "soft"), (240, -0.012, "hold"))
    p.arm("Left", (0, None, -5, "soft"), (120, ((-165, 0), (-69, 68), (-129, 50)), 7, "soft"), (240, None, -5, "hold"))
    p.arm("Right", (0, None, 4, "soft"), (120, ((94, 138), (66, 46), (94, 86)), -5, "soft"), (240, None, 4, "hold"))
    p.spread((0, 0, "soft"), (120, 0.22, "soft"), (240, 0, "hold"))
    return p


def enter(pose):
    p = pose("Enter", 66, loop=False)
    p.key("Mascot", "y", (0, -1250, "i"), (24, 0, "hold"))
    p.key("Body", "y", (0, -10, "lin"), (23, -10, "o"), (30, 46, "io"), (43, -22, "io"), (56, 0, "hold"))
    p.key("Body", "scaleY", (0, 0.1, "lin"), (23, 0.1, "o"), (30, -0.14, "io"), (43, 0.06, "io"), (56, 0, "hold"))
    p.key("Body", "scaleX", (0, -0.07, "lin"), (23, -0.07, "o"), (30, 0.12, "io"), (43, -0.04, "io"), (56, 0, "hold"))
    p.key("GroundShadow", "scaleX", (0, -0.7, "i"), (24, 0.06, "io"), (50, 0, "hold"))
    p.key("GroundShadow", "opacity", (0, -0.8, "i"), (24, 0, "hold"))
    p.arm("Left", (0, LEFT_UP, 10, "lin"), (24, LEFT_UP, 4, "io"), (40, ((-195, 80), (-85, 100), (-165, 120)), -30, "back"), (62, None, -5, "hold"))
    p.arm("Right", (0, RIGHT_UP, -175, "lin"), (24, RIGHT_UP, -165, "io"), (40, ((140, 130), (90, 40), (150, 70)), 18, "back"), (62, None, 4, "hold"))
    p.spread((0, 0, "lin"), (24, 0, "o"), (32, 1.6, "back"), (54, 0, "hold"))
    p.face("Open", "Surprised", (1, 38))
    return p


def wave(pose):
    p = pose("Wave", 132, loop=False)
    p.key("Body", "rotation", (0, 0, "io"), (16, -0.05, "back"), (40, 0.045, "soft"), (100, 0.045, "io"), (126, 0, "hold"))
    p.key("Body", "y", (0, 0, "io"), (12, 16, "back"), (32, -14, "soft"), (100, -10, "io"), (126, 0, "hold"))
    p.key("Body", "scaleY", (0, 0, "io"), (12, -0.04, "back"), (32, 0.02, "soft"), (100, 0.01, "io"), (126, 0, "hold"))
    p.key("MouthSmile", "scaleX", (0, 0, "io"), (14, 0, "back"), (34, 0.16, "io"), (104, 0.16, "io"), (124, 0, "hold"))
    p.key("MouthSmile", "scaleY", (0, 0, "io"), (14, 0, "back"), (34, 0.25, "io"), (104, 0.25, "io"), (124, 0, "hold"))
    p.arm(
        "Left",
        (0, None, 0, "io"),
        (12, ((-145, 40), (-65, 80), (-115, 90)), -16, "back"),
        (32, WAVE_OUT, -26, "soft"),
        (47, WAVE_IN, 24, "soft"),
        (62, WAVE_OUT, -26, "soft"),
        (77, WAVE_IN, 24, "soft"),
        (92, WAVE_OUT, -20, "soft"),
        (104, WAVE_MID, 8, "io"),
        (126, None, 0, "hold"),
    )
    p.arm(
        "Right",
        (0, None, 0, "io"),
        (34, ((128, 130), (80, 40), (128, 80)), -14, "soft"),
        (100, ((128, 130), (80, 40), (128, 80)), -10, "io"),
        (126, None, 0, "hold"),
    )
    return p


def cheer(pose):
    p = pose("Cheer", 108, loop=False)
    p.key("Mascot", "y", (0, 0, "hold"), (15, 0, "o"), (36, -150, "i"), (54, 0, "hold"))
    p.key("Body", "y", (0, 0, "io"), (13, 44, "o"), (22, -20, "io"), (50, -10, "o"), (59, 42, "io"), (74, -14, "io"), (92, 0, "hold"))
    p.key(
        "Body",
        "scaleY",
        (0, 0, "io"),
        (13, -0.13, "o"),
        (22, 0.09, "io"),
        (38, 0.02, "io"),
        (52, 0.06, "o"),
        (59, -0.12, "io"),
        (74, 0.04, "io"),
        (92, 0, "hold"),
    )
    p.key(
        "Body",
        "scaleX",
        (0, 0, "io"),
        (13, 0.1, "o"),
        (22, -0.06, "io"),
        (38, 0, "io"),
        (52, -0.04, "o"),
        (59, 0.1, "io"),
        (74, -0.03, "io"),
        (92, 0, "hold"),
    )
    p.foot("Left", "y", (15, 0, "o"), (30, -34, "io"), (54, 0, "hold"))
    p.foot("Right", "y", (15, 0, "o"), (30, -52, "io"), (54, 0, "hold"))
    p.key("LeftShoe", "rotation", (15, 0, "o"), (30, -0.2, "io"), (54, 0, "hold"))
    p.key("RightShoe", "rotation", (15, 0, "o"), (30, 0.2, "io"), (54, 0, "hold"))
    p.key("GroundShadow", "scaleX", (0, 0, "hold"), (15, 0, "o"), (36, -0.42, "i"), (54, 0, "hold"))
    p.key("GroundShadow", "opacity", (0, 0, "hold"), (15, 0, "o"), (36, -0.5, "i"), (54, 0, "hold"))
    p.arm(
        "Left",
        (0, None, 0, "io"),
        (13, ((-175, 130), (-75, 90), (-145, 130)), -70, "back"),
        (30, LEFT_UP, -14, "soft"),
        (42, ((-253, -238), (-189, 100), (-291, -80)), 14, "soft"),
        (54, LEFT_UP, -14, "soft"),
        (70, ((-255, -220), (-189, 100), (-295, -70)), 12, "io"),
        (100, None, 0, "hold"),
    )
    p.arm(
        "Right",
        (0, None, 0, "io"),
        (13, ((140, 160), (90, 50), (150, 100)), 20, "back"),
        (30, RIGHT_UP, -150, "soft"),
        (42, ((228, -238), (170, 90), (266, -80)), -178, "soft"),
        (54, RIGHT_UP, -150, "soft"),
        (70, ((230, -220), (170, 90), (270, -70)), -174, "io"),
        (100, None, 0, "hold"),
    )
    p.spread((0, 0, "io"), (13, -0.3, "back"), (30, 1.9, "io"), (54, 0.4, "o"), (60, 1.1, "back"), (84, 0, "hold"))
    p.face("Happy", "Smile", (16, 92))
    p.key("MouthSmile", "scaleX", (0, 0, "hold"), (13, 0, "back"), (28, 0.3, "io"), (80, 0.25, "io"), (96, 0, "hold"))
    p.key("MouthSmile", "scaleY", (0, 0, "hold"), (13, 0, "back"), (28, 0.5, "io"), (80, 0.4, "io"), (96, 0, "hold"))
    return p


def oops(pose):
    p = pose("Oops", 220, loop=True)
    p.key("Body", "rotation", (0, -0.05, "soft"), (50, 0.05, "soft"), (110, 0.05, "soft"), (160, -0.05, "soft"), (220, -0.05, "hold"))
    p.key("Body", "y", (0, 6, "soft"), (50, -8, "soft"), (110, 6, "soft"), (160, -8, "soft"), (220, 6, "hold"))
    p.key("Eyes", "x", (0, -17, "io"), (44, -17, "io"), (60, 17, "io"), (150, 17, "io"), (168, -17, "hold"))
    p.key("Eyes", "y", (0, -6, "io"), (50, 4, "io"), (110, -6, "io"), (160, 4, "io"), (220, -6, "hold"))
    p.face("Open", "Surprised")
    p.arm(
        "Left",
        (0, ((-215, 90), (-95, 120), (-175, 150)), -58, "soft"),
        (50, ((-245, 40), (-105, 130), (-215, 130)), -40, "soft"),
        (110, ((-215, 90), (-95, 120), (-175, 150)), -58, "soft"),
        (160, ((-245, 40), (-105, 130), (-215, 130)), -40, "soft"),
        (220, ((-215, 90), (-95, 120), (-175, 150)), -58, "hold"),
    )
    p.arm(
        "Right",
        (0, ((205, 80), (80, 120), (160, 150)), -118, "soft"),
        (50, ((230, 36), (90, 130), (200, 130)), -136, "soft"),
        (110, ((205, 80), (80, 120), (160, 150)), -118, "soft"),
        (160, ((230, 36), (90, 130), (200, 130)), -136, "soft"),
        (220, ((205, 80), (80, 120), (160, 150)), -118, "hold"),
    )
    return p


def sleep(pose):
    p = pose("Sleep", 300, loop=True)
    p.key("Body", "y", (0, 34, "soft"), (150, 20, "soft"), (300, 34, "hold"))
    p.key("Body", "scaleY", (0, -0.05, "soft"), (150, -0.012, "soft"), (300, -0.05, "hold"))
    p.key("Body", "scaleX", (0, 0.03, "soft"), (150, 0.004, "soft"), (300, 0.03, "hold"))
    p.key("Body", "rotation", (0, 0.07, "soft"), (150, 0.055, "soft"), (300, 0.07, "hold"))
    p.face("Sleepy", "Surprised")
    p.key("MouthSurprised", "scaleX", (0, -0.5, "soft"), (150, -0.2, "soft"), (300, -0.5, "hold"))
    p.key("MouthSurprised", "scaleY", (0, -0.6, "soft"), (150, -0.3, "soft"), (300, -0.6, "hold"))
    p.key("Eyes", "y", (0, 8, "hold"))
    p.arm(
        "Left",
        (0, ((-169, 146), (-69, 80), (-151, 90)), -168, "soft"),
        (150, ((-177, 138), (-73, 80), (-159, 82)), -176, "soft"),
        (300, ((-169, 146), (-69, 80), (-151, 90)), -168, "hold"),
    )
    p.arm(
        "Right",
        (0, ((102, 162), (66, 50), (102, 100)), 2, "soft"),
        (150, ((110, 154), (66, 50), (110, 92)), -4, "soft"),
        (300, ((102, 162), (66, 50), (102, 100)), 2, "hold"),
    )
    for part, start in (("SleepZSmall", 0), ("SleepZMedium", 70), ("SleepZLarge", 140)):
        p.key(part, "opacity", (0, 0, "hold"), (start, 0, "io"), (start + 30, 1, "lin"), (start + 110, 1, "io"), (start + 150, 0, "hold"))
        p.key(part, "y", (0, 36, "hold"), (start, 36, "lin"), (start + 150, -44, "hold"))
    return p


def dance(pose):
    p = pose("Dance", 72, loop=True)
    p.key("Body", "rotation", (0, -0.1, "io"), (36, 0.1, "io"), (72, -0.1, "hold"))
    p.key("Body", "x", (0, -24, "io"), (36, 24, "io"), (72, -24, "hold"))
    p.key("Body", "y", (0, -8, "io"), (18, 20, "io"), (36, -8, "io"), (54, 20, "io"), (72, -8, "hold"))
    p.key("Body", "scaleY", (0, 0.03, "io"), (18, -0.05, "io"), (36, 0.03, "io"), (54, -0.05, "io"), (72, 0.03, "hold"))
    p.foot("Right", "y", (0, -30, "io"), (18, 0, "hold"), (36, 0, "io"), (72, -30, "hold"))
    p.key("RightShoe", "rotation", (0, 0.16, "io"), (18, 0, "hold"), (36, 0, "io"), (72, 0.16, "hold"))
    p.foot("Left", "y", (0, 0, "io"), (36, -30, "io"), (54, 0, "hold"))
    p.key("LeftShoe", "rotation", (0, 0, "io"), (36, -0.16, "io"), (54, 0, "hold"))
    p.face("Happy", "Smile")
    p.arm("Left", (0, LEFT_UP, -10, "io"), (36, ((-215, 80), (-95, 110), (-175, 140)), -40, "io"), (72, LEFT_UP, -10, "hold"))
    p.arm("Right", (0, ((160, 140), (90, 50), (160, 90)), 10, "io"), (36, RIGHT_UP, -165, "io"), (72, ((160, 140), (90, 50), (160, 90)), 10, "hold"))
    p.spread((0, 0.2, "io"), (18, 1, "io"), (36, 0.2, "io"), (54, 1, "io"), (72, 0.2, "hold"))
    return p


def preload(pose):
    """Playful double-hop with staggered GDG bar ripple for the site preloader."""
    from motion import SPREAD

    p = pose("Preload", 96, loop=True)
    p.key("Mascot", "y", (0, 0, "o"), (18, -56, "i"), (36, 0, "hold"), (48, 0, "o"), (66, -56, "i"), (84, 0, "hold"), (96, 0, "hold"))
    p.key("GroundShadow", "scaleX", (0, 0, "o"), (18, -0.22, "i"), (36, 0, "hold"), (48, 0, "o"), (66, -0.22, "i"), (84, 0, "hold"), (96, 0, "hold"))
    p.key("GroundShadow", "opacity", (0, 0, "o"), (18, -0.25, "i"), (36, 0, "hold"), (48, 0, "o"), (66, -0.25, "i"), (84, 0, "hold"), (96, 0, "hold"))
    p.key("Body", "y", (0, 18, "io"), (18, -12, "io"), (36, 18, "io"), (48, 18, "io"), (66, -12, "io"), (84, 18, "io"), (96, 18, "hold"))
    p.key("Body", "scaleY", (0, -0.06, "io"), (18, 0.05, "io"), (36, -0.06, "io"), (48, -0.06, "io"), (66, 0.05, "io"), (84, -0.06, "io"), (96, -0.06, "hold"))
    p.key("Body", "scaleX", (0, 0.045, "io"), (18, -0.035, "io"), (36, 0.045, "io"), (48, 0.045, "io"), (66, -0.035, "io"), (84, 0.045, "io"), (96, 0.045, "hold"))
    p.key("Body", "rotation", (0, -0.045, "io"), (24, 0.045, "io"), (48, 0.045, "io"), (72, -0.045, "io"), (96, -0.045, "hold"))
    p.foot("Left", "y", (0, 0, "o"), (18, -22, "i"), (36, 0, "hold"), (96, 0, "hold"))
    p.foot("Right", "y", (0, 0, "hold"), (48, 0, "o"), (66, -22, "i"), (84, 0, "hold"), (96, 0, "hold"))
    for bar, peak in (("RedBar", 16), ("YellowBar", 32), ("BlueBar", 56), ("GreenBar", 72)):
        dx, dy = SPREAD[bar]
        p.key(bar, "x", (0, 0, "hold"), (peak - 12, 0, "back"), (peak, dx * 1.15, "io"), (peak + 14, 0, "hold"), (96, 0, "hold"))
        p.key(bar, "y", (0, 0, "hold"), (peak - 12, 0, "back"), (peak, dy * 1.15, "io"), (peak + 14, 0, "hold"), (96, 0, "hold"))
    p.key("MouthSmile", "scaleX", (0, 0.14, "hold"))
    p.key("MouthSmile", "scaleY", (0, 0.24, "hold"))
    left_low = ((-195, 60), (-85, 95), (-165, 110))
    left_high = ((-245, -150), (-155, 95), (-270, -35))
    left_mid = ((-235, -110), (-145, 95), (-255, -15))
    p.arm("Left", (0, left_low, -28, "io"), (24, left_high, -12, "io"), (48, left_low, -28, "io"), (72, left_mid, -18, "io"), (96, left_low, -28, "hold"))
    right_low = ((155, 120), (85, 45), (150, 80))
    right_mid = ((195, 40), (95, 70), (185, 85))
    right_high = ((225, -140), (150, 85), (250, -30))
    p.arm("Right", (0, right_low, 10, "io"), (24, right_mid, -24, "io"), (48, right_high, -140, "io"), (72, right_mid, -24, "io"), (96, right_low, 10, "hold"))
    return p


BASE = (idle, enter, wave, cheer, oops, sleep, dance, preload)

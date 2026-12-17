"""Things the mascot can wear, hold or meet. Drawn here so mascot-art.svg stays purely the character.

Coordinates are those of mascot-art.svg. A prop stays hidden until a pose shows it.
Slots, back to front: back, floor (under the shoes), grip (in the right glove), hand (in the left glove), eyes, face,
body (moves with the body), front (moves with the figure), world (stays where it is).
"""
import math
from dataclasses import dataclass

INK = "#17171a"
BLUE, RED, YELLOW, GREEN = "#1485ff", "#ff331f", "#ffcc00", "#19cc66"
BLUSH = "#ff8a7a"
OUTLINE = f'stroke="{INK}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"'
LEFT_EYE, RIGHT_EYE = (588, 515), (723, 530)
HEART = "M0,42C-64,0 -54,-48 -26,-48C-10,-48 0,-36 0,-24C0,-36 10,-48 26,-48C54,-48 64,0 0,42Z"
STAR = "M0,-44L13,-14L44,-12L20,9L28,40L0,23L-28,40L-20,9L-44,-12L-13,-14Z"


@dataclass(frozen=True)
class Prop:
    slot: str
    pivot: tuple
    art: str


def _path(d, fill="none", extra=OUTLINE):
    return f'<path d="{d}" fill="{fill}" {extra}/>'


def _line(d, color=INK, width=13):
    return _path(d, "none", f'stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"')


def _ellipse(x, y, rx, ry, fill, extra=OUTLINE):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}" {extra}/>'


def _moved(inner, x, y, turn=0, size=1):
    return f'<g transform="translate({x},{y}) rotate({turn}) scale({size})">{inner}</g>'


def _spiral(x, y, turns=2.1, reach=44, steps=26):
    points = []
    for n in range(steps + 1):
        angle, radius = n / steps * turns * math.tau, 4 + n / steps * reach
        points.append(f"{x + math.cos(angle) * radius:.1f},{y + math.sin(angle) * radius:.1f}")
    return _line("M" + "L".join(points), INK, 11)


def _shine(d):
    return _line(d, "#ffffff", 11)


def _ball(x, y, color):
    return _ellipse(x, y, 46, 46, color) + _line(f"M{x - 24},{y - 10}C{x - 20},{y - 22} {x - 12},{y - 27} {x - 4},{y - 28}", "#ffffff", 9)


def _note(x, y, color):
    return _line(f"M{x + 22},{y + 24}L{x + 22},{y - 52}C{x + 34},{y - 30} {x + 58},{y - 34} {x + 56},{y - 4}", INK, 14) + _ellipse(x, y + 28, 27, 21, color)


def _balloon(x, y, color, knot):
    string = _line(f"M{x},{y + 92}C{x},{y + 190} {knot[0]},{knot[1] - 130} {knot[0]},{knot[1]}", INK, 7)
    skin = _path(f"M{x},{y + 94}C{x - 44},{y + 80} {x - 78},{y + 26} {x - 78},{y - 18}C{x - 78},{y - 64} {x - 42},{y - 94} {x},{y - 94}"
                 f"C{x + 42},{y - 94} {x + 78},{y - 64} {x + 78},{y - 18}C{x + 78},{y + 26} {x + 44},{y + 80} {x},{y + 94}Z", color)
    return string + skin + _shine(f"M{x - 46},{y - 24}C{x - 44},{y - 46} {x - 32},{y - 58} {x - 18},{y - 64}")


def _laptop():
    lid = "M452,762C452,744 464,734 480,734L800,734C816,734 828,744 828,762L838,968L442,968Z"
    base = "M410,968L870,968C876,968 880,972 878,980C874,1000 860,1008 840,1008L440,1008C420,1008 406,1000 402,980C400,972 404,968 410,968Z"
    marks = "".join(_line(d, color, 24) for d, color in (
        ("M612,846L580,824", RED), ("M612,846L580,872", BLUE), ("M668,846L700,872", YELLOW), ("M668,846L700,824", GREEN)))
    return _path(lid, "#eef1f6") + _path(base, "#cfd6e2") + marks


def _rocket():
    """A pencil big enough to ride: eraser and exhaust at the back, sharpened tip in front."""
    body = _path("M300,1040L1080,1040L1080,1150L300,1150Z", YELLOW)
    stripe = _line("M330,1095L1056,1095", "#e5a800", 12)
    wood = _path("M1080,1040L1250,1095L1080,1150Z", "#ffd9a8")
    lead = _path("M1192,1076L1250,1095L1192,1114Z", INK)
    band = _path("M250,1040L330,1040L330,1150L250,1150Z", "#cfd6e2") + _line("M278,1046L278,1144M304,1046L304,1144", INK, 9)
    eraser = _path("M250,1040L200,1040C170,1040 160,1058 160,1095C160,1132 170,1150 200,1150L250,1150Z", RED)
    return body + stripe + wood + lead + eraser + band + _shine("M360,1062L1040,1062")


def _flame():
    outer = _path("M165,1050C90,1040 60,1068 -40,1060C20,1086 0,1104 -60,1110C10,1122 40,1150 20,1166C90,1150 120,1152 165,1140Z", RED)
    inner = _path("M162,1072C110,1068 90,1086 30,1092C90,1102 80,1122 60,1134C110,1124 130,1122 162,1120Z", YELLOW, "")
    return outer + inner


def _board():
    deck = "M350,1034C372,1056 396,1060 420,1060L880,1060C904,1060 928,1056 950,1034"
    wheels = "".join(_ellipse(x, 1091, 25, 25, YELLOW) + _ellipse(x, 1091, 6, 6, INK, "") for x in (470, 830))
    return wheels + _line(deck, INK, 44) + _line(deck, RED, 20)


def _bulb():
    rays = "".join(_line(f"M{math.cos(a) * 112:.0f},{math.sin(a) * 112 - 18:.0f}L{math.cos(a) * 146:.0f},{math.sin(a) * 146 - 18:.0f}", YELLOW, 15)
                   for a in (math.radians(d) for d in (-180, -135, -90, -45, 0)))
    glass = "M-26,62C-26,36 -70,18 -70,-28C-70,-68 -38,-96 0,-96C38,-96 70,-68 70,-28C70,18 26,36 26,62Z"
    screw = "M-26,62L26,62L24,88C22,102 -22,102 -24,88Z"
    return rays + _path(glass, YELLOW) + _path(screw, "#cfd6e2") + _shine("M-38,-34C-36,-50 -26,-60 -14,-64") + _line("M-14,28L0,4L14,28", INK, 9)


def _cap():
    skull = "M548,232L548,282C590,318 706,318 748,282L748,232Z"
    board = "M648,132L842,208L648,284L454,208Z"
    tassel = _line("M648,208C706,214 766,226 790,252L790,308", YELLOW, 11) + _ellipse(790, 322, 13, 20, YELLOW)
    return _path(skull, BLUE) + _path(board, INK) + _line("M520,208L648,160", "#4a4a52", 8) + tassel


def _shades():
    left = "M506,478C540,470 610,474 644,486C646,540 628,580 588,580C540,578 508,536 506,478Z"
    right = "M672,490C708,484 776,492 806,504C800,560 770,596 730,592C690,588 668,544 672,490Z"
    return _line("M640,502C652,494 664,496 676,504", INK, 18) + _path(left, INK) + _path(right, INK) + _shine("M536,502L568,548") + _shine("M704,514L738,560")


def _headphones():
    band = "M316,486C318,104 966,88 972,520"
    cup = "M-34,-74C-54,-70 -60,-44 -60,0C-60,44 -54,70 -34,74C0,82 26,70 28,44L28,-44C26,-70 0,-82 -34,-74Z"
    return (_line(band, INK, 46) + _line(band, BLUE, 20) + _moved(_path(cup, RED) + _shine("M-36,-30L-36,10"), 318, 520, 4)
            + _moved(_path(cup, YELLOW) + _shine("M-36,30L-36,-10"), 970, 556, 184))


def _magnifier():
    return (_line("M290,700L212,540", INK, 48) + _line("M290,700L222,560", YELLOW, 22)
            + _ellipse(170, 440, 104, 104, "#d9ecff", f'fill-opacity="0.82" stroke="{INK}" stroke-width="44"')
            + _ellipse(170, 440, 104, 104, "none", f'stroke="{BLUE}" stroke-width="19"') 
            + _ellipse(172, 444, 45, 68, INK, "") + _ellipse(160, 412, 19, 25, "#ffffff", ""))


def _brows():
    return _line("M530,448L636,490", INK, 24) + _line("M680,500L786,472", INK, 24)


def _speed(x):
    return _line(f"M{x - 40},420L{x + 110},420", BLUE, 17) + _line(f"M{x - 80},620L{x + 50},620", RED, 17) + _line(f"M{x - 30},820L{x + 130},820", GREEN, 17)


# Held in the right glove, which hangs down at rest: what points left here points down once the glove points right.
PALM = (934, 880)


def _pencil():
    x, y = PALM
    wood, shaft, end = x - 330, x - 235, x + 190
    body = _path(f"M{shaft},{y - 40}L{end},{y - 40}L{end},{y + 40}L{shaft},{y + 40}Z", YELLOW)
    stripe = _line(f"M{shaft + 14},{y - 14}L{end - 10},{y - 14}", "#ffe680", 13)
    point = _path(f"M{shaft},{y - 40}L{wood - 70},{y}L{shaft},{y + 40}Z", "#ffe2b8") + _path(f"M{wood - 18},{y - 16}L{wood - 70},{y}L{wood - 18},{y + 16}Z", RED)
    band = _path(f"M{end},{y - 42}L{end + 44},{y - 42}L{end + 44},{y + 42}L{end},{y + 42}Z", GREEN)
    rubber = _path(f"M{end + 44},{y - 40}L{end + 74},{y - 40}C{end + 106},{y - 36} {end + 106},{y + 36} {end + 74},{y + 40}L{end + 44},{y + 40}Z", BLUSH)
    return body + stripe + point + band + rubber


def _flag():
    x, y = PALM
    top = x + 400
    cloth = f"M{top},{y}L{top - 210},{y}C{top - 196},{y + 76} {top - 236},{y + 128} {top - 212},{y + 232}C{top - 140},{y + 252} {top - 80},{y + 214} {top - 2},{y + 238}C{top + 18},{y + 150} {top - 18},{y + 92} {top},{y}Z"
    marks = "".join(_line(d, "#ffffff", 22) for d in (f"M{top - 76},{y + 70}L{top - 46},{y + 112}", f"M{top - 134},{y + 70}L{top - 164},{y + 112}",
                                                      f"M{top - 76},{y + 168}L{top - 46},{y + 126}", f"M{top - 134},{y + 168}L{top - 164},{y + 126}"))
    return _path(cloth, BLUE) + marks + _line(f"M{x - 170},{y}L{top + 14},{y}", INK, 38) + _line(f"M{x - 170},{y}L{top + 14},{y}", YELLOW, 14)


def _mic():
    grille = _path("M222,442C222,398 254,368 292,368C330,368 362,398 362,442C362,474 342,500 322,508L262,508C242,500 222,474 222,442Z", "#cfd6e2")
    mesh = _line("M252,404L332,478", INK, 7) + _line("M332,404L252,478", INK, 7)
    return _path("M262,512L322,512L308,742C306,756 278,756 276,742Z", INK) + grille + mesh + _line("M258,510L326,510", RED, 20)


def _camera():
    body = "M470,486C470,464 484,450 506,450L556,450L580,412L716,412L740,450L790,450C812,450 826,464 826,486L826,650C826,672 812,686 790,686L506,686C484,686 470,672 470,650Z"
    lens = _ellipse(648, 568, 92, 92, "#ffffff") + _ellipse(648, 568, 62, 62, BLUE) + _ellipse(648, 568, 26, 26, INK, "") + _ellipse(624, 544, 15, 15, "#ffffff", "")
    return _path(body, RED) + _line("M486,510L548,510", "#ff8a7a", 13) + _ellipse(776, 498, 17, 17, YELLOW) + lens


def _flash():
    rays = "L".join(f"{math.cos(n * math.pi / 8) * (250 if n % 2 else 128):.0f},{math.sin(n * math.pi / 8) * (250 if n % 2 else 128):.0f}" for n in range(16))
    return _path(f"M{rays}Z", "#fff6cc", f'stroke="{YELLOW}" stroke-width="14" stroke-linejoin="round"')


def _trophy():
    handles = _line("M-84,-70C-176,-84 -176,30 -66,34", INK, 46) + _line("M84,-70C176,-84 176,30 66,34", INK, 46)
    handles += _line("M-84,-70C-176,-84 -176,30 -66,34", YELLOW, 20) + _line("M84,-70C176,-84 176,30 66,34", YELLOW, 20)
    cup = _path("M-102,-112L102,-112C104,-10 70,64 0,70C-70,64 -104,-10 -102,-112Z", YELLOW) + _shine("M-66,-80C-66,-40 -58,-10 -44,12")
    foot = _path("M-20,70L20,70L26,108L-26,108Z", YELLOW) + _path("M-70,108L70,108L78,150L-78,150Z", BLUE)
    return foot + handles + cup + _moved(_path(STAR, "#ffffff", ""), 8, -34, 0, 0.8)


def _map():
    folds = ((430, 576, "#e2f3e6", 0), (576, 722, "#ffffff", 26), (722, 868, "#e2f3e6", 0))
    sheet = "".join(_path(f"M{a},{728 + d}L{b},{754 - d}L{b},{1000 - d}L{a},{974 + d}Z", fill) for a, b, fill, d in folds)
    route = _path("M470,920C520,830 570,930 628,868S730,800 800,846", "none", f'stroke="{BLUE}" stroke-width="15" stroke-linecap="round" stroke-dasharray="4 30"')
    pin = _path("M806,846C776,806 762,790 762,766C762,740 782,722 806,722C830,722 850,740 850,766C850,790 836,806 806,846Z", RED) + _ellipse(806, 766, 13, 13, "#ffffff", "")
    return sheet + route + _ellipse(470, 922, 17, 17, GREEN) + pin


def _plane():
    return _path("M120,0L-110,-74L-58,0Z", "#ffffff") + _path("M120,0L-58,0L-76,58Z", "#d9e7fd") + _path("M120,0L-110,40L-76,4Z", "#ffffff")


KNOT = (1052, 470)
PROPS = {
    "SpeedLines": Prop("back", (110, 620), _speed(110)),
    "Balloons": Prop("floor", KNOT, _balloon(930, 128, GREEN, KNOT) + _balloon(1198, 150, RED, KNOT) + _balloon(1016, 20, BLUE, KNOT) + _balloon(1118, 44, YELLOW, KNOT)),
    "Flame": Prop("floor", (165, 1095), _flame()),
    "Rocket": Prop("floor", (700, 1095), _rocket()),
    "Board": Prop("floor", (650, 1110), _board()),
    "Magnifier": Prop("hand", (300, 690), _magnifier()),
    "EyesHeart": Prop("eyes", (655, 522), "".join(_moved(_path(HEART, RED, f'stroke="{INK}" stroke-width="9" stroke-linejoin="round"'), x, y, 6, 1.12) for x, y in (LEFT_EYE, RIGHT_EYE))),
    "SpiralLeft": Prop("eyes", LEFT_EYE, _spiral(*LEFT_EYE)),
    "SpiralRight": Prop("eyes", RIGHT_EYE, _spiral(*RIGHT_EYE)),
    "Brows": Prop("eyes", (655, 480), _brows()),
    "Blush": Prop("face", (650, 590), _ellipse(530, 590, 34, 19, BLUSH, 'fill-opacity="0.75"') + _ellipse(772, 612, 34, 19, BLUSH, 'fill-opacity="0.75"')),
    "Shades": Prop("face", (655, 530), _shades()),
    "Headphones": Prop("body", (648, 420), _headphones()),
    "Cap": Prop("body", (648, 250), _cap()),
    "Pencil": Prop("grip", PALM, _pencil()),
    "Flag": Prop("grip", PALM, _flag()),
    "Mic": Prop("hand", (290, 600), _mic()),
    "Camera": Prop("body", (648, 560), _camera()),
    "Map": Prop("body", (648, 860), _map()),
    "Trophy": Prop("body", (648, 70), _moved(_trophy(), 648, 70, 0, 1.1)),
    "Flash": Prop("world", (648, 560), _moved(_flash(), 648, 560)),
    "Plane": Prop("world", (648, 330), _moved(_plane(), 648, 330)),
    "Laptop": Prop("front", (640, 1008), _laptop()),
    "Bulb": Prop("world", (650, 84), _moved(_bulb(), 650, 84)),
    "DustLeft": Prop("world", (420, 1096), _ellipse(420, 1096, 42, 26, "#d4d7de", "") + _ellipse(372, 1082, 24, 18, "#d4d7de", "")),
    "DustRight": Prop("world", (866, 1096), _ellipse(866, 1096, 42, 26, "#d4d7de", "") + _ellipse(914, 1082, 24, 18, "#d4d7de", "")),
    **{f"Ball{name}": Prop("world", (640, 200), _ball(640, 200, color)) for name, color in (("Blue", BLUE), ("Red", RED), ("Yellow", YELLOW), ("Green", GREEN))},
    **{f"Heart{name}": Prop("world", (x, y), _moved(_path(HEART, color), x, y)) for name, x, y, color in (("A", 300, 260, RED), ("B", 1000, 260, RED), ("C", 640, 70, BLUSH))},
    **{f"Star{name}": Prop("world", (640, 160), _moved(_path(STAR, YELLOW), 640, 160, 0, 1.1)) for name in "ABC"},
    "NoteA": Prop("world", (230, 300), _note(230, 300, GREEN)),
    "NoteB": Prop("world", (1070, 260), _note(1070, 260, RED)),
}


def in_slot(slot):
    return [name for name, prop in PROPS.items() if prop.slot == slot]

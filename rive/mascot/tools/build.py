"""Rebuilds the mascot from mascot-art.svg. Run from anywhere:  python rive/mascot/tools/build.py

Writes scene.rml (the Rive scene with every animation), the website's mascotArt.ts and the
still image in public/mascot. Needs the Rive CLI and Node on PATH.
"""
import re
import shutil
import subprocess
import sys
import tempfile
import xml.dom.minidom as minidom
from pathlib import Path

from drawing import NUMBER, Drawing
from motion import EASES, Pose, polar, rest_values
from poses_base import BASE
from poses_expressions import EXPRESSIONS
from poses_guide import GUIDE
from poses_props import SCENES
from poses_pages import PAGES
from poses_tricks import TRICKS
from props import PROPS
from rig import ARTBOARD, BARS, HIDDEN, INK, LIMB_WIDTH, Rig

SCENE = Path(__file__).resolve().parent.parent
REPO = SCENE.parent.parent
MACHINE, MODEL, DEFAULT, BLINK = "0:7", "0:40", "0:45", "0:90"
INPUTS = {"lookX": "0:41", "lookY": "0:42", "lean": "0:43", "mood": "0:44"}
# Property keys in Rive's format: 13 x, 14 y, 15 rotation, 636 bindable number.
BINDINGS = {"Face": (("lookX", 13), ("lookY", 14)), "BodyLean": (("lean", 15),)}
PARTS = ("Mascot", "Body", "BodyLean", "Face", "Eyes", "EyesOpen", "EyesHappy", "EyesSleepy", "LeftEye", "RightEye", "MouthSmile", "MouthSurprised",
         "LeftHand", "RightHand", "LeftShoe", "RightShoe", "RedBar", "YellowBar", "BlueBar", "GreenBar",
         "SleepZSmall", "SleepZMedium", "SleepZLarge", "GroundShadow", "Flip", "Bars", "Plate", *PROPS)
BLINKS = ((0, 1), (150, 1), (155, 0.06), (163, 1), (292, 1), (297, 0.06), (303, 1), (308, 0.06), (316, 1), (420, 1))


def run(*command, cwd=None):
    program = shutil.which(command[0])
    if not program:
        sys.exit(f"{command[0]} was not found on PATH")
    result = subprocess.run([program, *map(str, command[1:])], cwd=cwd, capture_output=True, text=True)
    if result.returncode:
        sys.exit(f"{' '.join(map(str, command))} failed:\n{result.stdout}{result.stderr}")
    return result.stdout


def import_art(svg):
    """Lets the Rive CLI turn the figure into Rive shapes."""
    width, height = ARTBOARD
    with tempfile.TemporaryDirectory() as folder:
        source, target = Path(folder, "figure.svg"), Path(folder, "figure.rml")
        source.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">{svg}</svg>', "utf8")
        run("rive", "svg", source, f"--out={target}", "--artboard=Mascot", "--force")
        return target.read_text("utf8")


def number_parts(rml):
    ids = {}
    for index, name in enumerate(PARTS):
        ids[name] = f"0:{101 + index}"
        bindings = "".join(f'<DataBindContext sourcePathIds="{MODEL}-{INPUTS[i]}" propertyKey="{key}"/>' for i, key in BINDINGS.get(name, ()))
        rml, count = re.subn(rf'<(Node|Shape)([^>]*) name="{name}">', rf'<\1\2 name="{name}" id="{ids[name]}">{bindings}', rml)
        if count != 1:
            sys.exit(f"Expected one part named {name} in the Rive import, found {count}")
        if name in HIDDEN and 'opacity="0"' not in re.search(rf'<[^>]* name="{name}"[^>]*>', rml).group(0):
            rml = rml.replace(f'name="{name}" id=', f'opacity="0" name="{name}" id=')
    return rml, ids


def add_limbs(rml, rig, ids):
    """Arms and legs are two-point curves whose ends the animations move."""
    for index, (name, width) in enumerate(LIMB_WIDTH.items()):
        a, b, c, e = rig.limbs[name]
        (out_turn, out_reach), (in_turn, in_reach) = polar(a, b), polar(e, c)
        start, end = ids[f"{name}0"], ids[f"{name}1"] = f"0:{201 + index * 2}", f"0:{202 + index * 2}"
        shape = (
            f'<Shape name="{name}"><PointsPath name="Path">'
            f'<CubicDetachedVertex x="{a[0]:.2f}" y="{a[1]:.2f}" outRotation="{out_turn:.5f}" outDistance="{out_reach:.3f}" id="{start}"/>'
            f'<CubicDetachedVertex x="{e[0]:.2f}" y="{e[1]:.2f}" inRotation="{in_turn:.5f}" inDistance="{in_reach:.3f}" id="{end}"/>'
            f'</PointsPath><Stroke thickness="{width}" cap="round" join="round" name="Hose"><SolidColor colorValue="FF{INK[1:].upper()}"/></Stroke></Shape>'
        )
        # Rive draws later siblings first, so the end of the group is the very back.
        rml = insert_at_end(rml, "BodyParts" if name.endswith("Arm") else "FlipParts", shape)
    return rml


def insert_at_end(rml, parent, markup):
    start = rml.rfind("<", 0, rml.index(f'name="{parent}"'))
    depth = 0
    for match in re.finditer(r"<Node\b[^>]*?(/?)>|</Node>", rml[start:]):
        depth += -1 if match.group(0).startswith("</") else (match.group(1) != "/")
        if depth == 0:
            at = start + match.start()
            return rml[:at] + markup + rml[at:]
    sys.exit(f"{parent} is not closed")


def state_machine(poses):
    """`mood` picks the animation: 0 is the first pose, and so on."""
    transitions = "".join(
        f'<StateTransition stateToId="0:{600 + n}" duration="{0 if p.name == "Enter" else 220}" enableEarlyExit="true"><TransitionViewModelCondition opValue="equal">'
        f'<TransitionPropertyViewModelComparator><BindablePropertyNumber><DataBindContext sourcePathIds="{MODEL}-{INPUTS["mood"]}" propertyKey="636"/>'
        f'</BindablePropertyNumber></TransitionPropertyViewModelComparator><TransitionValueNumberComparator value="{n}"/></TransitionViewModelCondition></StateTransition>'
        for n, p in enumerate(poses)
    )
    states = "".join(f'<AnimationState x="{360 + 220 * (n % 5)}" y="{90 * (n // 5)}" animationId="0:{800 + n}" reset="true" id="0:{600 + n}"/>' for n in range(len(poses)))
    return (
        f'<StateMachine name="Mascot" id="{MACHINE}"><StateMachineLayer name="Pose" id="0:50"><AnyState x="360" y="-160">{transitions}</AnyState>'
        f'<ExitState x="900" y="-160"/><EntryState>{transitions}</EntryState>{states}</StateMachineLayer>'
        f'<StateMachineLayer name="Blink" id="0:51"><AnyState x="200" y="-120"/><ExitState x="400" y="-120"/><EntryState><StateTransition stateToId="0:52"/></EntryState>'
        f'<AnimationState x="200" animationId="{BLINK}" id="0:52"/></StateMachineLayer></StateMachine>'
    )


def blink(ids):
    x1, y1, x2, y2 = EASES["io"]
    keys = "".join(
        f'<KeyFrameDouble value="{v}" frame="{f}" interpolationType="cubic"><CubicEaseInterpolator x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/></KeyFrameDouble>' for f, v in BLINKS)
    eyes = "".join(f'<KeyedObject objectId="{ids[eye]}"><KeyedProperty property="scaleY">{keys}</KeyedProperty></KeyedObject>' for eye in ("LeftEye", "RightEye"))
    return f'<LinearAnimation loopValue="loop" duration="420" name="Blink" id="{BLINK}">{eyes}</LinearAnimation>'


def view_model():
    properties = "".join(f'<ViewModelPropertyNumber name="{name}" id="{i}"/>' for name, i in INPUTS.items())
    values = "".join(f'<ViewModelInstanceNumber propertyValue="0" viewModelPropertyId="{i}"/>' for i in INPUTS.values())
    return f'<ViewModel defaultInstanceId="{DEFAULT}" name="MascotModel" id="{MODEL}">{properties}<ViewModelInstance exports="true" name="Default" id="{DEFAULT}">{values}</ViewModelInstance></ViewModel>'


def write_scene(rig):
    x, y = rig.pivots["GroundShadow"]
    shadow = f'<g id="GroundShadow" transform="translate({x:.2f},{y:.2f})"><ellipse cx="0" cy="0" rx="320" ry="20" fill="#141414" fill-opacity="0.12"/></g>'
    rml, ids = number_parts(import_art(rig.svg(dict.fromkeys(LIMB_WIDTH, ""), shadow)))
    rml = add_limbs(rml, rig, ids)
    rest = rest_values(rig)
    poses = [make(lambda name, frames, loop: Pose(rig, rest, name, frames, loop)) for make in (*BASE, *GUIDE, *EXPRESSIONS, *TRICKS, *SCENES, *PAGES)]
    animations = "".join(p.rml(f"0:{800 + n}", ids) for n, p in enumerate(poses))
    rml, count = re.subn(
        r"<Artboard ([^>]*?) id=\"0:1\">",
        rf'<Artboard defaultStateMachineId="{MACHINE}" viewModelId="{MODEL}" viewModelInstanceId="{DEFAULT}" styleId="0:5" \1 id="0:1"><LayoutComponentStyle name="Style" id="0:5"/>',
        rml)
    if count != 1:
        sys.exit("The Rive import has no artboard")
    rml = rml.replace("</Artboard>", f"{state_machine(poses)}{animations}{blink(ids)}</Artboard>{view_model()}")
    pretty = minidom.parseString(rml).documentElement.toprettyxml(indent="  ")
    (SCENE / "scene.rml").write_text("\n".join(line for line in pretty.split("\n") if line.strip()) + "\n", "utf8", newline="\n")
    return poses


def compact_path(d):
    """One decimal is plenty at this size. Numbers are re-joined explicitly because "4.00.7" means two of them."""
    out = ""
    for token in NUMBER.findall(d):
        if not token.isalpha():
            token = f"{float(token):.1f}".removesuffix(".0")
            token = "0" if token == "-0" else token
            token = token if out[-1].isalpha() or token.startswith("-") else f" {token}"
        out += token
    return out


def write_web_art(rig):
    """The same figure for the website: `data-p` marks what the player moves."""
    def limb(name):
        (ax, ay), (bx, by), (cx, cy), (ex, ey) = rig.limbs[name]
        return (f'<path id="{name}" d="M{ax:.1f},{ay:.1f}C{bx:.1f},{by:.1f} {cx:.1f},{cy:.1f} {ex:.1f},{ey:.1f}" '
                f'fill="none" stroke="{INK}" stroke-width="{LIMB_WIDTH[name]}" stroke-linecap="round"/>')

    x, y = rig.pivots["GroundShadow"]
    shadow = f'<g id="GroundShadow" transform="translate({x:.2f},{y:.2f})"><ellipse rx="320" ry="20" fill="#141414" fill-opacity=".12"/></g>'
    svg = rig.svg({name: limb(name) for name in LIMB_WIDTH}, shadow)
    movable = {*PARTS, *LIMB_WIDTH}
    svg = re.sub(r' id="([^"]+)"', lambda m: f' data-p="{m.group(1)}"' if m.group(1) in movable else "", svg)
    svg = re.sub(r' d="([^"]+)"', lambda m: f' d="{compact_path(m.group(1))}"', svg)
    width, height = ARTBOARD
    (REPO / "public/mascot/mascot.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}">{svg}</svg>\n', "utf8", newline="\n")
    (REPO / "components/site/mascot/mascotArt.ts").write_text(
        "/** Generated by rive/mascot/tools/build.py from mascot-art.svg. `data-p` marks the parts the rig moves. */\n"
        f"export const MASCOT_ART =\n  '{svg}';\n", "utf8", newline="\n")


def write_web_head(rig):
    """Just the face and its four bars, small enough to ship inside the page for the loading screen."""
    art, (x, y) = rig.art, rig.pivots["Bars"]

    def part(name, shapes, extra=""):
        """The inner transform puts the middle of the ring at 0,0, so CSS can turn and scale around it."""
        return f'<g class="mascot-head-{name}"{extra}><g transform="translate({-x:.1f},{-y:.1f})">{shapes}</g></g>'

    bars = "".join(part("bar", art.shapes(bar), f' data-bar="{bar.removesuffix("Bar").lower()}"') for bar in BARS)
    face = part("eyes", art.shapes("LeftEye") + art.shapes("RightEye")) + part("mouth", art.shapes("MouthSmile"))
    svg = part("plate", art.shapes("FacePlate")) + f'<g class="mascot-head-ring">{bars}</g><g class="mascot-head-face">{face}</g>'
    svg = re.sub(r' id="[^"]+"', "", svg)
    svg = re.sub(r' d="([^"]+)"', lambda m: f' d="{compact_path(m.group(1))}"', svg)
    (REPO / "components/site/mascot/mascotHeadArt.ts").write_text(
        "/** Generated by rive/mascot/tools/build.py from mascot-art.svg. */\n"
        f"export const MASCOT_HEAD_ART =\n  '{svg}';\n", "utf8", newline="\n")


def main():
    rig = Rig(Drawing(SCENE / "mascot-art.svg"))
    poses = write_scene(rig)
    print(run("rive", SCENE, "--verify").strip())
    write_web_art(rig)
    write_web_head(rig)
    print(run("node", SCENE / "export-web.mjs").strip())
    print("moods:", ", ".join(f"{n} {p.name}" for n, p in enumerate(poses)))


if __name__ == "__main__":
    main()

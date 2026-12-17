"""Reads mascot-art.svg (Illustrator or VectorCraft export) into named, measurable parts."""
import re
import xml.etree.ElementTree as ET

NUMBER = re.compile(r"[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?")
PAINT = ("fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "fill-opacity")


def segments(d):
    """Path data as absolute cubic segments: [(start, control1, control2, end)]."""
    tokens, i, out = NUMBER.findall(d), 0, []
    x = y = start_x = start_y = 0.0
    command, last_control = "", None

    def take():
        nonlocal i
        i += 1
        return float(tokens[i - 1])

    while i < len(tokens):
        if tokens[i].isalpha():
            command = tokens[i]
            i += 1
        kind = command.upper()
        ox, oy = (x, y) if command.islower() else (0.0, 0.0)
        a = (x, y)
        if kind == "Z":
            x, y, last_control = start_x, start_y, None
            continue
        if kind == "M":
            x, y = ox + take(), oy + take()
            start_x, start_y, last_control = x, y, None
            command = "l" if command.islower() else "L"
            continue
        if kind in "LHV":
            if kind != "V":
                x = ox + take()
            if kind != "H":
                y = oy + take()
            out.append((a, a, (x, y), (x, y)))
            last_control = None
        elif kind in "CS":
            if kind == "C":
                b = (ox + take(), oy + take())
            else:
                b = (2 * x - last_control[0], 2 * y - last_control[1]) if last_control else a
            c = (ox + take(), oy + take())
            x, y = ox + take(), oy + take()
            out.append((a, b, c, (x, y)))
            last_control = c
        elif kind == "Q":
            q = (ox + take(), oy + take())
            x, y = ox + take(), oy + take()
            e = (x, y)
            b, c = (tuple(p[k] + 2 / 3 * (q[k] - p[k]) for k in (0, 1)) for p in (a, e))
            out.append((a, b, c, e))
            last_control = None
        else:
            raise ValueError(f"Unsupported path command {command!r}. Save the art without arcs.")
    return out


def bounds(paths):
    points = [
        tuple((1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t**3 * e[k] for k in (0, 1))
        for d in paths
        for a, b, c, e in segments(d)
        for t in (n / 10 for n in range(11))
    ]
    xs, ys = zip(*points)
    return min(xs), min(ys), max(xs), max(ys)


class Drawing:
    def __init__(self, path):
        root = ET.parse(path).getroot()
        for element in root.iter():
            element.tag = element.tag.split("}")[-1]
        self.styles = self._read_styles(root)
        self.parts = {e.get("id"): e for e in root.iter() if e.get("id")}

    @staticmethod
    def _read_styles(root):
        styles = {}
        css = "".join(e.text or "" for e in root.iter("style"))
        for selectors, body in re.findall(r"([^{}]+)\{([^}]*)\}", css):
            rules = dict(re.findall(r"([\w-]+)\s*:\s*([^;]+);", body))
            for selector in selectors.split(","):
                styles.setdefault(selector.strip().lstrip("."), {}).update(rules)
        return styles

    def part(self, name):
        if name not in self.parts:
            raise KeyError(f"mascot-art.svg has no layer named {name!r}. Keep the original layer names.")
        return self.parts[name]

    def center(self, name):
        x0, y0, x1, y1 = bounds([e.get("d") for e in self.part(name).iter("path")])
        return (x0 + x1) / 2, (y0 + y1) / 2

    def bounds(self, name):
        return bounds([e.get("d") for e in self.part(name).iter("path")])

    def limb(self, name):
        """(joint, control, control, end) of an arm or leg."""
        curve = segments(self.part(name).get("d"))
        if len(curve) != 1:
            raise ValueError(f"{name} must be one open curve with two anchor points, found {len(curve) + 1} points.")
        return curve[0]

    def shapes(self, name):
        """The part's shapes in drawing order, as plain SVG with inline paint."""
        return "".join(self._markup(e) for e in self.part(name).iter() if e.tag in ("path", "ellipse"))

    def _markup(self, element):
        paint = {k: v.strip().removesuffix("px") for k, v in self.styles.get(element.get("class"), {}).items()}
        paint.update({k: element.get(k) for k in PAINT if element.get(k)})
        geometry = ("d",) if element.tag == "path" else ("cx", "cy", "rx", "ry")
        attributes = [(k, element.get(k)) for k in geometry] + [(k, paint[k]) for k in PAINT if k in paint]
        return f'<{element.tag} id="{element.get("id")}" ' + " ".join(f'{k}="{v}"' for k, v in attributes) + "/>"

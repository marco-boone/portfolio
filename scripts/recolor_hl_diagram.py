"""Recolor the EECS 472 high-level diagram (light, white background) for the site's
dark Modus Vivendi palette (tailwind.config.js). Works on both hl_diagram.svg and the
portrait hl_diagram_print.svg; the site uses the portrait one.

Usage: python3 scripts/recolor_hl_diagram.py \
    ~/UM/472/diagrams/hl_diagram/hl_diagram_print.svg public/images/ooo/hl_diagram_print_dark.svg
"""
import re
import sys

BG = (0x00, 0x00, 0x00)


def tint(hex_color, a):
    """hex_color at opacity a over the page background, as a solid hex."""
    c = [int(hex_color[i:i + 2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(a * x + (1 - a) * b):02x}" for x, b in zip(c, BG))


BLUE, RED, PEACH, TEAL = "#2fafff", "#ff5f59", "#fec43f", "#6ae4b9"
MAP = {
    "#1F2433": "#ffffff",           # ink (arrows, labels)
    "#141A2E": "#c6c6c6",           # register outlines / text
    "#6B7080": "#a6a6a6",           # muted text
    "#5F6475": "#a6a6a6",           # muted text (print version)
    "#9A9EAB": "#535353",           # stage outlines
    "#F1F2F6": "#1f1f1f",           # register fill
    "#2B6CB0": BLUE, "#225A94": BLUE, "#EBF3FC": tint(BLUE, 0.12),
    "#D7263D": RED, "#B81E32": RED, "#C21F35": RED, "#FDEFF1": tint(RED, 0.12),
    "#B7791F": PEACH, "#8F5D12": PEACH, "#9C6514": PEACH, "#FCF5E8": tint(PEACH, 0.10),
    "#2C7A6B": TEAL, "#22695C": TEAL, "#E7F4F0": tint(TEAL, 0.12),
}

src, dst = sys.argv[1], sys.argv[2]
svg = open(src).read()
for k, v in MAP.items():
    svg = re.sub(re.escape(k), v, svg, flags=re.I)
# white page background -> transparent; white box fills (logic-only blocks) -> page black
svg = re.sub(r'<rect width="[\d.]+" height="[\d.]+" fill="white"/>', "", svg, count=1)
svg = svg.replace('fill="white"', 'fill="#000000"')
left = set(re.findall(r"#[0-9A-Fa-f]{6}\b", svg)) - set(MAP.values()) - {"#000000"}
if left:
    sys.exit(f"unmapped colors: {sorted(left)}")
open(dst, "w").write(svg)

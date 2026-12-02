"""Prepare an old build of the site (built with `astro build --base /<base>`) to be served
from public/<base>/ of the current site.

Astro's --base only rewrites the asset URLs it generates itself (bundles, CSS, images in CSS).
Hand-written root links like href="/projects" in pages and in the React navbar still point
at the live site, so this prefixes them with the base. It also removes build leftovers that
are not part of the site, and marks every page noindex so the snapshot doesn't compete
with the live site in search results.

Usage: python3 rebase_snapshot.py <build_dir> <base>      e.g.  dist_before before_version
"""

import re
import shutil
import sys
from pathlib import Path

root, base = Path(sys.argv[1]), "/" + sys.argv[2].strip("/")

for junk in ("content-assets.mjs", "content-modules.mjs", "data-store.json", "settings.json", "collections"):
    p = root / junk
    if p.is_dir():
        shutil.rmtree(p)
    elif p.exists():
        p.unlink()

# root-absolute path not already under the base, not protocol-relative
ABS = rf'/(?!/)(?!{re.escape(base[1:])}(?:/|$))'

changed = 0
for f in root.rglob("*"):
    if f.suffix not in (".html", ".js"):
        continue
    s = f.read_text()
    t = s
    if f.suffix == ".html":
        t = re.sub(rf'\b(href|src)="{ABS}', rf'\1="{base}/', t)
        if '<meta name="robots"' not in t:
            t = t.replace("<head>", '<head><meta name="robots" content="noindex">', 1)
    else:
        t = re.sub(rf'\bhref:"{ABS}', f'href:"{base}/', t)
    if t != s:
        f.write_text(t)
        changed += 1

# report anything still pointing at the live root
left = []
for f in root.rglob("*.html"):
    left += [f"{f.relative_to(root)}: {m}" for m in re.findall(rf'(?:href|src)="{ABS}[^"]*"', f.read_text())]
for f in root.rglob("*.js"):
    left += [f"{f.relative_to(root)}: {m}" for m in re.findall(rf'href:"{ABS}[^"]*"', f.read_text())]
print(f"rewrote {changed} files; {len(left)} root links left")
for x in left:
    print("  ", x)

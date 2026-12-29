"""Check local links and assets as if this frontend were mounted below a project path.
Run from any directory with Python 3.9+. No server or external requests required.
"""
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
MOUNT = "/aquavaults-experience-redesign/"
COMPILED_URL = re.compile(r"""url\(\s*['"]?([^'")]+)""")


class HTMLReferences(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            self.ids.add(values["id"])
        for key in ("href", "src", "poster", "action"):
            if values.get(key):
                self.links.append(values[key])


def target_exists(path):
    if not path.startswith(MOUNT):
        return False
    target = (ROOT / unquote(path[len(MOUNT):])).resolve()
    return target.is_relative_to(ROOT) and (
        target.is_file() or (target / "index.html").is_file() or Path(str(target) + ".html").is_file()
    )


def main():
    inventory = json.loads((ROOT / "design-preview/route-inventory.json").read_text(encoding="utf8"))
    files = {f.relative_to(ROOT).as_posix() for f in ROOT.rglob("*.html")}
    indexed = {r["source"] for r in inventory["routes"]}
    if files != indexed or len(files) != len(inventory["routes"]) or len(files) != inventory["html_count"]:
        raise SystemExit(f"Update route-inventory.json. Source differences {sorted(files ^ indexed)}")
    pages = {r["source"] for r in inventory["routes"] if not r["fragment"]}
    styles = {f.relative_to(ROOT).as_posix() for f in ROOT.rglob("*.css")}
    problems = set()
    checked = 0
    for source in sorted(pages | styles):
        data = (ROOT / source).read_text(encoding="utf8")
        parser = HTMLReferences()
        if source in pages:
            parser.feed(data)
        for match in COMPILED_URL.finditer(data):
            ref = match.group(1).strip()
            if not ref.lower().startswith(("#", "%23", "data:")):
                parser.links.append(ref)
        for ref in parser.links:
            if urlsplit(ref).scheme or ref.startswith("//"):
                continue
            checked += 1
            resolved = urlsplit(urljoin(MOUNT + source, ref))
            if not target_exists(resolved.path):
                problems.add((source, ref))
            if ref.startswith("#") and resolved.fragment and unquote(resolved.fragment) not in parser.ids:
                problems.add((source, ref))
    if problems:
        raise SystemExit("\n".join(f"{source} -> {ref}" for source, ref in sorted(problems)))
    print(f"Passed {len(pages)} pages, {len(styles)} stylesheets, {checked} local references")


if __name__ == "__main__":
    main()

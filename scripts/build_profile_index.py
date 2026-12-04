"""Extract the English profile path segments from Aalto's public person sitemaps."""
import argparse
import json
from pathlib import Path
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("sitemaps", type=Path, nargs="+")
parser.add_argument("--out", type=Path, default=Path("docs/data/profiles.json"))
parser.add_argument("--exclude", action="append", default=[], metavar="SLUG")
options = parser.parse_args()
profiles = set()
for sitemap in options.sitemaps:
    locations = ElementTree.parse(sitemap).findall(".//{*}url/{*}loc")
    if not locations:
        parser.error(f"No profile URLs found in {sitemap}")
    for location in locations:
        url = urlsplit(location.text or "")
        parts = url.path.strip("/").split("/")
        if url.hostname == "research.aalto.fi" and len(parts) == 3 and parts[:2] == ["en", "persons"]:
            slug = unquote(parts[2])
            if slug and "/" not in slug:
                profiles.add(slug)
profiles.difference_update(options.exclude)
options.out.write_text(json.dumps(sorted(profiles), ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"{len(profiles)} public profiles")

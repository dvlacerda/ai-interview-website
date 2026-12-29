"""Build api/topics.json from the knowledge files of the project version.

Usage: python scripts/build_topics.py ../ai-interview-project/knowledge
"""
import json
import re
import sys
from pathlib import Path

topics = []
for path in sorted(Path(sys.argv[1]).glob("[0-9]*.md")):
    text = path.read_text(encoding="utf-8")
    title = text.splitlines()[0].lstrip("# ")
    source, url = re.search(r"^Source: .*?\[(.+?)\]\((.+?)\)", text, re.M).groups()
    ideas = re.search(r"## Key ideas\n(.+?)\n\n## Questions", text, re.S).group(1)
    ideas = re.sub(r" \((?:\d+:)*\d+:\d\d(?:[,–] ?(?:\d+:)*\d+:\d\d)*\)", "", ideas)
    topics.append({"title": title, "source": source, "url": url, "facts": ideas})

target = Path(__file__).resolve().parents[1] / "api" / "topics.json"
target.write_text(json.dumps(topics, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"{len(topics)} topics written to {target}")

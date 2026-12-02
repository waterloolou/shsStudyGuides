"""Builds index.html and <subject>/index.html from data/*.json."""
import json, glob, html, os
from collections import OrderedDict

ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = "https://github.com/waterloolou/shsStudyGuides"

SUBJECTS = OrderedDict([
    ("math", ("Math", "Pre-IB HL Math. No calculator unless it says so.")),
    ("physics", ("Physics", "Measurement, kinematics, vectors and projectiles.")),
    ("chemistry", ("Chemistry", "Measurement, uncertainty, atomic structure.")),
    ("french", ("French", "EntreCultures 1 vocab and grammar.")),
    ("history", ("History", "Guides students made with the generator.")),
    ("other", ("Other", "Guides students made with the generator.")),
])
KIND_ORDER = {"notes": 0, "answer key": 1, "practice": 2, "lab": 3, "quiz": 4}

entries = []
for f in sorted(glob.glob(os.path.join(ROOT, "data", "*.json"))):
    with open(f) as fh:
        entries += json.load(fh)
entries = [e for e in entries if os.path.exists(os.path.join(ROOT, e["file"]))]
with open(os.path.join(ROOT, "guides.json"), "w") as fh:
    json.dump([{k: e.get(k) for k in ("title", "subject", "unit", "kind", "blurb", "file", "unit_order", "generated")} for e in entries], fh, ensure_ascii=False)

def by_subject(s):
    items = [e for e in entries if e["subject"] == s]
    return sorted(items, key=lambda e: (e.get("unit_order", 99), e["unit"], KIND_ORDER.get(e["kind"], 9), e["title"]))

def grouped(items):
    g = OrderedDict()
    for e in items:
        g.setdefault(e["unit"], []).append(e)
    return g

esc = html.escape

HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="Free study guides, practice tests and drills for Pre-IB math, physics, chemistry and French.">
<link rel="stylesheet" href="{prefix}assets/notebook.css">
<link rel="stylesheet" href="{prefix}assets/site.css">
</head>
<body class="paper">
"""

FOOT = """<footer class="foot">
  <p>Free to use, share and print. Found a mistake? <a href="{repo}/issues">Open an issue</a> and I'll fix it.</p>
</footer>
</body>
</html>
"""

def guide_list(items, prefix, show_blurb):
    out = []
    for unit, es in grouped(items).items():
        out.append(f'<h3 class="unit">{esc(unit)}</h3>\n<ul class="guides">')
        for e in es:
            blurb = f'<span class="blurb">{esc(e["blurb"])}</span>' if show_blurb else ""
            out.append(
                f'<li><a href="{prefix}{esc(e["file"])}">{esc(e["title"])}</a>'
                f' <span class="kind">{esc(e["kind"])}</span>'
                + (' <span class="kind made">student-made</span>' if e.get("generated") else "")
                + f'{blurb}</li>')
        out.append("</ul>")
    return "\n".join(out)

# ---------- homepage ----------
total = len(entries)
parts = [HEAD.format(title="SHS Study Guides", prefix="")]
parts.append(f"""<header class="masthead">
  <div class="inner">
    <h1>SHS Study Guides</h1>
    <p class="intro">Study guides, practice tests and drills I made for my classes at Skyline this year. They're free. Use them, print them, send them to whoever's in your class.</p>
    <p class="small">{total} guides so far, grouped by unit &middot; <a href="create.html">make one from your own notes</a></p>
  </div>
</header>
<main class="index">
<nav class="toc" aria-label="Subjects">""")
for s, (name, _) in SUBJECTS.items():
    n = len(by_subject(s))
    if n:
        parts.append(f'<a href="#{s}">{name} <span>{n}</span></a>')
parts.append('<a class="make" href="create.html">+ Make a guide</a>')
parts.append("</nav>")
for s, (name, desc) in SUBJECTS.items():
    items = by_subject(s)
    if not items:
        continue
    parts.append(f'<section class="subject" id="{s}">\n<h2><a href="{s}/index.html">{name}</a></h2>\n<p class="desc">{esc(desc)}</p>')
    parts.append(guide_list(items, "", False))
    parts.append("</section>")
parts.append("""<section class="how">
  <h2>How I use these</h2>
  <ol>
    <li>Read the notes once, quickly.</li>
    <li>Do the practice on paper <em>before</em> opening any answer.</li>
    <li>Take the quiz cold a day or two later. Whatever you miss, go back to that section.</li>
  </ol>
  <p class="margin-note">labs = interactive, quizzes = timed-ish, notes = read first</p>
</section>
</main>""")
parts.append(FOOT.format(repo=REPO))
with open(os.path.join(ROOT, "index.html"), "w") as fh:
    fh.write("\n".join(parts))

# ---------- subject pages ----------
for s, (name, desc) in SUBJECTS.items():
    items = by_subject(s)
    os.makedirs(os.path.join(ROOT, s), exist_ok=True)
    if not items:
        continue
    p = [HEAD.format(title=f"{name} · SHS Study Guides", prefix="../")]
    p.append(f"""<nav class="site-bar"><a class="home" href="../index.html">SHS Study Guides</a><span class="sep">/</span><span>{name}</span></nav>
<main class="index subject-page">
<h1>{name}</h1>
<p class="desc">{esc(desc)} {len(items)} guides, in roughly the order we covered them.</p>""")
    p.append(guide_list(items, "../", True))
    p.append("</main>")
    p.append(FOOT.format(repo=REPO))
    with open(os.path.join(ROOT, s, "index.html"), "w") as fh:
        fh.write("\n".join(p))

print(f"built: {total} guides")

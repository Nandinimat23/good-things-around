"""Optional helper: regenerates the labelled SVG placeholder images for
products that don't have real artwork yet. Not needed to run the site.
Usage: python3 scripts/make-placeholders.py
"""
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent / "assets/images/products"
OAT, OLIVE = "#F4EFE5", "#454B3D"
ITEMS = [
    ("minimalist-digital-journal", "Minimalist", "Digital Journal", "#89977D"),
    ("scrapbook-journal", "Scrapbook", "Journal", "#C77F62"),
    ("wellness-journal", "Wellness", "Journal", "#D9A9A0"),
    ("travel-journal", "Travel", "Journal", "#EBCF83"),
    ("creative-journal", "Creative", "Journal", "#454B3D"),
]
STAR = "M0,-14 C2,-4 4,-2 14,0 C4,2 2,4 0,14 C-2,4 -4,2 -14,0 C-4,-2 -2,-4 0,-14Z"
FLOWER = ("<g fill='none' stroke='{c}' stroke-width='2.5' stroke-linecap='round'>"
          "<circle r='5'/><path d='M0,-7 C-8,-20 8,-20 0,-7 M7,0 C20,-8 20,8 7,0 "
          "M0,7 C8,20 -8,20 0,7 M-7,0 C-20,8 -20,-8 -7,0'/></g>")

def cover(slug, l1, l2, col):
    ink = OAT if col == OLIVE else OLIVE
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" role="img" aria-label="Placeholder cover for the {escape(l1)} {escape(l2)}">
<rect width="800" height="1000" fill="{OAT}"/>
<rect x="110" y="90" width="560" height="820" rx="28" fill="{col}"/>
<rect x="640" y="430" width="90" height="110" rx="45" fill="{OLIVE}" opacity=".85"/>
<circle cx="690" cy="485" r="18" fill="#EBCF83"/>
<rect x="170" y="250" width="440" height="220" rx="6" fill="{OAT}" transform="rotate(-2 390 360)"/>
<rect x="190" y="230" width="120" height="26" fill="#D9A9A0" opacity=".85" transform="rotate(-8 250 243)"/>
<text x="390" y="350" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="54" fill="{OLIVE}">{escape(l1)}</text>
<text x="390" y="410" text-anchor="middle" font-family="Georgia, serif" font-size="26" letter-spacing="8" fill="#C77F62">{escape(l2.upper())}</text>
<g transform="translate(560 190)" fill="#EBCF83"><path d="{STAR}"/></g>
<g transform="translate(220 640) scale(1.6)">{FLOWER.format(c=ink)}</g>
<g transform="translate(540 700) scale(1.1)">{FLOWER.format(c=ink)}</g>
<rect x="220" y="780" width="340" height="56" rx="28" fill="{OAT}" stroke="{OLIVE}" stroke-dasharray="6 6" stroke-width="2"/>
<text x="390" y="816" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="700" fill="{OLIVE}">PLACEHOLDER COVER</text>
</svg>
"""

def preview(slug, l1, l2, col, n):
    lines = "".join(f"<line x1='{x0}' x2='{x0+520}' y1='{y}' y2='{y}' stroke='{OLIVE}' stroke-opacity='.18' stroke-width='2'/>"
                    for x0 in (90, 690) for y in range(260, 820, 48))
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 1008" role="img" aria-label="Placeholder preview page {n} for the {escape(l1)} {escape(l2)}">
<rect width="1400" height="1008" fill="#ECE4D6"/>
<rect x="60" y="60" width="580" height="888" rx="16" fill="#FBF8F2"/>
<rect x="660" y="60" width="580" height="888" rx="16" fill="#FBF8F2"/>
<g fill="{col}">{''.join(f"<rect x='1250' y='{90+i*110}' width='60' height='90' rx='10' opacity='{.5+ i*.06:.2f}'/>" for i in range(8))}</g>
<rect x="90" y="110" width="300" height="70" rx="6" fill="{col}"/>
<rect x="690" y="110" width="220" height="70" rx="6" fill="{col}" opacity=".6"/>
{lines}
<rect x="400" y="430" width="600" height="150" rx="75" fill="{OAT}" stroke="{OLIVE}" stroke-dasharray="8 8" stroke-width="3"/>
<text x="700" y="500" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="30" font-weight="700" fill="{OLIVE}">PREVIEW PAGE COMING SOON</text>
<text x="700" y="545" text-anchor="middle" font-family="Georgia, serif" font-size="26" fill="#C77F62">{escape(l1)} {escape(l2)} · sample {n}</text>
</svg>
"""

for slug, l1, l2, col in ITEMS:
    d = ROOT / slug
    d.mkdir(parents=True, exist_ok=True)
    (d / "cover-placeholder.svg").write_text(cover(slug, l1, l2, col))
    for n in (1, 2):
        (d / f"preview-placeholder-{n}.svg").write_text(preview(slug, l1, l2, col, n))
print("done")

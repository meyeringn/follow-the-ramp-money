"""Builds js/map-data.js: where the City's curb ramp lists say ramps were built, by Council district.

Run:  pip install pdfplumber shapely   (and poppler-utils for pdftotext)
      python3 -I scripts/map/build_ramp_map.py
Then: node scripts/build-csv.js && npm test

What it does, in order:
1. Downloads the City's yearly lists of built ramps (FY24, FY25, FY26) from phila.gov.
2. Reads every intersection and counts the ramp IDs the list gives for it.
3. Finds each intersection where two streets meet in the City's street centerline layer.
4. Places each point in a City Council district (2024 boundaries). A point on a district
   line (within about 25 m) is listed with every district it touches.
5. Writes simplified district outlines and every point to js/map-data.js.

It never edits js/data.js. A person reviews the output before committing it.
"""
import collections
import datetime
import difflib
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request

import pdfplumber
from shapely.geometry import Point, shape

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
ARCGIS = "https://services.arcgis.com/fLeGjb7u4uXqeF9q/arcgis/rest/services/"
LISTS = [
    ("FY24", "https://www.phila.gov/media/20260415142917/ADA-Ramp-Status-Report-FY24-Constructed-or-Upgraded-ADA-Ramps-Deemed_Remediated.pdf", "table"),
    ("FY25", "https://www.phila.gov/media/20261207153411/2025-curb-ramps-installed-upgraded-paving-dates.pdf", "table"),
    ("FY26", "https://www.phila.gov/media/20261209151009/FY26-law-accepted-ADA-curb-ramps.pdf", "bullets"),
]
SOURCES = {
    "centerlines": "https://opendataphilly.org/datasets/street-centerlines/",
    "districts": "https://opendataphilly.org/datasets/city-council-districts/",
}
TMP = tempfile.mkdtemp(prefix="ramp-map-")


def fetch(url, dest=None):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=180) as r:
        body = r.read()
    if dest:
        with open(dest, "wb") as fh:
            fh.write(body)
    return body


def arcgis(layer, params):
    q = urllib.parse.urlencode(dict(params, f="json"))
    return json.loads(fetch(ARCGIS + layer + "/FeatureServer/0/query?" + q))


# ---------- 1-2. Read the lists ----------
def count_ids(cell):
    cell = cell.replace("- ", "-")
    return len([t for t in re.split(r"[,\s]+", cell) if re.search(r"\d", t)])


def read_table_list(path):
    rows = []
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            for table in page.extract_tables():
                for r in table:
                    r = [(c or "").replace("\n", " ").strip() for c in r]
                    if not r or not re.search(r"&| AND ", r[0]):
                        continue
                    n = 0
                    for c in r[1:]:
                        if re.search(r"\d", c) and not re.search(r"[/:]", c) and re.fullmatch(r"[\d ,\-]+", c):
                            n = count_ids(c)
                            break
                    rows.append((re.sub(r"\s+", " ", r[0]), n))
    return rows


def read_bullet_list(path):
    txt = subprocess.run(["pdftotext", "-layout", path, "-"], capture_output=True, text=True, check=True).stdout
    txt = re.sub(r"\n\s+(?!•)", " ", txt)
    pat = r"•\s+([^;•\n]+?&[^;•\n]+?); SR:.*?# of\s+Ramp\(s\):\s*(\d+)"
    return [(re.sub(r"\s+", " ", m.group(1)).strip(), int(m.group(2))) for m in re.finditer(pat, txt, re.S)]


def stated_total(path):
    txt = subprocess.run(["pdftotext", "-layout", path, "-"], capture_output=True, text=True, check=True).stdout
    m = re.search(r"TOTAL RAMPS FOR FY ?\d{4}: *(\d+)", txt)
    if m:
        return int(m.group(1))
    return sum(int(x) for x in re.findall(r"Total number of ramps on this (?:Work Order|Project): *(\d+)", txt))


# ---------- 3. Street intersections ----------
TYPES = {"ST", "AVE", "RD", "LN", "PL", "DR", "BLVD", "PKWY", "TER", "WAY", "CT", "PIKE", "WALK", "CIR", "ALY", "SQ", "HWY", "PLZ", "ROW", "EXPY", "RAMP", "CRES", "MALL"}
SPELLING = {"MONTOGERY": "MONTGOMERY", "SCATTERGOOOD": "SCATTERGOOD", "CEMETARY": "CEMETERY", "PICKERIN": "PICKERING"}
WORDS = {"AVENUE": "AVE", "STREET": "ST", "ROAD": "RD", "LANE": "LN", "PLACE": "PL", "DRIVE": "DR", "BOULEVARD": "BLVD", "PARKWAY": "PKWY", "SAINT": "ST"}


def load_streets():
    feats = []
    for off in range(0, 60000, 2000):
        page = arcgis("Street_Centerline", {"where": "1=1", "outFields": "pre_dir,st_name,st_type,fnode_,tnode_", "outSR": 4326, "resultOffset": off, "resultRecordCount": 2000, "orderByFields": "objectid"})["features"]
        feats += page
        if len(page) < 2000:
            break
    node, full, named, base = {}, collections.defaultdict(set), collections.defaultdict(set), collections.defaultdict(set)
    for f in feats:
        a, paths = f["attributes"], f["geometry"]["paths"]
        node[a["fnode_"]], node[a["tnode_"]] = paths[0][0], paths[-1][-1]
        pre, nm, ty = [(a[k] or "").strip() for k in ("pre_dir", "st_name", "st_type")]
        if not nm:
            continue
        ns = {a["fnode_"], a["tnode_"]}
        full[" ".join(x for x in (pre, nm, ty) if x)] |= ns
        named[" ".join(x for x in (nm, ty) if x)] |= ns
        base[nm] |= ns
    return node, full, named, base


def norm(s):
    w = s.upper().replace(".", "").split()
    return " ".join(WORDS.get(SPELLING.get(x, x), SPELLING.get(x, x)) for x in w)


def candidates(s, idx):
    _, full, named, base = idx
    s = norm(s)
    out = [full[s]] if s in full else []
    w = s.split()
    s2 = " ".join(w[1:]) if w and w[0] in ("N", "S", "E", "W") else s
    if s2 in named:
        out.append(named[s2])
    w2 = s2.split()
    b = " ".join(w2[:-1]) if len(w2) > 1 and w2[-1] in TYPES else s2
    if b in base:
        out.append(base[b])
    if not out:
        m = difflib.get_close_matches(b, base.keys(), n=1, cutoff=0.85)
        if m:
            out.append(base[m[0]])
    return out


def locate(name, idx):
    node = idx[0]
    parts = [p for p in re.split(r"\s*&\s*|\s+AND\s+", name) if p.strip()]
    if len(parts) < 2:
        return None
    a_sets = [c for alt in parts[0].split("/") if alt.strip() for c in candidates(alt, idx)]
    b_sets = [c for alt in parts[1].split("/") if alt.strip() for c in candidates(alt, idx)]
    for a in a_sets:
        for b in b_sets:
            common = a & b
            if common:
                pts = [node[n] for n in common]
                return (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))
    return None


# ---------- 4-5. Districts, projection, output ----------
def main():
    idx = load_streets()
    gj = json.loads(fetch(ARCGIS + "Council_Districts_2024/FeatureServer/0/query?" + urllib.parse.urlencode({"where": "1=1", "outFields": "district", "outSR": 4326, "f": "geojson"})))
    districts = sorted(((int(f["properties"]["district"]), shape(f["geometry"])) for f in gj["features"]), key=lambda t: t[0])

    minx = min(g.bounds[0] for _, g in districts); maxx = max(g.bounds[2] for _, g in districts)
    miny = min(g.bounds[1] for _, g in districts); maxy = max(g.bounds[3] for _, g in districts)
    kx = 0.7660  # cos(40 degrees): keeps Philadelphia's shape true at this latitude
    W = 600.0
    scale = W / ((maxx - minx) * kx)
    H = round((maxy - miny) * scale, 1)

    def xy(lon, lat):
        return round((lon - minx) * kx * scale, 1), round((maxy - lat) * scale, 1)

    def path(geom):
        polys = list(geom.geoms) if geom.geom_type == "MultiPolygon" else [geom]
        d = []
        for p in polys:
            ring = p.simplify(0.0004).exterior.coords
            pts = [xy(*c) for c in ring]
            d.append("M" + "L".join("%g %g" % q for q in pts[:-1]) + "Z")
        return "".join(d)

    out_d = []
    for num, g in districts:
        lp = g.representative_point() if not g.contains(g.centroid) else g.centroid
        lx, ly = xy(lp.x, lp.y)
        out_d.append({"d": num, "path": path(g), "lx": lx, "ly": ly})

    years, points = [], []
    for fy, url, kind in LISTS:
        pdf = os.path.join(TMP, fy + ".pdf")
        fetch(url, pdf)
        rows = read_table_list(pdf) if kind == "table" else read_bullet_list(pdf)
        listed = sum(n for _, n in rows)
        for name, n in rows:
            pt = locate(name, idx)
            dist = None
            if pt:
                p = Point(pt)
                # An intersection on a district line touches both districts; keep every district within about 25 m.
                near = sorted(((g.distance(p), num) for num, g in districts))
                dist = [num for gap, num in near if gap < 0.00025] or ([near[0][1]] if near[0][0] < 0.002 else None)
            if dist is None:
                points.append([fy, name, n, None, None, None, None, None])
            else:
                x, y = xy(*pt)
                points.append([fy, name, n, dist, x, y, round(pt[0], 6), round(pt[1], 6)])
        years.append({"fy": fy, "source": url, "statedTotal": stated_total(pdf), "listedIds": listed})
        print(fy, "intersections", len(rows), "ramp IDs", listed, file=sys.stderr)

    data = {
        "built": datetime.date.today().isoformat(),
        "width": W, "height": H,
        "sources": SOURCES,
        "years": years,
        "districts": out_d,
        "points": points,
    }
    js = ("/* Follow the Ramp Money: where the City's curb ramp lists say ramps were built.\n"
          "   GENERATED by scripts/map/build_ramp_map.py. Don't hand-edit; rerun the script.\n"
          "   points: [fy, intersection as the City wrote it, ramp IDs listed, Council district(s), x, y, longitude, latitude]\n"
          "   Browser: window.FRM_MAP. Node: require(\"./map-data.js\"). */\n"
          "(function (root) {\n  \"use strict\";\n  var MAP = " + json.dumps(data, separators=(",", ":")) + ";\n"
          "  root.FRM_MAP = MAP;\n  if (typeof module !== \"undefined\" && module.exports) module.exports = MAP;\n"
          "})(typeof window !== \"undefined\" ? window : globalThis);\n")
    with open(os.path.join(ROOT, "js", "map-data.js"), "w") as fh:
        fh.write(js)
    print("wrote js/map-data.js", len(js), "bytes", file=sys.stderr)


if __name__ == "__main__":
    main()

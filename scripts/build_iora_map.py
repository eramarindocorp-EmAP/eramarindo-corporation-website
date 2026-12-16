#!/usr/bin/env python3
"""Build an Indian Ocean regional SVG map from Natural Earth 1:50m land GeoJSON.

The output is a conceptual geographic context map, not a nautical chart.
Only Python's standard library is required.
"""
from __future__ import annotations
import json
import math
import sys
from pathlib import Path

LON_MIN, LON_MAX = 25.0, 135.0
LAT_MIN, LAT_MAX = -42.0, 32.0
WIDTH, HEIGHT = 1440, 1000
PX, PY, PW, PH = 70.0, 72.0, 1300.0, 877.0
OUTLINE = "#8fa8b8"
LAND = "#29465d"

def project(lon: float, lat: float) -> tuple[float, float]:
    x = PX + ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * PW
    y = PY + ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * PH
    return x, y

def ring_path(ring: list[list[float]]) -> str:
    parts: list[str] = []
    first = True
    for point in ring:
        if len(point) < 2:
            continue
        lon, lat = float(point[0]), float(point[1])
        x, y = project(lon, lat)
        parts.append(("M" if first else "L") + f"{x:.1f},{y:.1f}")
        first = False
    return (" ".join(parts) + " Z") if parts else ""

def polygon_paths(geometry: dict) -> list[str]:
    kind = geometry.get("type")
    coordinates = geometry.get("coordinates", [])
    polygons = [coordinates] if kind == "Polygon" else coordinates if kind == "MultiPolygon" else []
    result: list[str] = []
    for polygon in polygons:
        if not polygon:
            continue
        outer = polygon[0]
        if not outer:
            continue
        xs = [float(p[0]) for p in outer if len(p) >= 2]
        ys = [float(p[1]) for p in outer if len(p) >= 2]
        if not xs or max(xs) < LON_MIN or min(xs) > LON_MAX or max(ys) < LAT_MIN or min(ys) > LAT_MAX:
            continue
        # Keep all rings so interior lakes are cut out using even-odd fill.
        d = " ".join(ring_path(ring) for ring in polygon if ring)
        if d.strip():
            result.append(d)
    return result

def label(x: float, y: float, text: str, anchor: str = "start") -> str:
    width = max(72, len(text) * 8.1 + 22)
    if anchor == "end":
        bx = x - width
        tx = x - 10
    elif anchor == "middle":
        bx = x - width / 2
        tx = x
    else:
        bx = x
        tx = x + 10
    by = y - 19
    safe = (text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))
    return (
        f'<g class="place-label"><rect x="{bx:.1f}" y="{by:.1f}" width="{width:.1f}" height="31" rx="6" '
        f'fill="#071727" fill-opacity=".94" stroke="#597386" stroke-opacity=".8"/>'
        f'<text x="{tx:.1f}" y="{y+2:.1f}" text-anchor="{anchor}" fill="#f4e6c8" '
        f'font-family="Arial,sans-serif" font-size="15" font-weight="700" letter-spacing=".5">{safe}</text></g>'
    )

def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit("Usage: build_iora_map.py <natural-earth-land.geojson> <output.svg>")
    data_path, output_path = map(Path, sys.argv[1:])
    geo = json.loads(data_path.read_text(encoding="utf-8"))
    land_parts: list[str] = []
    for feature in geo.get("features", []):
        geometry = feature.get("geometry") or {}
        land_parts.extend(polygon_paths(geometry))
    if len(land_parts) < 10:
        raise SystemExit("Natural Earth data did not provide enough land polygons.")

    pieces: list[str] = []
    pieces.append(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" role="img" aria-labelledby="map-title map-desc">
<title id="map-title">Eramarindo Indian Ocean regional cooperation map</title>
<desc id="map-desc">Geographic context map of the Indian Ocean generated from Natural Earth 1:50m land boundaries. Proposed assessment nodes are shown at India, Oman, the United Arab Emirates, Kenya, Tanzania, South Africa and Indonesia. Dashed lines are conceptual connections only; they are not approved shipping routes or navigational information.</desc>
<defs>
 <linearGradient id="ocean" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#071829"/><stop offset=".58" stop-color="#0b2941"/><stop offset="1" stop-color="#0d3447"/></linearGradient>
 <linearGradient id="land" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#45647a"/><stop offset="1" stop-color="#29465d"/></linearGradient>
 <radialGradient id="oceanGlow"><stop stop-color="#1b5667" stop-opacity=".26"/><stop offset="1" stop-color="#1b5667" stop-opacity="0"/></radialGradient>
 <filter id="nodeGlow" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <clipPath id="mapClip"><rect x="{PX}" y="{PY}" width="{PW}" height="{PH}" rx="12"/></clipPath>
</defs>
<rect width="100%" height="100%" fill="#061322"/>
<rect x="{PX}" y="{PY}" width="{PW}" height="{PH}" rx="12" fill="url(#ocean)" stroke="#557287" stroke-opacity=".8"/>
<ellipse cx="760" cy="510" rx="520" ry="400" fill="url(#oceanGlow)"/>
<g clip-path="url(#mapClip)">
''')
    # Graticule, labelled in geographic coordinates.
    for lat in (-40, -20, 0, 20):
        x1, y = project(LON_MIN, lat)
        x2, _ = project(LON_MAX, lat)
        pieces.append(f'<path d="M{x1:.1f},{y:.1f}H{x2:.1f}" stroke="#7191a5" stroke-opacity=".22" stroke-width="1" stroke-dasharray="4 10"/>')
    for lon in (40, 60, 80, 100, 120):
        x, y1 = project(lon, LAT_MAX)
        _, y2 = project(lon, LAT_MIN)
        pieces.append(f'<path d="M{x:.1f},{y1:.1f}V{y2:.1f}" stroke="#7191a5" stroke-opacity=".19" stroke-width="1" stroke-dasharray="4 10"/>')
    # Natural Earth polygons: this is the real geographic basemap, not hand-drawn shapes.
    pieces.append('<g fill="url(#land)" stroke="#91a9b8" stroke-width="1.2" stroke-linejoin="round" fill-rule="evenodd">')
    for d in land_parts:
        pieces.append(f'<path d="{d}"/>')
    pieces.append('</g>')

    # Geographic sea labels, deliberately subtle and away from assessment nodes.
    seas = [
        (505, 350, "ARABIAN SEA", 21),
        (835, 340, "BAY OF BENGAL", 19),
        (725, 690, "INDIAN OCEAN", 34),
        (1130, 335, "JAVA SEA", 18),
    ]
    for x, y, text, size in seas:
        pieces.append(f'<text x="{x}" y="{y}" fill="#9cc6d1" fill-opacity=".43" font-family="Georgia,serif" font-style="italic" font-size="{size}" letter-spacing="3" text-anchor="middle">{text}</text>')

    nodes = {
        "INDIA": (72.8777, 19.0760, -18, -24, "end"),
        "OMAN": (58.4059, 23.5880, -16, -36, "end"),
        "UAE": (55.2708, 25.2048, -14, 36, "end"),
        "KENYA": (39.6682, -4.0435, -18, -28, "end"),
        "TANZANIA": (39.2083, -6.7924, 18, 42, "start"),
        "SOUTH AFRICA": (31.0218, -29.8587, 18, 4, "start"),
        "INDONESIA": (106.8456, -6.2088, 22, 18, "start"),
    }
    projected = {name: project(lon, lat) for name, (lon, lat, *_rest) in nodes.items()}

    # Dotted conceptual cooperation links are not shipping corridors.
    links = [
        ("INDONESIA", "INDIA", -105),
        ("INDONESIA", "OMAN", -150),
        ("INDONESIA", "UAE", -180),
        ("INDONESIA", "KENYA", 74),
        ("INDONESIA", "TANZANIA", 110),
        ("INDONESIA", "SOUTH AFRICA", 150),
    ]
    pieces.append('<g fill="none" stroke="#58c5cf" stroke-width="3" stroke-dasharray="8 10" stroke-linecap="round" opacity=".78">')
    for a, b, lift in links:
        x1, y1 = projected[a]
        x2, y2 = projected[b]
        cx = (x1 + x2) / 2
        cy = (y1 + y2) / 2 + lift
        pieces.append(f'<path d="M{x1:.1f},{y1:.1f} Q{cx:.1f},{cy:.1f} {x2:.1f},{y2:.1f}"/>')
    pieces.append('</g>')

    # Place nodes and labels with intentional offsets to prevent Gulf and East Africa collisions.
    for name, (lon, lat, dx, dy, anchor) in nodes.items():
        x, y = projected[name]
        pieces.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="18" fill="#e5c987" opacity=".12" filter="url(#nodeGlow)"/>')
        pieces.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="7.5" fill="#e6cb8e" stroke="#fff2d2" stroke-width="2"/>')
        tx, ty = x + dx, y + dy
        pieces.append(f'<path d="M{x:.1f},{y:.1f}L{tx:.1f},{ty:.1f}" stroke="#e5c987" stroke-opacity=".7" stroke-width="1.2"/>')
        pieces.append(label(tx, ty, name, anchor))

    pieces.append('</g>')  # map clip
    pieces.append(f'''
<g font-family="Arial,sans-serif">
 <text x="70" y="34" fill="#e9d5a7" font-size="17" font-weight="700" letter-spacing="2.8">ERAMARINDO · INDIAN OCEAN COOPERATION</text>
 <text x="70" y="58" fill="#9fb4c3" font-size="13" letter-spacing="1.4">NATURAL EARTH 1:50m GEOGRAPHIC BASEMAP · CONCEPTUAL ASSESSMENT NODES</text>
 <g transform="translate(785 970)">
  <circle cx="8" cy="0" r="7" fill="#e6cb8e" stroke="#fff2d2" stroke-width="1.5"/>
  <text x="24" y="5" fill="#c8d6df" font-size="13">Proposed assessment node</text>
  <path d="M245 0H290" stroke="#58c5cf" stroke-width="3" stroke-dasharray="8 8"/>
  <text x="302" y="5" fill="#c8d6df" font-size="13">Illustrative cooperation link</text>
 </g>
 <text x="70" y="970" fill="#9fb4c3" font-size="12" letter-spacing=".4">CONCEPTUAL ONLY · NOT A NAUTICAL CHART · NO APPROVED ROUTES OR PARTNERSHIPS IMPLIED</text>
</g>
</svg>''')
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text("\n".join(pieces), encoding="utf-8")
    print(f"Generated {output_path} ({output_path.stat().st_size:,} bytes; {len(land_parts)} land polygons)")

if __name__ == "__main__":
    main()

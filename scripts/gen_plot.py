"""Builds the hero plot geometry from the real data of both master's projects.

Inputs (read-only): Proyecto-3 provinces + viability scores, Rutia demo routes.
Output: a JS module with projected, simplified SVG path data.
"""
import json, math, sys

BUILD = sys.argv[2] if len(sys.argv) > 2 else 'E:/Personal/GitHub/_build'  # Proyecto-1 and Proyecto-3 builds
OUT = sys.argv[1] if len(sys.argv) > 1 else 'src/data/plotGeometry.js'

LON_MIN, LON_MAX, LAT_MIN, LAT_MAX = -11.2, 4.8, 35.6, 44.1
K = math.cos(math.radians(40))
S = 100
W = round((LON_MAX - LON_MIN) * K * S)
H = round((LAT_MAX - LAT_MIN) * S)


def proj(lon, lat):
    return ((lon - LON_MIN) * K * S, (LAT_MAX - lat) * S)


def dp(pts, tol):
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = pts[a]; bx, by = pts[b]
        dx, dy = bx - ax, by - ay
        norm = math.hypot(dx, dy) or 1e-9
        best, idx = 0, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            d = abs(dy * px - dx * py + bx * ay - by * ax) / norm if norm > 1e-9 else math.hypot(px - ax, py - ay)
            if d > best:
                best, idx = d, i
        if best > tol and idx > 0:
            keep[idx] = True
            stack += [(a, idx), (idx, b)]
    return [p for p, k in zip(pts, keep) if k]


def num(v):
    return str(round(v))


def path(pts, close):
    out, last = [], None
    for x, y in pts:
        cur = (num(x), num(y))
        if cur != last:
            out.append(cur)
            last = cur
    if len(out) < 2:
        return ''
    d = f'M{out[0][0]} {out[0][1]}L' + ' '.join(f'{x} {y}' for x, y in out[1:])
    return d + ('Z' if close else '')


def rings_of(geom):
    if geom['type'] == 'Polygon':
        return [geom['coordinates'][0]]
    return [poly[0] for poly in geom['coordinates']]


def ring_path(ring, tol, min_extent=2.5):
    pts = [proj(lon, lat) for lon, lat in ring]
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    if max(xs) - min(xs) < min_extent and max(ys) - min(ys) < min_extent:
        return ''
    return path(dp(pts, tol), True)


def decode(s, prec=6):
    idx = lat = lon = 0
    f = 10 ** prec
    coords = []
    while idx < len(s):
        vals = []
        for _ in range(2):
            shift = result = 0
            while True:
                b = ord(s[idx]) - 63
                idx += 1
                result |= (b & 0x1F) << shift
                shift += 5
                if b < 0x20:
                    break
            vals.append(~(result >> 1) if result & 1 else result >> 1)
        lon += vals[0]; lat += vals[1]  # this demo encodes lon first
        coords.append((lon / f, lat / f))
    return coords


# --- CPD (Proyecto 3): provinces and site scores
prov = json.load(open(f'{BUILD}/p3-pages/frontend/dist/data/provincias.geojson', encoding='utf-8'))
viab = json.load(open(f'{BUILD}/p3-pages/frontend/dist/data/viabilidad.json', encoding='utf-8'))
munis = viab['municipios']
viable_provinces = {m['provincia_codigo'] for m in munis if m['estado'] == 'Viable'}

provinces = []
for feat in prov['features']:
    code = feat['properties']['codigo']
    if code in ('35', '38'):  # Canarias sit in the inset position on Spanish maps
        continue
    parts = [ring_path(r, 1.7) for r in rings_of(feat['geometry'])]
    d = ''.join(p for p in parts if p)
    if d:
        provinces.append({'code': code, 'd': d, 'viable': code in viable_provinces})

ctx = json.load(open(f'{BUILD}/p3-pages/frontend/dist/data/contexto.geojson', encoding='utf-8'))
context = []
for feat in ctx['features']:
    d = ''.join(ring_path(r, 2.4) for r in rings_of(feat['geometry']))
    context.append({'code': feat['properties']['CNTR_CODE'], 'd': d})

state_code = {'Viable': 'v', 'Viable con condiciones': 'c', 'No viable': 'n'}
sites = []
for m in sorted(munis, key=lambda m: m['ranking']):
    x, y = proj(m['lon'], m['lat'])
    sites.append({
        'rank': m['ranking'], 'name': m['municipio'], 'score': m['score_global'],
        'state': state_code.get(m['estado'], 'n'), 'x': round(x, 1), 'y': round(y, 1),
    })

# --- Rutia (Proyecto 1): every outbound route from the Mataró base
routes = []
depot = None
for i in range(1, 100):
    try:
        r = json.load(open(f'{BUILD}/rutia-pages/dist/demo-api/rutas/R-{i:02d}.json', encoding='utf-8'))
    except FileNotFoundError:
        break
    pts = [proj(lon, lat) for lon, lat in decode(r['geometria']['$p6'])]
    routes.append({'id': r['id'], 'km': round(r['km']), 'd': path(dp(pts, 2.2), False)})
    if depot is None:
        base = next(p for p in r['paradas'] if p.get('tipo') == 'base')
        depot = dict(zip(('x', 'y'), (round(v, 1) for v in proj(*base['at']))))
        depot['lon'], depot['lat'] = base['at']

routes.sort(key=lambda r: r['km'])

graticule = {
    'lon': [{'value': v, 'x': round(proj(v, LAT_MAX)[0], 1)} for v in range(-10, 5, 2)],
    'lat': [{'value': v, 'y': round(proj(LON_MIN, v)[1], 1)} for v in range(36, 44, 2)],
}

# 100 km along the 40th parallel
km100 = round(100 / (111.32 * K) * K * S, 1)

data = {
    'width': W, 'height': H,
    'bounds': {'lonMin': LON_MIN, 'lonMax': LON_MAX, 'latMin': LAT_MIN, 'latMax': LAT_MAX, 'k': round(K, 6), 'scale': S},
    'km100': km100,
    'graticule': graticule,
    'context': context,
    'provinces': provinces,
    'routes': routes,
    'sites': sites,
    'depot': depot,
    'stats': {
        'routes': len(routes),
        'routeKm': round(sum(r['km'] for r in routes)),
        'sites': len(sites),
        'viableSites': sum(1 for s in sites if s['state'] == 'v'),
        'provinces': len(viab['provincias']),
    },
}

header = ('// Generated from the real data of both master\'s projects: Rutia demo routes\n'
          '// (Proyecto-1) and the CPD viability scores (Proyecto-3). Equirectangular\n'
          '// projection scaled by cos(40°); one unit is 0.01° of latitude.\n')
js = header + 'export const PLOT = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(OUT, 'w', encoding='utf-8', newline='\n').write(js)
print('wrote', OUT, len(js.encode('utf-8')), 'bytes', W, 'x', H, data['stats'])

#!/usr/bin/env python3
"""Turn an Overpass dump (raw.json, see q.txt) into public/data/world.json: local metres, x east, z south."""
import json, math, hashlib, os, sys

LAT0, LON0 = 40.42728, -86.91407  # Purdue Bell Tower
KX = math.cos(math.radians(LAT0)) * 111320.0
KZ = 110574.0

def xz(lat, lon):
    return ((lon - LON0) * KX, -(lat - LAT0) * KZ)

def flat(geom):
    out = []
    for g in geom:
        x, z = xz(g['lat'], g['lon'])
        out += [round(x * 10), round(z * 10)]
    return out

def area(p):
    a = 0
    n = len(p) // 2
    for i in range(n):
        j = (i + 1) % n
        a += p[2*i] * p[2*j+1] - p[2*j] * p[2*i+1]
    return abs(a) / 200.0  # dm^2 -> m^2

def rnd(key):
    return int(hashlib.md5(str(key).encode()).hexdigest()[:8], 16) / 0xffffffff

HEIGHTS = {  # metres, landmark overrides
    'Purdue Bell Tower': 0, 'Hovde Hall': 22, 'Elliott Hall': 30, 'Mackey Arena': 22, 'Wilmeth': 24,
    'Mathematical Sciences': 34, 'Beering': 34, 'Young Hall': 38, 'Earhart': 30, 'Shreve': 30, 'Harrison Hall': 30,
    'McCutcheon': 30, 'Tarkington': 26, 'Wiley (': 26, 'Owen': 22, 'Hillenbrand': 34, 'First Street Towers': 22,
    'Purdue Student Union': 20, 'Union Club': 24, 'Stewart Center': 20, 'Lawson': 18, 'Armstrong Hall': 16.5,
    'Hawkins': 30, 'Honors College': 22, 'Meredith': 20, 'Windsor': 16, 'Cary Quadrangle': 18, 'Lambert': 20,
    'Recreational Sports': 18, 'Krannert': 30, 'Rawls': 22, 'Parking Garage': 14, 'Garage': 12, 'Physics': 20,
    'Hall of Data Science': 22, 'Rise on Chauncey': 50, 'hub': 36, 'Hub': 36, 'Verve': 24, 'Aspire': 18,
    'Frieda Parker': 22, 'Winifred Parker': 22, 'Griffin': 22, 'Stadium': 18,
}

def height(t, a, key):
    for k in ('height', 'building:height'):
        if k in t:
            try: return float(t[k].split()[0])
            except ValueError: pass
    if 'building:levels' in t:
        try: return float(t['building:levels']) * 4.0 + 2
        except ValueError: pass
    n = t.get('name', '')
    for k, h in HEIGHTS.items():
        if k in n: return h
    b = t['building']
    r = rnd(key)
    if b in ('house', 'detached', 'residential'): return 5.5 + r * 2.5
    if b in ('garage', 'shed', 'roof'): return 3.2
    if b in ('apartments',): return 11 + r * 6
    if b in ('dormitory',): return 16 + r * 8
    if b in ('university', 'school'):
        return (10 if a < 600 else 15 if a < 2500 else 18) + r * 5
    if a < 60: return 3.5
    if a < 220: return 6 + r * 2
    return 9 + r * 6

def kind(t, a):
    b = t['building']
    if b in ('house', 'detached', 'residential', 'garage', 'shed') or (b == 'yes' and a < 260 and 'name' not in t): return 1
    if b in ('apartments', 'commercial', 'retail', 'parking') or 'Garage' in t.get('name', ''): return 2
    return 0

ROAD_W = {'primary': 13, 'primary_link': 7, 'secondary': 11, 'secondary_link': 7, 'tertiary': 9, 'tertiary_link': 6,
          'residential': 7.5, 'unclassified': 7.5, 'service': 4.5, 'track': 3, 'pedestrian': 6,
          'footway': 2.4, 'path': 1.8, 'cycleway': 2.6, 'steps': 2.4}
ROAD_K = {'footway': 1, 'path': 1, 'pedestrian': 1, 'steps': 1, 'cycleway': 2}

def area_kind(t):
    lu, le, na, am = t.get('landuse'), t.get('leisure'), t.get('natural'), t.get('amenity')
    if na == 'water' or le == 'swimming_pool': return 'water'
    if le == 'pitch': return 'pitch'
    if le == 'track': return 'track'
    if am == 'parking': return 'parking'
    if na == 'sand': return 'sand'
    if na in ('wood',) or lu == 'forest': return 'wood'
    if na == 'scrub' or le == 'garden': return 'scrub'
    if lu in ('grass', 'meadow', 'recreation_ground', 'village_green') or le in ('park', 'golf_course', 'playground') or na in ('grassland', 'heath'): return 'grass'
    return None

def main():
    here = os.path.dirname(os.path.abspath(__file__))
    els = json.load(open(os.path.join(here, 'raw.json')))['elements']
    B, R, A, T, P = [], [], [], [], []
    stadium = None
    for e in els:
        t = e.get('tags', {})
        if e['type'] == 'node':
            x, z = xz(e['lat'], e['lon'])
            if t.get('natural') == 'tree': T += [round(x * 10), round(z * 10)]
            elif t.get('name') and (t.get('tourism') == 'artwork' or t.get('amenity') == 'fountain'):
                P.append({'n': t['name'], 'x': round(x, 1), 'z': round(z, 1), 'k': 'fountain' if t.get('amenity') == 'fountain' else 'art'})
            continue
        if 'building' in t and t.get('building') != 'no':
            rings, holes = [], []
            if e['type'] == 'way':
                rings = [flat(e['geometry'])]
            else:
                for m in e['members']:
                    if m['type'] != 'way' or 'geometry' not in m: continue
                    g = flat(m['geometry'])
                    if g[:2] != g[-2:]: continue
                    (holes if m['role'] == 'inner' else rings).append(g)
            for i, r in enumerate(rings):
                if r[:2] == r[-2:]: r = r[:-2]
                if len(r) < 6: continue
                a = area(r)
                if a < 8: continue
                b = {'p': r, 'h': round(height(t, a, e['id']), 1), 'k': kind(t, a)}
                if 'name' in t: b['n'] = t['name']
                if i == 0 and holes: b['i'] = [h[:-2] for h in holes]
                B.append(b)
            continue
        if e['type'] != 'way' or 'geometry' not in e: continue
        if t.get('name', '').startswith('Ross') and t.get('leisure') == 'stadium':
            stadium = flat(e['geometry'])[:-2]
            continue
        hw = t.get('highway')
        if hw in ROAD_W and t.get('tunnel') != 'yes' and t.get('indoor') != 'yes' and t.get('area') != 'yes':
            w = ROAD_W[hw]
            if 'lanes' in t and hw not in ROAD_K:
                try: w = max(w, float(t['lanes']) * 3.4 + 1)
                except ValueError: pass
            r = {'p': flat(e['geometry']), 'w': w, 'k': ROAD_K.get(hw, 0)}
            if hw == 'steps': r['s'] = 1
            if 'name' in t and hw not in ROAD_K: r['n'] = t['name']
            R.append(r)
            continue
        if t.get('railway') == 'rail':
            R.append({'p': flat(e['geometry']), 'w': 3, 'k': 3}); continue
        k = area_kind(t)
        g = flat(e['geometry'])
        if k and g[:2] == g[-2:] and len(g) >= 8:
            a = {'p': g[:-2], 'k': k}
            if 'name' in t: a['n'] = t['name']
            A.append(a)
    A.sort(key=lambda a: -area(a['p']))  # big ones first so small ones draw over them
    world = {'origin': [LAT0, LON0], 'buildings': B, 'roads': R, 'areas': A, 'trees': T, 'pois': P, 'stadium': stadium}
    out = os.path.join(here, '..', 'public', 'data', 'world.json')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    json.dump(world, open(out, 'w'), separators=(',', ':'))
    print(len(B), 'buildings', len(R), 'roads', len(A), 'areas', len(T) // 2, 'trees', len(P), 'pois', os.path.getsize(out) // 1024, 'kB')

main()

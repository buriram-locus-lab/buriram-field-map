"""Rebuild the field-map DATA with Nang Rong as a fifth study district.
Geometry: GeoThai/boundaries (DOPA codes, 2022 lines), simplified with mapshaper (25 %, shared arcs) and
projected with the page's own GEO transform, so locate-me and the old label points keep working.
Population: DOPA monthly age file 7_31_6812 (Dec 2568), same method as the four districts (checked:
ต.ในเมือง/ทน.บุรีรัมย์ 17,521 and ต.ดงพลอง 5,450 reproduce exactly)."""
import json, math, re, sys
HTML = '/home/claude/buriram-field-map/field/index.html'
s = open(HTML, encoding='utf-8').read()
i = s.index('const DATA = ') + len('const DATA = ')
D, end = json.JSONDecoder().raw_decode(s[i:])
GEO = dict(x=[1406.6052057212266, -0.009352912284957377, -144674.52415732198], y=[-0.033753189493642866, -1456.7372719932532, 22542.90887851285])
xy = lambda lon, lat: (GEO['x'][0]*lon + GEO['x'][1]*lat + GEO['x'][2], GEO['y'][0]*lon + GEO['y'][1]*lat + GEO['y'][2])

def path(geom):
    polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
    out = []
    for p in polys:
        for ring in p:
            pts = [xy(*c) for c in ring]
            if pts[0] == pts[-1]: pts = pts[:-1]
            q = []
            for x, y in pts:
                t = f'{x:.1f},{y:.1f}'
                if not q or q[-1] != t: q.append(t)
            out.append('M' + 'L'.join(q) + 'Z')
    return ''.join(out)

T = json.load(open('/home/claude/nr/bur_tam_s.geojson'))['features']
TP = {f['properties']['code']: f['geometry']['coordinates'] for f in json.load(open('/home/claude/nr/bur_tam_pts.geojson'))['features']}
DS = json.load(open('/home/claude/nr/bur_dist_s.geojson'))['features']
DP = {f['properties']['district_code']: f['geometry']['coordinates'] for f in json.load(open('/home/claude/nr/bur_dist_pts.geojson'))['features']}
RAW = {f['properties']['code']: f for f in json.load(open('/home/claude/nr/bur_tam.geojson'))['features']}
tgeo = {f['properties']['code']: f for f in T}
DNAME = {f['properties']['code']: f['properties']['name_th'] for f in json.load(open('/home/claude/gh/GeoThai/boundaries/districts.geojson'))['features'] if f['properties']['province_code'] == '31'}

def km2(geom):   # spherical excess-free approximation: planar area in km at the ring's latitude
    polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
    tot = 0
    for p in polys:
        for k, ring in enumerate(p):
            a = 0
            for (x1, y1), (x2, y2) in zip(ring, ring[1:]):
                a += (x1 * y2 - x2 * y1)
            lat = sum(c[1] for c in ring) / len(ring)
            a = abs(a) / 2 * 111.32 * math.cos(math.radians(lat)) * 110.57
            tot += a if k == 0 else -a
    return round(tot, 1)

# ---- 1. redraw the 39 existing tambons from the same source as Nang Rong (shared borders line up) ----
for t in D['tambons']:
    t['d'] = path(tgeo[t['code']]['geometry'])

# ---- 2. Nang Rong tambons and LAOs ----
pop = json.load(open('/home/claude/nr/dopa_nr_6812.json'))['rows']
byT = {}
for rc, code, name, p4, adult in pop:
    byT.setdefault(code, []).append((rc, name, p4, adult))
TOWN = 'ทม.นางรอง'
NAMES = {'310401': 'นางรอง', '310403': 'สะเดา', '310405': 'ชุมแสง', '310406': 'หนองโบสถ์', '310408': 'หนองกง', '310413': 'ถนนหัก', '310414': 'หนองไทร',
         '310415': 'ก้านเหลือง', '310416': 'บ้านสิงห์', '310417': 'ลำไทรโยง', '310418': 'ทรัพย์พระยา', '310424': 'หนองยายพิมพ์', '310425': 'หัวถนน',
         '310426': 'ทุ่งแสงทอง', '310427': 'หนองโสน'}
TB = {'310426': 'ทต.ทุ่งแสงทอง', '310406': 'ทต.หนองโบสถ์'}   # th.wikipedia อำเภอนางรอง: 1 เทศบาลเมือง, 2 เทศบาลตำบล, 13 อบต.
kind = lambda n: 'nk' if n.startswith('ทน.') else 'mg' if n.startswith('ทม.') else 'tb' if n.startswith('ทต.') else 'ao'
c0 = [t for t in D['tambons'] if t['t'] == 'ในเมือง'][0]
lgus = {}
for code in sorted(NAMES):
    name = NAMES[code]; parts = []
    for rc, _, p4, adult in byT[code]:
        lg = TOWN if rc == '3198' else TB.get(code, 'อบต.' + name)
        if lg == 'อบต.ชุมแสง': lg = 'อบต.ชุมแสง (นางรอง)'   # อบต.ชุมแสง already exists in อ.สตึก (A28); LAO names must be unique
        parts.append((lg, p4, adult))
        L = lgus.setdefault(lg, {'n': lg, 'd': 'นางรอง', 'k': kind(lg), 'adult': 0, 'pop': [0, 0, 0, 0], 'parts': []})
        L['adult'] += adult; L['pop'] = [a + b for a, b in zip(L['pop'], p4)]
        L['parts'].append({'a': 'นางรอง', 't': name, 'adult': adult, 'pop': p4})
    parts.sort(key=lambda x: (0 if x[0] == TOWN else 1))
    lon, lat = TP[code]; lx, ly = xy(lon, lat)
    dx = (lon - c0['lon']) * 111.32 * math.cos(math.radians(15)); dy = (lat - c0['lat']) * 110.57
    D['tambons'].append({'a': 'นางรอง', 't': name, 'code': code, 'd': path(tgeo[code]['geometry']), 'lx': round(lx, 1), 'ly': round(ly, 1),
                         'lat': round(lat, 5), 'lon': round(lon, 5), 'km2': km2(RAW[code]['geometry']),
                         'parts': [{'l': lg, 'k': kind(lg), 'adult': a} for lg, _, a in parts], 'km': round(math.hypot(dx, dy), 1)})
TOWN_LL = (14.62833, 102.79333)   # en.wikipedia Nang Rong district coordinates (town centre)
order = [TOWN] + [TB[c] for c in ('310406', '310426')] + [('อบต.' + NAMES[c]) + (' (นางรอง)' if NAMES[c] == 'ชุมแสง' else '') for c in sorted(NAMES) if c not in TB]
for n in order:
    L = lgus[n]
    if n == TOWN: lat, lon = TOWN_LL
    else:
        lon, lat = TP[[c for c in NAMES if NAMES[c] == L['parts'][0]['t']][0]]
    L.update({'lat': round(lat, 5), 'lon': round(lon, 5)})
    D['lgus'].append(L)

# ---- 3. districts: the five study districts plus every Buriram district that touches one ----
study = {'3101': 'เมืองบุรีรัมย์', '3111': 'สตึก', '3121': 'บ้านด่าน', '3122': 'แคนดง', '3104': 'นางรอง'}
assert all(DNAME[k] == v for k, v in study.items()), [(k, DNAME[k]) for k in study]
def verts(f):
    g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    return {(round(c[0], 4), round(c[1], 4)) for p in polys for r in p for c in r}
V = {f['properties']['district_code']: verts(f) for f in DS}
old = {d['name']: d for d in D['districts']}
keep = set(study)
for k, v in V.items():
    if any(V[s] & v for s in study): keep.add(k)
keep |= {k for k, n in DNAME.items() if n in old}
newd = []
for f in DS:
    k = f['properties']['district_code']
    if k not in keep: continue
    n = DNAME[k]; o = old.get(n)
    lx, ly = xy(*DP[k])
    if o and not o.get('study') and n != 'นางรอง': lx, ly = o['lx'], o['ly']   # keep hand-placed context labels
    newd.append({'name': n, 'study': k in study, 'd': path(f['geometry']), 'lx': round(lx, 1), 'ly': round(ly, 1)})
D['districts'] = newd

# ---- 4. tambons with two LAOs in Nang Rong (no boundary line can be inferred, like ต.แคนดง) ----
D['split'] += [{'id': 'nangrong', 'a': 'นางรอง', 't': 'นางรอง', 'lgus': [TOWN, 'อบต.นางรอง'], 'ctx': [['นางรอง', 'ถนนหัก']], 'edge': ''},
               {'id': 'thanonhak', 'a': 'นางรอง', 't': 'ถนนหัก', 'lgus': [TOWN, 'อบต.ถนนหัก'], 'ctx': [['นางรอง', 'นางรอง']], 'edge': ''}]

out = json.dumps(D, ensure_ascii=False, separators=(',', ':'))
s2 = s[:i] + out + s[i + end:]
open(HTML, 'w', encoding='utf-8').write(s2)
json.dump({'lgus': [lgus[n] for n in order], 'tambons': [{'a': 'นางรอง', 't': NAMES[c]} for c in sorted(NAMES)]}, open('/home/claude/nr/nr_lists.json', 'w'), ensure_ascii=False, indent=1)
print('tambons', len(D['tambons']), 'lgus', len(D['lgus']), 'districts', [(d['name'], d['study']) for d in D['districts']])
print('NR adults', sum(lgus[n]['adult'] for n in order), [(n, lgus[n]['adult']) for n in order])

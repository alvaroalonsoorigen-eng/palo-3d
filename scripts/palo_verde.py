"""Copas de Palo leídas en la ortofoto del IGN: manchas oscuras separadas. Escribe scripts/arboles.json como [x, z, radio, especie, alto].
Especies (src/mundo/palo/suelos-verde.ts): 0 frutal, 1 frondosa, 2 chopo, 3 ciprés, 4 carrasca, 5 arbusto, 6 pino, 7 olivo, 8 podado."""
import json, math, os, site, sys
sys.path.append(site.getusersitepackages())
from PIL import Image, ImageDraw, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); d = json.load(open(R + '/public/data/pueblo.json')); X0, Z0, AN, AL = json.load(open(R + '/src/mundo/orto.json'))['casco']
im = Image.open(R + '/data/raw/orto.jpg').convert('RGB'); k = 2; nx, nz = int(AN * k), int(AL * k); g = im.resize((nx, nz), Image.BOX)
L = g.convert('L').filter(ImageFilter.GaussianBlur(1.6)); l = L.load(); a = g.filter(ImageFilter.GaussianBlur(1.5)).load(); ancho = g.convert('L').filter(ImageFilter.GaussianBlur(5)).load()
q = lambda x, z: ((x - X0) * k, (z - Z0) * k)
oc = Image.new('L', (nx, nz), 0); D = ImageDraw.Draw(oc); casa = Image.new('L', (nx, nz), 0); E = ImageDraw.Draw(casa)
for e in d['edificios']:
    p = [q(*e['p'][i:i + 2]) for i in range(0, len(e['p']), 2)]
    for w, g_ in ((D, 7), (E, 2)): w.polygon(p, fill=255); w.line(p + p[:1], fill=255, width=g_)
for c in d['calles']: D.line([q(c['p'][i], c['p'][i + 2]) for i in range(0, len(c['p']), 3)], fill=255, width=round((c['ancho'] + 2.2) * k), joint='curve')
# Zonas despejadas: plaza Mayor, explanada norte, atrio, piscina y pista.
LIMPIO = [[-45, 2, -13, 52], [-57, -80, -35, -52], [-128, 0, -100, 14], [-15, 164, 13, 217], [-1, 110, 23, 134], [18, -29, 33, -4], [-107, 14, -91, 40], [-152, 13, -113, 52], [-26, -30, -15, -15]]
for x0, z0, x1, z1 in LIMPIO: D.rectangle([*q(x0, z0), *q(x1, z1)], fill=255)
o = oc.load(); cerca = casa.filter(ImageFilter.MaxFilter(25)).load()
def en(x, z, p):
    s = False
    for i in range(len(p)):
        (a_, b_), (u, v) = p[i], p[i - 1]
        if (b_ > z) != (v > z) and x < (u - a_) * (z - b_) / (v - b_) + a_: s = not s
    return s
# Plantaciones en marco regular al sureste: olivar o almendral; se distinguen por el dibujo, no por la especie.
MARCO = [[(140, 310), (163, 290), (205, 293), (223, 355), (187, 382)], [(92, 430), (145, 425), (166, 480), (155, 495), (110, 505), (95, 490)], [(-62, -132), (-45, -125), (-15, -118), (-20, -100), (-45, -98)]]
RIO = [(290, -120), (330, -90), (330, 60), (300, 90), (440, 90), (400, -200), (500, -300), (540, -300), (540, 530), (250, 530)]
cand = []
for j in range(6, nz - 6):
    for i in range(6, nx - 6):
        v = l[i, j]
        if v > 92 or o[i, j]: continue
        r_, g_, b_ = a[i, j]
        if b_ > g_ + 4 or r_ > g_ + 9: continue
        if cerca[i, j] and not (g_ > b_ + 7 and g_ > r_ + 2 and v > 38): continue
        # Una copa es más oscura que lo que la rodea, o está dentro de una masa cerrada.
        if v > ancho[i, j] + 4 and ancho[i, j] > 75: continue
        if min(l[i - 1, j], l[i + 1, j], l[i, j - 1], l[i, j + 1]) < v - 3: continue
        cand.append((v, i, j))
cand.sort(); cel = {}; out = []
h01 = lambda x, z, n: (math.sin(x * 12.9898 + z * 78.233 + n * 37.7) * 43758.5453) % 1
CASAS = [(e['p'][0], e['p'][1]) for e in d['edificios'] if e.get('plantas')]; Cx = [c for c in CASAS if -140 < c[0] < 130 and -130 < c[1] < 300]
for v, i, j in cand:
    x, z = X0 + (i + .5) / k, Z0 + (j + .5) / k; marco = any(en(x, z, m) for m in MARCO); D_ = min(math.dist((x, z), c) for c in Cx)
    # Radio: hasta dónde sigue oscuro en ocho direcciones.
    rs = []
    for n in range(8):
        r = 1
        while r < 9 and 0 <= i + r * math.cos(n * .785) < nx and 0 <= j + r * math.sin(n * .785) < nz and l[int(i + r * math.cos(n * .785)), int(j + r * math.sin(n * .785))] < v + 22: r += 1
        rs.append(r / k)
    rad = sorted(rs)[4]
    if rad < .8: continue
    sep = max(2.6 if marco else 3.2, rad * 1.35) * (1 if D_ < 60 else 1.12 if D_ < 150 else 1.35)
    ci, cj = int(x // 8), int(z // 8)
    if any(math.dist((x, z), w) < sep for m in (-1, 0, 1) for n in (-1, 0, 1) for w in cel.get((ci + m, cj + n), ())): continue
    cel.setdefault((ci, cj), []).append((x, z)); out.append((D_, x, z, rad, marco))
def fila(D_, x, z, rad, marco):
    h = h01(x, z, 1); r = max(1.1, min(3.6, rad * 1.12))
    if marco: return [round(x, 1), round(z, 1), round(min(r, 2), 1), 7, round(2.4 + h * .9, 1)]
    if en(x, z, RIO): t = 2 if h < .3 else 1; alto = 11 + h * 14 if t == 2 else 6 + h * 4; r = r * .7 if t == 2 else r
    elif x < -35 - max(0, z - 60) * .06 or z < -140 and x < 60: t = 6 if h < .5 else 4; alto = 5.5 + 3.5 * h01(x, z, 2) if t == 6 else 3.4 + 2 * h01(x, z, 2)
    elif rad < 1.5: t = 5 if h < .4 else 0; alto = r * (1.1 if t == 5 else 1.9)
    else: t = 4 if h < .45 else 1; alto = 3.6 + rad * 1.1 + h
    return [round(x, 1), round(z, 1), round(r, 1), t, round(alto, 1)]
TOPE = 4900; ref = lambda D_, x, z, m: D_ < 70 or m
lo, hi = 10, 900
for _ in range(24):
    m_ = (lo + hi) / 2; n = sum(1 for D_, x, z, r, m in out if ref(D_, x, z, m) or h01(x, z, 5) < (m_ / D_) ** 1.5); lo, hi = (m_, hi) if n < TOPE else (lo, m_)
S = [q_ for q_ in out if ref(q_[0], q_[1], q_[2], q_[4]) or h01(q_[1], q_[2], 5) < (lo / q_[0]) ** 1.5]
F = [fila(*q_) for q_ in S]
for w, q_ in zip(F, S):  # lo aclarado de lejos se compensa con copas algo mayores
    pr = min(1, (lo / max(q_[0], 1)) ** 1.5)
    if q_[0] > 70 and not q_[4] and pr < 1: w[2] = round(min(4.4, w[2] * min(1.35, pr ** -.35)), 1)
M = json.load(open(R + '/scripts/arboles_mano.json')) if os.path.exists(R + '/scripts/arboles_mano.json') else {'fuera': [], 'dentro': []}
F = [w for w in F if not any(math.dist(w[:2], f[:2]) < f[2] for f in M['fuera']) and not any(math.dist(w[:2], f[:2]) < 2.2 for f in M['dentro'])] + M['dentro']
json.dump(F, open(R + '/scripts/arboles.json', 'w'), separators=(',', ':')); print('copas', len(out), 'quedan', len(F), 'entero hasta', round(lo), 'm', {t: sum(w[3] == t for w in F) for t in range(9)})

"""Suelos de Palo: calles trazadas sobre la ortofoto del IGN, arbolado visto en ella y relieve de la plaza Mayor.
Se puede repetir sin acumular. Uso: python3 scripts/palo_suelos.py   (antes y después de retocar.py; ejes.py y franjas.py no se usan en Palo)."""
import json, math, os, struct
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = R + '/public/data/pueblo.json'; d = json.load(open(P))
A, H, T, Q, L = 'asphalt', 'concrete', 'ground', 'paving_stones', 'slabs'  # Q adoquín gris, L losas: vistos en Street View
ORIG = R + '/scripts/calles-osm.json'
if not os.path.exists(ORIG): json.dump([c for c in d['calles'] if c['id'] < 9000 or c['id'] > 9999], open(ORIG, 'w'), ensure_ascii=False, separators=(',', ':'))
osm = {c['id']: c for c in json.load(open(ORIG))}
def resto(i, cond, dx=0, dz=0):
    p = osm[i]['p']; return [(p[k] + dx, p[k + 2] + dz) for k in range(0, len(p), 3) if cond(p[k], p[k + 2])]
# (id, nombre, tipo, firme, ancho, puntos x z). Ejes leídos en la ortofoto PNOA ya corregida al Catastro.
C = [
 (9001, 'Calle San Victorián', 'residential', H, 4.6, [(-26, 14), (-26.6, 6), (-28.2, -2), (-30, -10), (-29.6, -20)]),
 (9002, 'Calle San Victorián', 'residential', H, 3.3, [(-29.6, -20), (-28.9, -30), (-29.3, -40), (-31.3, -46.6), (-35, -52.4), (-39, -58), (-45, -66), (-53, -76)]),
 (9034, 'Calle La Virgen', 'residential', L, 2.8, [(-32.8, -12.5), (-36, -17.5), (-37.1, -21), (-39.1, -26), (-40.8, -31)]),
 (9003, None, 'service', H, 3, [(-53, -76), (-57.5, -81), (-62.5, -88.5), (-68, -98), (-73, -107), (-78.4, -117), (-84, -128), (-93, -145), (-99.5, -157), (-104, -166)]),
 (9004, None, 'track', T, 3, [(-104, -166), (-113.4, -184.4), (-119, -217.4), (-119.6, -240), (-122.7, -260.7), (-133, -277), (-133, -291.7), (-127, -314.4), (-132, -328.8), (-146.4, -340), (-163, -348.4), (-169, -360), (-177.4, -384.5), (-187.7, -399), (-204, -422.6), (-214.5, -435), (-231, -452.5), (-237, -473), (-243, -500)] + resto(591780982, lambda x, z: z < -520)[::-1]),
 (9005, 'Calle La Iglesia', 'residential', Q, 3.2, [(-23.6, 46), (-25.7, 42.4), (-28.2, 36.5), (-31.3, 29), (-34, 23), (-37.5, 20), (-45, 18.4), (-54.6, 18.2), (-60, 15.6), (-65.5, 12.4), (-70.5, 8.8), (-77.5, 6.4), (-84, 5.3), (-91.5, 4.6), (-99, 7), (-107, 9.2)]),
 (9006, 'Calle La Iglesia', 'residential', H, 4.4, [(-107, 9.2), (-121, 10.2), (-130, 12.3), (-138.8, 17), (-147.5, 23.7), (-156.3, 27.8), (-165, 29.8), (-172, 33)]),
 (9007, None, 'unclassified', A, 4, [(-172, 33), (-162.4, 42.5), (-151, 51), (-140.5, 61.7), (-131.8, 72), (-124.8, 78), (-116, 85.4), (-103.8, 94), (-95, 101.6), (-87, 109), (-79, 113), (-70.5, 124), (-64, 141), (-57.8, 156.3), (-53, 171), (-49.8, 185.5), (-49.7, 197), (-49.2, 210), (-46.4, 229), (-42.4, 244), (-38.5, 262), (-37, 280), (-36.2, 295), (-26.2, 312.5), (-21.2, 337.5), (-18.7, 362.5), (-12.5, 385), (-2.5, 398.7), (10, 412.5), (22.5, 435), (37.5, 447.5), (52.5, 456), (57.5, 472.5), (55.5, 500), (55.7, 520)] + resto(1413526635, lambda x, z: x > 50 and z > 540)),
 (9008, None, 'track', T, 2.6, [(-124.4, 80), (-120.4, 93), (-114.3, 100), (-108, 105), (-101.7, 112.8), (-84.4, 126.7), (-76.3, 136)]),
 (9009, 'Calle Barrio', 'residential', A, 5.4, [(-20.6, 47), (-19.6, 54), (-16.8, 62), (-12.8, 75), (-8.5, 90), (-4.2, 105), (-1.5, 115), (1.2, 124.5), (7, 131.5), (16.3, 137.6), (27.5, 142.8), (38.8, 148.6), (52, 156.6), (61.3, 161.4), (77.5, 168.6), (85, 171), (92.8, 171.5)]),
 (9035, None, 'residential', A, 5.4, [(-14.4, 69.5), (-12.1, 75), (-10.7, 80), (-9.6, 86)]),  # ensanche de Barrio hasta la acera del este
 (9010, 'Calle Nueva', 'residential', A, 4, [(-0.6, 121), (-0.3, 132), (1.4, 143), (3, 153), (4.4, 161), (6, 168), (8.7, 178), (12.6, 188.8), (15.2, 198.5), (16.2, 209), (15.8, 221), (15.8, 238), (16.4, 254), (18, 267), (19.4, 278), (19.8, 297)]),
 (9036, 'Calle Nueva', 'residential', A, 5, [(3, 156), (4.8, 163), (6.2, 169), (8.6, 177.5), (11.6, 186)]),  # la alta se ensancha al recibir La Iglesia
 (9037, None, 'service', H, 2.4, [(-17, 148.5), (-16.4, 156), (-15.4, 163), (-15.3, 171), (-15, 180), (-14.6, 190), (-13.6, 199)]),  # paso a las piscinas y a la pista
 (9011, 'Calle La Iglesia', 'residential', A, 3.6, [(-37, 91), (-32.5, 98.5), (-28, 105.5), (-23.8, 113.5), (-20.4, 121), (-18.4, 128.5), (-16.2, 137.5), (-12.6, 151), (-5, 158.2), (1.2, 164.6), (5.6, 172)]),
 (9027, 'Calle La Iglesia', 'residential', L, 3.4, [(-37, 91), (-39.5, 83), (-43, 77.5), (-48.5, 72.5), (-50.6, 65), (-51.4, 57), (-50.8, 50), (-49, 44), (-46.6, 38.5)]),
 (9031, 'Calle La Iglesia', 'residential', L, 1.9, [(-46.6, 38.5), (-44.4, 32), (-43.1, 26.6), (-41.6, 20)]),
 (9012, 'Calle Nueva', 'residential', A, 3.2, [(1.4, 130), (4.2, 138), (6.9, 148), (10.9, 158.7), (14.6, 169), (18.2, 179.5), (21, 189), (21.9, 201), (21.6, 217), (23, 236), (25.4, 252), (26.8, 268), (27.4, 294)]),
 (9013, 'Calle Baja', 'residential', H, 2.4, [(-15, 15.4), (-10.6, 12.4), (-2.6, 7.4), (4.6, 2.8), (9.6, -0.6), (16.6, -4.6)]),
 (9014, 'Calle Baja', 'residential', Q, 3.6, [(16.6, -4.6), (19.6, -9.5), (21, -15), (23.4, -21), (28, -26.6), (33.2, -33.4), (38.4, -40.6)]),
 (9015, 'Calle Lavadero', 'residential', Q, 4.4, [(38.4, -40.6), (42, -45), (48.6, -54), (54.6, -63.6), (59, -67)]),
 (9026, None, 'service', H, 3, [(59, -67), (66, -68), (80, -70), (107.6, -73), (129, -74), (165, -79.4), (216, -86), (230, -87.6)]),
 (9016, 'Calle Huerta', 'residential', H, 2.5, [(-32.4, -50), (-29, -51.4), (-22.5, -55.2), (-15, -59.4), (-7.5, -63.6), (0, -66.3)]),
 (9017, 'Calle La Meca', 'residential', H, 1.8, [(6.4, 1.4), (5, -4), (3.4, -10), (0.6, -15), (-1.4, -19)]),
 (9018, 'Calle El Saco', 'residential', H, 1.6, [(-15, 24.8), (-7, 25), (0, 25.6), (6.6, 26.4)]),
 (9019, None, 'track', T, 1.8, [(-11, 43.4), (5, 44.3), (20, 45.8), (50, 48.6), (75, 47.6), (118, 47)]),
 (9020, None, 'track', H, 1.8, [(-50, 49), (-55.5, 49.7), (-61, 48.6), (-68.8, 46), (-77.5, 44), (-84, 42.3), (-91, 38)]),
 (9021, None, 'service', A, 4, [(103, 122), (106.4, 111), (109.6, 90), (115.3, 71.5), (122.4, 48), (132.4, 33), (141.6, 20.5), (158.6, 14), (175, 12.4), (190, 12)]),
 (9022, None, 'tertiary', A, 7.6, resto(591780976, lambda x, z: True, 2)[::-1][:-1] + resto(591780979, lambda x, z: z < -265, 2.6)[::-1] + [(300, -260), (294.6, -228), (289.3, -190), (284, -160), (268.5, -130), (258, -113), (247.5, -97), (242, -88.5), (237, -78), (233.5, -66), (230.5, -52), (226.5, -39), (221, -26.5), (214, -14.5), (206, -4), (197, 6.5), (188, 15.5), (180.5, 22), (165, 35), (150, 48.5), (143.5, 55.7), (132.9, 70), (127, 79.8), (121.2, 90), (116.3, 100), (110.8, 113.7), (106.5, 125), (104, 134), (100.6, 150), (98.2, 162), (96.5, 173), (95, 185), (93.7, 193.8), (91.3, 220), (88.7, 280), (86.2, 345), (83.7, 427.5), (81.2, 520)] + resto(211968005, lambda x, z: z > 540, 2)[::-1]),
 (9023, 'Acceso a Bruis', 'unclassified', A, 4.6, [(285, -155), (303, -158.4), (330.7, -163.3), (347.7, -166.5), (362.6, -166.5), (371, -160), (379.6, -144), (388, -137.6), (398.7, -139.6), (407, -147), (420, -163)] + resto(204515302, lambda x, z: x > 430)[::-1]),
 (9024, None, 'service', A, 3.6, [(226.4, -56), (230, -70), (232.4, -84), (238, -96), (247, -108)]),
 (9028, None, 'service', A, 5, [(83, 171.5), (87, 176), (90, 181.5), (91.5, 189), (92, 196)]),
 (9029, None, 'service', A, 5, [(84, 170.6), (89.5, 169.5), (93, 165.5), (96, 158)]),
 (9030, None, 'service', A, 5, [(99.5, 170), (102.2, 176), (103, 184), (102.3, 192), (99.5, 201), (96, 210)]),
 (9032, None, 'service', A, 5, [(88, 174.6), (94, 175.5)]),
 (9033, None, 'service', A, 3, [(98.6, 174), (99.4, 184), (98.4, 193), (96.5, 203)]),
 (9025, None, 'service', A, 4.4, [(15.4, 214.2), (8, 214), (1.4, 214.4)]),
]
cas = d['terreno']['casco']; BIN = R + '/public/data/' + d['terreno']['archivo']; raw = bytearray(open(BIN, 'rb').read()); V = list(struct.unpack_from('<%dh' % (cas['nx'] * cas['nz']), raw, cas['offset']))
d['calles'] = [{'id': i, 'tipo': t, 'ancho': w, 'anchoFuente': 'ortofoto', 'firme': f, **({'nombre': n} if n else {}), 'p': [round(v, 2) for x, z in p for v in (x, 0, z)]} for i, n, t, f, w, p in C]
# ---- Relieve de la plaza: src/mundo/palo/suelos-plaza.ts pone encima el suelo real; aquí se hunde la malla de 5 m que queda por debajo. ----
O = struct.unpack_from('<%dh' % (cas['nx'] * cas['nz']), open(R + '/data/raw/terreno-original.bin', 'rb').read(), cas['offset'])
nudo = lambda x, z: round((z - cas['z0']) / cas['paso']) * cas['nx'] + round((x - cas['x0']) / cas['paso'])
# Nodos bajo la plaza: [x, z, cota]
PLAZA = [(-30, -5, 4.6), (-30, 0, 4.3), (-30, 5, 4.0), (-30, 10, 3.9), (-30, 15, 3.8), (-30, 20, 3.7), (-30, 25, 3.6), *[(-25, z, 2.2) for z in (0, 5, 10, 15, 20)], (-25, 25, 2.8), (-25, 30, 3.4), (-25, 35, 3.5), (-35, 25, 3.8), (-35, 30, 3.8), (-25, 40, 3.4), (-25, 45, 3.4), *[(-20, z, 2.2) for z in (5, 10, 15, 20)], (-20, 25, 2.6), (-20, 30, 2.9), (-20, 35, 2.8), (-20, 40, 2.8), (-20, 45, 2.8), *[(-15, z, 1.9) for z in (5, 10, 15, 20, 25)], (-15, 30, 2.2), (-15, 35, 2.0), (-35, 10, 3.6), (-35, 15, 3.6), (-35, 20, 3.8), (-30, 30, 3.5), (-30, 35, 3.5), (-30, 40, 3.3), (-20, 0, 2.2), (-15, 0, 2.0), (-10, 0, 1.6), (-10, 5, 1.4)]
for x, z, y in PLAZA: V[nudo(x, z)] = round(y * 10)
# ---- Muro de contención de la calle Barrio: el terreno se parte por su línea (x, z, cota de la calle, alto del muro). ----
MB = [(-27.2, 45.6, 3.5, 3.4), (-23.9, 51, 3.35, 4.1), (-20.6, 62, 3.25, 4.6), (-16.6, 75, 3.1, 4.9), (-12.1, 90, 2.3, 4.9), (-9.1, 100, 1.45, 4.5), (-7.4, 106, .95, 3.8), (-5.6, 114, .3, 2.8), (-4.4, 121, -.15, 1.9), (-3.8, 126, -.3, 1.4), (-2.9, 133, -.2, 1.3), (-1.2, 143, .35, .9), (.4, 154, 1.7, .5)]
nod = []
for j in range(cas['nz']):
    for i in range(cas['nx']):
        x, z = cas['x0'] + i * cas['paso'], cas['z0'] + j * cas['paso']
        if not (-40 < x < 20 and 44 < z < 164): continue
        m = None
        for a, b in zip(MB, MB[1:]):
            l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2; t = max(0, min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l2)); q = [a[n] + (b[n] - a[n]) * t for n in range(4)]; o = math.dist((x, z), q[:2])
            if m is None or o < m[0]: m = (o, q, (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) > 0)
        o, q, alto = m; k = j * cas['nx'] + i
        if o > 12: continue
        e = max(0, min(1, (z - 41) / 4, (155 - z) / 6)); b0 = O[k] / 10 if (x, z) not in {(u, v) for u, v, _ in PLAZA} else V[k] / 10
        lo = q[2] + (b0 - q[2]) * max(0, min(1, (o - 12) / 1.5)); hi = q[2] + q[3]; hi += (b0 - hi) * max(0, min(1, o / 6))
        if z <= 45: lo = min(lo, b0)  # bajo la plaza manda su propio suelo: si no, asoma tierra
        lo, hi = b0 + (lo - b0) * e, b0 + (hi - b0) * e; V[k] = round((hi if alto else lo) * 10)
        if o < 12: nod.append([k, round(hi * 10), round(lo * 10)])
d['terreno']['muro'] = {'p': [v for q in MB for v in q[:2]], 'nodos': nod}
struct.pack_into('<%dh' % len(V), raw, cas['offset'], *V); open(BIN, 'wb').write(raw)
MU = json.load(open(R + '/scripts/muros.json')); d['tapias'] = [m['p'] for m in MU]; d['tapiaTipos'] = [dict({'porton': 'no'}, **{k: v for k, v in m.items() if k not in ('p', 'n', 'id')}) for m in MU]  # igual que retocar.py
if os.path.exists(R + '/scripts/arboles.json'): d['arboles'] = json.load(open(R + '/scripts/arboles.json'))
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':')); print(len(d['calles']), 'calles,', len(d['arboles']), 'árboles')

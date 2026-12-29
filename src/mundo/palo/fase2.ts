/** Palo, fase 2.1: lugares emblemáticos en versión simple. Crucero del atrio, ermita de San Clemente y santuario de Bruis.
 *  Plantas: Catastro (Bruis), plano publicado y ortofoto (San Clemente). Alturas: láser del IGN y proporción de las fotos.
 *  ESTIMADO: sitio exacto del crucero (1 a 2 m) y huecos de Bruis (0,5 a 1 m). Lo que no se ve en foto va sin huecos. */
import { MAT, matiz, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { ARRIBA, cuadro, esfera, HIERRO, obra, type P2, Plano, torno, tubo, vano } from '../obra';

type Suelo = (x: number, z: number) => number;
type Muro = { h?: P2[][]; pico?: number; c?: string; tipo?: number; hondo?: number; color?: string };
const HUECO = '#24211e', TABLA = '#6b4a33', PORTON = '#4d3626';

function taller2(m: Malla, segs: Segmento[]) {
  const O = obra(m, m);
  /** Plano de fachada con su muro; `h` son los huecos y `pico` la altura del piñón en el centro. */
  const muro = (a: P2, b: P2, y: number, pie: number, alto: number, c: string, o: Muro = {}) => {
    const P = new Plano(a, b, y), B: P2[] = o.pico ? [[0, pie], [P.L, pie], [P.L, alto], [P.L / 2, o.pico], [0, alto]] : [[0, pie], [P.L, pie], [P.L, alto], [0, alto]], D = o.hondo ?? 0.3;
    O.comun(P, o.tipo ?? 2, B, o.h ?? [], o.c ?? c, D); m.con(MAT.madera, () => (o.h ?? []).forEach((q) => P.fondo(m, q, -D + 0.01, o.color ?? HUECO)));
    segs.push([a[0], a[1], b[0], b[1]]); return P;
  };
  /** Cubierta a dos aguas sobre q = [a, b, c, d]: el caballete va del centro de a-b al centro de c-d. */
  const tejado = (q: P2[], y: number, yc: number, vuelo: number, c: string, mat: number, g = 0.12) => {
    const med = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], p0 = med(q[0], q[1]), p1 = med(q[2], q[3]), L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), u: P2 = [(p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L];
    const A: P2 = [p0[0] - u[0] * vuelo, p0[1] - u[1] * vuelo], Z: P2 = [p1[0] + u[0] * vuelo, p1[1] + u[1] * vuelo];
    for (const [i, j] of [[0, 3], [1, 2]]) {
      const fuera = (e: P2, r: P2, s: number): V3 => { const l = Math.hypot(e[0] - r[0], e[1] - r[1]), k = (l + vuelo) / l; return [r[0] + (e[0] - r[0]) * k + u[0] * s * vuelo, yc - (yc - y) * k, r[1] + (e[1] - r[1]) * k + u[1] * s * vuelo]; };
      const a = fuera(q[i], p0, -1), b = fuera(q[j], p1, 1), n: V3 = [a[0] - A[0], 0, a[2] - A[1]], sube = (p: V3): V3 => [p[0], p[1] + g, p[2]], r0: V3 = [A[0], yc, A[1]], r1: V3 = [Z[0], yc, Z[1]];
      m.con(mat, () => { m.quad(sube(a), sube(b), sube(r1), sube(r0), matiz(c, i * 0.8 + 0.1, 0.07), ARRIBA); });
      m.con(MAT.piedra, () => { const k = matiz(c, 0.5, 0.05).multiplyScalar(0.72); m.quad(a, b, sube(b), sube(a), k, n); m.quad(a, r0, sube(r0), sube(a), k, [-u[0], 0, -u[1]]); m.quad(b, r1, sube(r1), sube(b), k, [u[0], 0, u[1]]); m.quad(a, b, r1, r0, k, [0, -1, 0]); });
    }
  };
  /** Faldón suelto de cuatro puntos con su canto. */
  const faldon = (p: V3[], c: string) => { const s = p.map(([x, y, z]): V3 => [x, y + 0.12, z]); m.con(MAT.teja, () => m.quad(s[0], s[1], s[2], s[3], c, ARRIBA)); m.con(MAT.piedra, () => { m.quad(p[0], p[1], p[2], p[3], '#75604d', [0, -1, 0]); p.forEach((a, k) => { const j = (k + 1) % 4, cx = (p[0][0] + p[2][0]) / 2, cz = (p[0][2] + p[2][2]) / 2; m.quad(a, p[j], s[j], s[k], '#7d6552', [(a[0] + p[j][0]) / 2 - cx, 0, (a[2] + p[j][2]) / 2 - cz]); }); }); };
  return { O, muro, tejado, faldon };
}
/** Marco local: `a` a lo largo del eje y `b` a la derecha de quien avanza. */
const marco = (o: P2, u: P2) => { const l = Math.hypot(...u), e: P2 = [u[0] / l, u[1] / l]; return (a: number, b: number): P2 => [o[0] + e[0] * a - e[1] * b, o[1] + e[1] * a + e[0] * b]; };
const bajo = (suelo: Suelo, q: P2[]) => Math.min(...q.map(([x, z]) => suelo(x, z)));

/** Crucero de piedra del atrio de San Martín (Bien de Interés Cultural). */
function crucero(m: Malla, suelo: Suelo, segs: Segmento[]) {
  const x = -95.2, z = 25.3, y = suelo(x, z), G = '#77736a', p = marco([x, z], [0.8, -0.6]);
  m.con(MAT.piedra, () => {
    const tr = (r0: number, r1: number, h0: number, h1: number, c: string) => { const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; e.forEach(([a, b], k) => { const [f, g] = e[(k + 1) % 4], q = (s: number, t: number, r: number, h: number): V3 => { const w = p(s * r, t * r); return [w[0], y + h, w[1]]; }, o = p((a + f) / 2, (b + g) / 2); m.quad(q(a, b, r0, h0), q(f, g, r0, h0), q(f, g, r1, h1), q(a, b, r1, h1), c, [o[0] - x, 0.2, o[1] - z]); }); const t = e.map(([a, b]): V3 => { const w = p(a * r1, b * r1); return [w[0], y + h1, w[1]]; }); m.quad(t[0], t[1], t[2], t[3], c, ARRIBA); };
    tr(0.62, 0.6, -0.1, 0.2, '#858177'); tr(0.42, 0.33, 0.2, 0.92, G);
    torno(m, [x, y, z], [[0.19, 0.9], [0.165, 1.02], [0.15, 3.55]], 8, '#706c63', 0.39, false); tr(0.17, 0.2, 3.55, 3.68, G); tr(0.15, 0.15, 3.68, 3.92, '#645f57'); tr(0.18, 0.23, 3.92, 4.02, G);
  });
  const c = p(0, 0), a = p(-0.26, 0), b = p(0.26, 0); m.con(MAT.metal, () => { tubo(m, [[c[0], y + 4, c[1]], [c[0], y + 4.72, c[1]]], 0.014, HIERRO, 5); tubo(m, [[a[0], y + 4.5, a[1]], [b[0], y + 4.5, b[1]]], 0.014, HIERRO, 5); });
  segs.push([x - 0.5, z, x + 0.5, z], [x, z - 0.5, x, z + 0.5]);
}

/** Ermita de San Clemente: nave, presbiterio y ábside con arquillos ciegos. */
function sanClemente(m: Malla, suelo: Suelo, segs: Segmento[]) {
  const T = taller2(m, segs), f = marco([-567.8, -123.3], [0.94, -0.342]), W = 2.95, L = 9.3, C = '#a59b86', LOSA = '#807c72', q = [f(0, -W), f(0, W), f(L, W), f(L, -W)], y = suelo(...f(-0.3, 0)) + 0.1, pie = bajo(suelo, [...q, f(12.8, 0)]) - y - 0.6, H = 4.6, HC = 5.9;
  const cruz: P2[] = [[-0.07, 3.5], [0.07, 3.5], [0.07, 3.75], [0.22, 3.75], [0.22, 3.89], [0.07, 3.89], [0.07, 4.15], [-0.07, 4.15], [-0.07, 3.89], [-0.22, 3.89], [-0.22, 3.75], [-0.07, 3.75]].map(([s, h]): P2 => [s + W, h]);
  T.muro(q[0], q[1], y, pie, H, C, { pico: HC, h: [vano(W, 0.95, 0, 2.15), cruz], hondo: 0.5 });
  const ciegos = (s: number[]) => s.map((a) => vano(a, 0.78, 2.9, 4.1, 10)), S = new Plano(q[1], q[2], y);
  // El muro sur va por paños, cada hueco en el suyo: de una pieza salían triángulos larguísimos que se ven como rayas.
  for (const [a, b, h, z = H] of [[0, 3.55, []], [3.55, 4.85, [vano(4.2, 0.95, 0, 2.15, 8)], 2.45], [4.85, 5.8, []], [5.8, 7, [vano(6.4, 0.34, 2.5, 3.5, 6)]], [7, L, []]] as [number, number, P2[][], number?][]) { T.O.comun(S, 2, [[a, pie], [b, pie], [b, z], [a, z]], h, C, 0.5); if (z < H) T.O.comun(S, 2, cuadro(a, b, z, H), [], C); m.con(MAT.vidrio, () => h.forEach((v) => S.fondo(m, v, -0.49, HUECO))); }
  segs.push([...q[1], ...q[2]] as Segmento);
  const N = T.muro(q[3], q[0], y, pie, H, C); T.muro(q[2], q[3], y, pie, H, C, { pico: HC });
  // Dos arquillos por lado en el tramo del presbiterio y mechinales alternos del muro sur.
  for (const [P, s] of [[S, [7.75, 8.65]], [N, [0.65, 1.55]]] as [Plano, number[]][]) { P.con(m, 2, () => ciegos(s).forEach((h) => P.fondo(m, h, 0.012, '#7d745f'))); for (const a of s) T.O.rosca(P, a, 3.71, 0.4, 0.13, 0.05, 7, ['#aaa08b', '#958b76'], { tipo: MAT.piedra }); }
  m.con(MAT.vidrio, () => { for (let k = 0; k < 11; k++) S.rect(m, 0.5 + k * 0.62, 0.62 + k * 0.62, k % 2 ? 4.02 : 4.24, k % 2 ? 4.14 : 4.36, 0.006, HUECO); });
  T.tejado(q, y + H, y + HC, 0.22, LOSA, MAT.piedra);
  // Cabecera: tramo que se estrecha y ábside de ocho paños, dos por cada arquillo lateral y cuatro en el centro.
  const R = 2.4, A0 = L + 1.45 - 0.35, HA = 3.95, NP = 8, pt = (k: number, r: number): P2 => { const t = Math.PI / 2 - (k * Math.PI) / NP; return f(A0 + Math.cos(t) * r, Math.sin(t) * r); };
  T.muro(f(L, 2.75), pt(0, R), y, pie, HA, C); T.muro(pt(NP, R), f(L, -2.75), y, pie, HA, C);
  const cen = f(A0, 0);
  for (let k = 0; k < NP; k++) {
    T.muro(pt(k, R - 0.15), pt(k + 1, R - 0.15), y, pie, HA, '#7d745f'); const Q = new Plano(pt(k, R), pt(k + 1, R), y), l = Q.L, r = l / 2 - 0.07, arc: P2[] = Array.from({ length: 9 }, (_, i) => { const t = Math.PI * (1 - i / 8); return [l / 2 + Math.cos(t) * r, 3.05 + Math.sin(t) * r]; });
    T.O.comun(Q, 2, [[0, 3.05], ...arc, [l, 3.05], [l, HA], [0, HA]], [], C);
    m.con(MAT.piedra, () => { for (let i = 0; i < 8; i++) m.quad(Q.en(arc[i][0], arc[i][1], 0), Q.en(arc[i + 1][0], arc[i + 1][1], 0), Q.en(arc[i + 1][0], arc[i + 1][1], -0.15), Q.en(arc[i][0], arc[i][1], -0.15), '#7f7664', [0, -1, 0]); });
    T.O.rosca(Q, l / 2, 3.05, r, 0.13, 0.05, 7, ['#aaa08b', '#958b76'], { tipo: MAT.piedra });
    if ([0, 2, 6].includes(k)) Q.con(m, MAT.piedra, () => Q.caja(m, 0, 0.26, pie, 3.06, -0.15, 0.03, '#857c69')); if (k === 7) Q.con(m, MAT.piedra, () => Q.caja(m, l - 0.26, l, pie, 3.06, -0.15, 0.03, '#857c69'));
    // Losas del ábside, en cono contra el piñón.
    const e = (j: number, h: number): V3 => { const w = pt(j, R + 0.25); return [w[0], y + h, w[1]]; }, top: V3 = [f(L + 0.02, 0)[0], y + 5.1, f(L + 0.02, 0)[1]];
    m.con(MAT.piedra, () => { m.tri(e(k, HA + 0.12), e(k + 1, HA + 0.12), top, matiz(LOSA, (k * 0.37) % 1, 0.1), ARRIBA); m.quad(e(k, HA - 0.02), e(k + 1, HA - 0.02), e(k + 1, HA + 0.12), e(k, HA + 0.12), '#625e55', [e(k, 0)[0] - cen[0], 0, e(k, 0)[2] - cen[1]]); m.tri(e(k, HA - 0.02), e(k + 1, HA - 0.02), [cen[0], y + HA - 0.02, cen[1]], '#625e55', [0, -1, 0]); });
  }
  for (const s of [1, -1]) { const a = pt(s > 0 ? 0 : NP, R + 0.25), b = f(L, s * 3), t = f(L + 0.02, 0); m.con(MAT.piedra, () => m.tri([a[0], y + HA + 0.12, a[1]], [b[0], y + HA + 0.12, b[1]], [t[0], y + 5.1, t[1]], LOSA, ARRIBA)); }
}

/** Santuario de Nuestra Señora de Bruis: iglesia con dos torres, casa del norte, ala larga y ala de la torre redonda. */
function bruis(m: Malla, suelo: Suelo, segs: Segmento[]) {
  const T = taller2(m, segs), f = marco([922.9, -322.5], [0.986, -0.171]), C = '#a89d88', CV = '#978a73', TJ = '#978a7b', y = suelo(...f(0, 5)) + 0.35, B = 10.55, H = 6, HC = 8, Tw = 2.4, HT = 10;
  const pie = -1.8, W = 15.7, clara = '#b0a896';
  // ---- Torres de los pies, con cubierta de teja a cuatro aguas y cruz ----
  for (const b of [0, B - Tw]) {
    const q = [f(0, b), f(0, b + Tw), f(Tw, b + Tw), f(Tw, b)]; q.forEach((a, k) => T.muro(a, q[(k + 1) % 4], y, pie, HT, k ? C : clara, k ? {} : { h: [vano(Tw / 2, 0.75, 8, 9.35), cuadro(Tw / 2 - 0.12, Tw / 2 + 0.12, 5.5, 5.74)] }));
    const c = f(Tw / 2, b + Tw / 2), e = [f(-0.25, b - 0.25), f(-0.25, b + Tw + 0.25), f(Tw + 0.25, b + Tw + 0.25), f(Tw + 0.25, b - 0.25)], alto = (p: P2, h: number): V3 => [p[0], y + h, p[1]];
    e.forEach((a, k) => { const j = e[(k + 1) % 4], n: V3 = [(a[0] + j[0]) / 2 - c[0], 0, (a[1] + j[1]) / 2 - c[1]]; m.con(MAT.teja, () => m.tri(alto(a, HT + 0.1), alto(j, HT + 0.1), alto(c, HT + 0.95), matiz(TJ, k / 4, 0.08), ARRIBA)); m.con(MAT.piedra, () => { m.quad(alto(a, HT - 0.04), alto(j, HT - 0.04), alto(j, HT + 0.1), alto(a, HT + 0.1), '#7d6552', n); m.tri(alto(a, HT - 0.04), alto(j, HT - 0.04), alto(c, HT - 0.04), '#75604d', [0, -1, 0]); }); });
    m.con(MAT.piedra, () => torno(m, [c[0], y + HT + 0.85, c[1]], [[0.16, 0], [0.02, 0.55]], 6, '#8d8069')); T.O.cruz([c[0], y + HT + 1.35, c[1]], [0.171, 0, 0.986], 0.5, 0.3, false, 0.012);
    const o = new Plano(q[0], q[1], y); m.con(MAT.metal, () => esfera(m, o.en(Tw / 2, 8.5, -0.16), 0.2, '#4a463c', 10));
  }
  // ---- Pórtico de tres arcos y fachada de los pies con óculo y espadaña ----
  { const P = new Plano(f(0.2, Tw), f(0.2, B - Tw), y), l = P.L, c = l / 2, hs = [vano(c - 1.75, 1.15, 0, 2.35), vano(c, 1.45, 0, 2.75), vano(c + 1.75, 1.15, 0, 2.35)];
    T.O.comun(P, 3, [[0, pie], [l, pie], [l, 3.35], [0, 3.35]], hs, '#bdb5a4', 0.45); for (const [s, r, h] of [[-1.75, 0.575, 1.775], [0, 0.725, 2.025], [1.75, 0.575, 1.775]]) T.O.rosca(P, c + s, h, r, 0.22, 0.02, 9, ['#9aa0a0', '#a5a8a4', '#90979a'], { tipo: 43 });
    segs.push([...f(0.2, Tw), ...f(0.2, Tw + 0.5)] as Segmento, [...f(0.2, B - Tw - 0.5), ...f(0.2, B - Tw)] as Segmento);
    const Z = new Plano(f(Tw - 0.2, Tw), f(Tw - 0.2, B - Tw), y); T.O.comun(Z, 2, [[0, pie], [l, pie], [l, HC - (HC - H) * (l / B)], [c, HC], [0, HC - (HC - H) * (l / B)]], [vano(c, 1.7, 0, 2.6), Array.from({ length: 14 }, (_, k): P2 => [c + Math.cos((k / 14) * 6.2832) * 0.36, 5.2 + Math.sin((k / 14) * 6.2832) * 0.36])], clara, 0.3);
    m.con(MAT.madera, () => Z.fondo(m, vano(c, 1.7, 0, 2.6), -0.25, PORTON)); m.con(MAT.vidrio, () => Z.rect(m, c - 0.4, c + 0.4, 4.8, 5.6, -0.28, HUECO)); T.O.rosca(Z, c, 1.75, 0.86, 0.5, 0.03, 11, ['#b9ae98', '#aaa08b'], { tipo: 43 }); segs.push([...Z.a, ...f(Tw - 0.2, B - Tw)] as Segmento);
    const g = (a: number, b: number, h: number): V3 => { const w = f(a, b); return [w[0], y + h, w[1]]; }; T.faldon([g(-0.2, Tw, 3.35), g(-0.2, B - Tw, 3.35), g(Tw - 0.2, B - Tw, 3.95), g(Tw - 0.2, Tw, 3.95)], TJ);
    m.con(MAT.losa, () => m.quad(g(0, Tw, 0), g(0, B - Tw, 0), g(Tw, B - Tw, 0), g(Tw, Tw, 0), '#8b8375', ARRIBA));
    // Escalones y rellano ante los arcos.
    m.con(MAT.piedra, () => { for (let k = 0; k < 3; k++) P.caja(m, 0.2, l - 0.2, pie, -0.02 - k * 0.17, 0, 0.5 + k * 0.33, '#8d877a'); });
    // Espadaña sobre el piñón.
    const E = new Plano(f(Tw - 0.2, B / 2 - 0.55), f(Tw - 0.2, B / 2 + 0.55), y), ev = vano(0.55, 0.5, 8.6, 9.35, 10), F = new Plano(f(Tw + 0.3, B / 2 + 0.55), f(Tw + 0.3, B / 2 - 0.55), y), bo: P2[] = [[0, 7.5], [1.1, 7.5], [1.1, 9.75], [0.55, 9.95], [0, 9.75]];
    T.O.comun(E, 2, bo, [ev], clara, 0.5); T.O.comun(F, 2, bo, [ev], clara); m.con(MAT.piedra, () => { for (const s of [0, 1.1]) m.quad(E.en(s, 7.5, 0), E.en(s, 7.5, -0.5), E.en(s, 9.75, -0.5), E.en(s, 9.75, 0), clara, E.dir(s ? 1 : -1, 0, 0)); for (const [a, b] of [[-0.08, 0.55], [1.18, 0.55]]) m.quad(E.en(a, 9.74, 0.08), E.en(b, 9.99, 0.08), E.en(b, 9.99, -0.58), E.en(a, 9.74, -0.58), '#8d8069', ARRIBA); }); m.con(MAT.metal, () => esfera(m, E.en(0.55, 8.95, -0.25), 0.15, '#4a463c', 10)); }
  // ---- Nave y capillas del crucero ----
  T.muro(f(Tw, B), f(11, B), y, pie, H, C, { h: [vano(7.4, 1, 0, 2.05)], color: PORTON }); T.muro(f(11.5, 0), f(Tw, 0), y, pie, H, C, { h: [cuadro(4, 4.4, 4.6, 5.15)] });
  T.tejado([f(Tw, 0), f(Tw, B), f(W, B), f(W, 0)], y + H, y + HC, 0.12, TJ, MAT.teja);
  { const hc = 5.55; T.muro(f(11, B), f(11, 12.1), y, pie, hc, C); T.muro(f(11, 12.1), f(W, 12.1), y, pie, hc, C); T.muro(f(W, 12.1), f(W, 9), y, pie, hc, C); T.muro(f(W, -2.05), f(11.5, -2.05), y, pie, hc, '#b39c7c', { h: [cuadro(1.8, 2.2, 4.4, 4.95)] }); T.muro(f(11.5, -2.05), f(11.5, 0), y, pie, hc, C);
    const g = (a: number, b: number, h: number): V3 => { const w = f(a, b); return [w[0], y + h, w[1]]; }; T.faldon([g(11.4, -2.2, hc - 0.05), g(W, -2.2, hc - 0.05), g(W, 0.1, H + 0.02), g(11.4, 0.1, H + 0.02)], TJ); T.faldon([g(10.9, 12.25, hc - 0.05), g(W, 12.25, hc - 0.05), g(W, B - 0.1, H + 0.02), g(10.9, B - 0.1, H + 0.02)], TJ);
    // Contrafuertes en talud, uno por costado.
    for (const [s, b0] of [[-1, 0], [1, B]]) { const p = (a: number, v: number, h: number) => g(a, b0 + s * v, h), n = (a: number, v: number): V3 => { const o = f(0, 0), w = f(a, s * v); return [w[0] - o[0], 0.2, w[1] - o[1]]; }; m.con(MAT.piedra, () => { m.quad(p(7.8, 1.7, pie), p(8.7, 1.7, pie), p(8.7, 0.3, 5.2), p(7.8, 0.3, 5.2), '#8a806d', n(0, 1)); for (const a of [7.8, 8.7]) m.quad(p(a, 0, pie), p(a, 1.7, pie), p(a, 0.3, 5.2), p(a, 0, 5.2), '#80765f', n(a > 8 ? 1 : -1, 0)); m.quad(p(7.8, 0, 5.3), p(8.7, 0, 5.3), p(8.7, 0.3, 5.2), p(7.8, 0.3, 5.2), '#8a806d', ARRIBA); }); segs.push([...f(7.8, b0), ...f(7.8, b0 + s * 1.7)] as Segmento, [...f(7.8, b0 + s * 1.7), ...f(8.7, b0 + s * 1.7)] as Segmento, [...f(8.7, b0 + s * 1.7), ...f(8.7, b0)] as Segmento); } }
  // ---- Casa del norte: piñón a poniente por encima de la nave ----
  { const q = [f(W, -3.95), f(W, 9.05), f(26.4, 9.05), f(26.4, -3.95)], h = 9.6, hc = 11.8; T.muro(q[0], q[1], y, pie, h, C, { pico: hc, h: [cuadro(4.3, 5.6, 8.9, 9.75), cuadro(7.4, 8.5, 8.9, 9.7)], color: TABLA }); T.muro(q[1], q[2], y, pie, h, C); T.muro(q[2], q[3], y, pie, h, C, { pico: hc, h: [cuadro(9.2, 10.05, 0, 1.95), cuadro(11.2, 12.05, 0, 1.95), cuadro(9.1, 10.1, 5.4, 6.4), cuadro(10.8, 11.8, 5.5, 6.5), cuadro(9.1, 10.1, 8.2, 9)], color: TABLA }); T.muro(q[3], q[0], y, pie, h, C, { h: [cuadro(8.1, 9.1, 7.1, 8.3), cuadro(7.2, 7.8, 3.3, 4)], color: TABLA }); T.tejado(q, y + h, y + hc, 0.22, TJ, MAT.teja);
    const c = f(18.4, 2.6); m.con(MAT.metal, () => { torno(m, [c[0], y + hc - 0.1, c[1]], [[0.14, 0], [0.14, 0.75], [0.26, 0.8], [0.26, 0.86], [0.02, 1]], 10, HIERRO); }); }
  // ---- Anejo de levante, cuerpo bajo del sur y paso entre alas (los dos últimos, sin foto de sus fachadas: ciegos salvo el paso) ----
  const libre = (q: P2[], h: number, ys: number[], c: string) => { q.forEach((a, k) => T.muro(a, q[(k + 1) % q.length], y, pie, h, c)); T.faldon(q.map(([x, z], k): V3 => [x, y + ys[k], z]), TJ); };
  // Porche de levante (Street View, abril de 2025): pilares de piedra, terraza con barandilla, escalera y faldón de teja.
  const porche = () => {
    const g = (a: number, b: number, h: number): V3 => { const w = f(a, b); return [w[0], y + h, w[1]]; }, A = 26.4, E = 29.8, S = 8.9, HT2 = 3.2;
    for (const b of [0.55, 4.9, S - 0.35]) { const a = E - 0.35, q = [f(a - 0.35, b - 0.35), f(a - 0.35, b + 0.35), f(a + 0.35, b + 0.35), f(a + 0.35, b - 0.35)]; q.forEach((v, k) => T.muro(v, q[(k + 1) % 4], y, pie, 6.55, C)); }
    const bloque = (a0: number, a1: number, b0: number, b1: number, h0: number, h1: number, c: string) => { const q: P2[] = [[a0, b0], [a0, b1], [a1, b1], [a1, b0]]; m.quad(g(a0, b0, h1), g(a0, b1, h1), g(a1, b1, h1), g(a1, b0, h1), c, ARRIBA); m.quad(g(a0, b0, h0), g(a0, b1, h0), g(a1, b1, h0), g(a1, b0, h0), c, [0, -1, 0]); q.forEach((v, k) => { const w = q[(k + 1) % 4], o = g((v[0] + w[0]) / 2, (v[1] + w[1]) / 2, 0), n = g((a0 + a1) / 2, (b0 + b1) / 2, 0); m.quad(g(v[0], v[1], h0), g(w[0], w[1], h0), g(w[0], w[1], h1), g(v[0], v[1], h1), c, [o[0] - n[0], 0, o[2] - n[2]]); }); };
    m.con(MAT.hormigon, () => { bloque(A, A + 1.5, 0.2, S, HT2 - 0.22, HT2, '#9a9486'); bloque(A + 1.5, E - 0.05, 6.6, S, HT2 - 0.22, HT2, '#9a9486'); for (let k = 0; k < 16; k++) { const h = (HT2 * (k + 1)) / 17, b = 1.6 + k * 0.31; bloque(A + 1.6, A + 2.7, b, b + 0.33, Math.max(-0.5, h - 0.4), h, '#958f81'); } });
    m.con(MAT.madera, () => bloque(E - 0.45, E - 0.2, 0.2, S, 6.5, 6.75, '#5b4330'));
    const barra = (l: V3[]) => { for (const dh of [0.95, 0.55, 0.15]) tubo(m, l.map(([x, h, z]): V3 => [x, h + dh, z]), 0.02, HIERRO, 5); for (let k = 0; k + 1 < l.length; k++) { const n = Math.max(1, Math.round(Math.hypot(l[k + 1][0] - l[k][0], l[k + 1][2] - l[k][2]) / 1.1)); for (let i = 0; i <= n; i++) { const p = l[k].map((v, j) => v + ((l[k + 1][j] - v) * i) / n) as V3; tubo(m, [p, [p[0], p[1] + 0.95, p[2]]], 0.018, HIERRO, 5); } } };
    m.con(MAT.metal, () => { barra([g(A + 0.05, 0.25, HT2), g(A + 1.45, 0.25, HT2), g(A + 1.45, 6.6, HT2)]); barra([g(A + 2.7, 1.6, 0.1), g(A + 2.7, 6.6, HT2), g(E - 0.1, 6.6, HT2)]); barra([g(E - 0.1, 6.6, HT2), g(E - 0.1, S - 0.05, HT2), g(A + 0.05, S - 0.05, HT2)]); });
    T.faldon([g(E + 0.35, -0.05, 6.65), g(E + 0.35, S + 0.25, 6.65), g(A - 0.05, S + 0.25, 7.75), g(A - 0.05, -0.05, 7.75)], TJ);
    segs.push([...f(A + 1.6, 1.6), ...f(A + 1.6, 6.6)] as Segmento, [...f(A + 2.7, 1.6), ...f(A + 2.7, 6.6)] as Segmento);
  };
  porche(); libre([f(W, 9), f(W, 12.1), [947.5, -316.6], [946.8, -317.5]], 5, [5.6, 5, 5, 5.6], C); libre([[946.8, -317.5], [952.8, -309.4], [956.8, -312.4], [952.3, -318.5]], 6.4, [6.8, 6.8, 6.8, 6.8], CV);
  // ---- Ala larga: arco del paso y ventanas en arco a poniente, ventanas con contraventana a levante ----
  { const q: P2[] = [[961.6, -315.9], [952.8, -309.4], [966.7, -290.6], [976.9, -295.4]], h = 7, hc = 9, y1 = y + 0.5, seis: P2[][] = [2.2, 4.4, 6.8].map((s) => vano(s, 1.35, 3.9, 5.7)), arco: P2[] = [[1.3, 0], [5.9, 0], ...Array.from({ length: 11 }, (_, k): P2 => { const t = (k / 10) * Math.PI; return [3.6 + Math.cos(t) * 2.3, 1.5 + Math.sin(t) * 1.7]; })];
    T.muro(q[0], q[1], y1, pie, h, CV, { pico: hc }); const P = T.muro(q[1], q[2], y1, pie, h, CV, { h: seis, color: TABLA }); T.muro(q[2], q[3], y1, pie, h, CV, { pico: hc }); const hp = suelo(975.9, -297.6) - y1 + 0.05, NE = T.muro(q[3], q[0], y1, pie, h, CV, { h: [cuadro(0.8, 1.75, hp, hp + 1.95), cuadro(2.2, 3.1, 4.6, 5.7), cuadro(4.6, 5.6, 4.6, 5.8), cuadro(2.4, 3.2, 2, 3.1), cuadro(4.9, 6, 2, 3.2)], color: TABLA });
    // Puerta adintelada de 1573 junto a la torre (ficha SIPCA; sitio aproximado).
    NE.con(m, 43, () => { NE.caja(m, 0.55, 2, hp + 1.95, hp + 2.4, 0, 0.03, '#a09f94', 0.01); NE.caja(m, 0.58, 0.8, hp, hp + 1.95, 0, 0.025, '#a99f8b', 0.01); NE.caja(m, 1.75, 1.97, hp, hp + 1.95, 0, 0.025, '#a99f8b', 0.01); });
    m.con(MAT.vidrio, () => P.fondo(m, arco, 0.012, '#1d1a17')); P.con(m, 43, () => { for (let k = 0; k < 13; k++) { const t = (i: number, r: number): [number, number, number] => { const a = (i / 13) * Math.PI; return [3.6 + Math.cos(a) * (2.3 + r), 1.5 + Math.sin(a) * (1.7 + r), 0.04]; }; m.quad(P.en(...t(k, 0)), P.en(...t(k + 1, 0)), P.en(...t(k + 1, 0.45)), P.en(...t(k, 0.45)), k % 2 ? '#a99f8b' : '#b5ab97', P.n); } });
    T.tejado(q, y1 + h, y1 + hc, 0.2, TJ, MAT.teja); }
  // ---- Ala y torre redonda ----
  { const y2 = suelo(972, -286) + 0.1, q: P2[] = [[964, -289.3], [967, -283], [978.3, -288.5], [976.5, -294.5]], P = T.muro(q[1], q[2], y2, pie, 7, CV, { h: [...[2.5, 4.7, 6.8].map((s) => vano(s, 1.55, 4.1, 6.2)), cuadro(7.05, 7.95, 0, 1.9), cuadro(8.85, 9.35, 1.6, 2.35), cuadro(3.2, 3.65, 1.1, 2.3)], color: TABLA }); T.muro(q[0], q[1], y2, pie, 7, CV); { const s = new Plano(q[0], q[1], y2); T.O.comun(s, 2, [[0, 7], [s.L, 7], [0, 7.95]], [], CV); }
    for (const s of [2.5, 4.7, 6.8]) T.O.rosca(P, s, 5.425, 0.78, 0.26, 0.025, 9, ['#a1957f', '#ada18b'], { tipo: 43 });
    T.faldon([[966.9, y2 + 6.95, -282.8], [978.3, y2 + 6.95, -288.3], [976.5, y2 + 7.9, -294.3], [964, y2 + 7.9, -289.3]], TJ);
    const cx = 978.8, cz = -291.6, R = 2.3, N = 20, HR = 11.5; m.curvo(cx, cz, () => { for (let k = 0; k < N; k++) { const a = (k / N) * 6.2832, b = ((k + 1) / N) * 6.2832, A: P2 = [cx + Math.cos(b) * R, cz + Math.sin(b) * R], D: P2 = [cx + Math.cos(a) * R, cz + Math.sin(a) * R], w = Math.hypot(A[0] - D[0], A[1] - D[1]); m.marco = { ox: A[0] - ((D[0] - A[0]) / w) * (N - k) * w, oz: A[1] - ((D[1] - A[1]) / w) * (N - k) * w, ux: (D[0] - A[0]) / w, uz: (D[1] - A[1]) / w, tipo: 2, L: w, g: y2 }; m.quad([A[0], y2 + pie, A[1]], [D[0], y2 + pie, D[1]], [D[0], y2 + HR, D[1]], [A[0], y2 + HR, A[1]], CV, [A[0] - cx, 0, A[1] - cz]); m.marco = null; segs.push([A[0], A[1], D[0], D[1]]); } });
    m.con(MAT.piedra, () => torno(m, [cx, y2, cz], [[R - 0.05, HR - 0.06], [R + 0.2, HR - 0.04], [R + 0.2, HR + 0.1], [0.05, HR + 1]], N, '#6f6a5f', 0, false));
    // Ventanucos de la torre, al sudeste.
    for (const [g, h] of [[0.95, 10], [1.55, 7.6], [1.05, 3.6]]) { const n: P2 = [Math.cos(g), Math.sin(g)], u: P2 = [n[1], -n[0]], V = new Plano([cx + n[0] * (R + 0.02) - u[0] * 0.3, cz + n[1] * (R + 0.02) - u[1] * 0.3], [cx + n[0] * (R + 0.02) + u[0] * 0.3, cz + n[1] * (R + 0.02) + u[1] * 0.3], y2); V.con(m, 43, () => V.caja(m, 0, 0.6, h - 0.35, h + 0.35, -0.1, 0.02, '#a1957f')); m.con(MAT.vidrio, () => V.rect(m, 0.14, 0.46, h - 0.2, h + 0.2, 0.026, HUECO)); } }
}

export function mallaFase2(m: Malla, suelo: Suelo, segs: Segmento[]) { crucero(m, suelo, segs); sanClemente(m, suelo, segs); bruis(m, suelo, segs); }

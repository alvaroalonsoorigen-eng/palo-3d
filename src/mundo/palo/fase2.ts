/** Palo, fase 2.1: lugares emblemáticos en versión simple. Crucero del atrio, ermita de San Clemente y santuario de Bruis.
 *  Plantas: Catastro (Bruis), plano publicado y ortofoto (San Clemente). Alturas: láser del IGN y proporción de las fotos.
 *  ESTIMADO: sitio exacto del crucero (1 a 2 m) y huecos de Bruis (0,5 a 1 m). Lo que no se ve en foto va sin huecos. */
import { MAT, matiz, type Malla, type V3 } from '../malla';
import { ciruelo } from './barrioDetalle';
import type { Segmento } from '../edificios';
import { hojas } from '../piezas';
import { ARRIBA, cuadro, esfera, HIERRO, obra, type P2, Plano, torno, tubo, vano } from '../obra';

type Suelo = (x: number, z: number) => number;
type Muro = { h?: P2[][]; pico?: number; c?: string; tipo?: number; hondo?: number; color?: string };
const HUECO = '#24211e', TABLA = '#6b4a33', PINO = '#8c5a35';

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
/** Campana de bronce con su yugo de madera, colgada en un hueco. `h` es la altura de la boca. */
const campana = (m: Malla, P: Plano, s: number, h: number, v: number, k: number) => { m.con(MAT.metal, () => { torno(m, P.en(s, h, v), [[0.24 * k, 0], [0.2 * k, 0.08 * k], [0.15 * k, 0.22 * k], [0.13 * k, 0.36 * k], [0.02, 0.42 * k]], 10, '#57564a'); tubo(m, [P.en(s, h - 0.06 * k, v), P.en(s, h + 0.2 * k, v)], 0.025 * k, HIERRO, 5); }); m.con(MAT.madera, () => { P.caja(m, s - 0.3 * k, s + 0.3 * k, h + 0.42 * k, h + 0.56 * k, v - 0.07, v + 0.07, '#4a3d31'); P.caja(m, s - 0.17 * k, s + 0.17 * k, h + 0.56 * k, h + 0.74 * k, v - 0.06, v + 0.06, '#4a3d31'); }); };
/** Tira de suelo (camino, hierba) tendida sobre el terreno. */
export const tira = (m: Malla, suelo: Suelo, l: P2[], w: number | number[], mat: number, c: string, dy = 0.03) => { const Q: [P2, P2, number][] = []; l.slice(1).forEach((b, k) => { const a = l[k], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2)), u: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], W = (i: number) => (typeof w === 'number' ? w : w[k] + ((w[k + 1] - w[k]) * i) / n) / 2; for (let i = k ? 1 : 0; i <= n; i++) { const p: P2 = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], r = W(i); Q.push([[p[0] - u[1] * r, p[1] + u[0] * r], [p[0] + u[1] * r, p[1] - u[0] * r], i]); } }); const e = (p: P2): V3 => [p[0], suelo(p[0], p[1]) + dy, p[1]]; m.con(mat, () => { for (let k = 0; k + 1 < Q.length; k++) { const [a, b] = Q[k], [d, f] = Q[k + 1], md = (p: P2, q: P2): P2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; m.quad(e(a), e(md(a, b)), e(md(d, f)), e(d), c, ARRIBA); m.quad(e(md(a, b)), e(b), e(f), e(md(d, f)), c, ARRIBA); } }); };
/** Árbol de poda antigua: tronco corto y agrietado, cruz gruesa, brazos que se abren en copa y un haz de varas finas hacia arriba con la hoja apuntando (Street View, abril de 2025). */
const mocho = (m: Malla, suelo: Suelo, p: P2, H: number, sem: number, ladeo: P2 = [0, 0]) => { const y = suelo(...p), al = (k: number) => { const s = Math.sin(sem * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); }, T = '#645c4f', V = '#5a4f42', cy = H * 0.36, cruz: V3 = [p[0] + ladeo[0], y + cy, p[1] + ladeo[1]], brotes: V3[] = [];
  m.con(MAT.madera, () => { tubo(m, [[p[0], y - 0.2, p[1]], [p[0] + ladeo[0] * 0.2, y + 0.18, p[1] + ladeo[1] * 0.2]], 0.31, T, 10, 0.22); tubo(m, [[p[0] + ladeo[0] * 0.2, y + 0.15, p[1] + ladeo[1] * 0.2], [p[0] + ladeo[0] * 0.6 + 0.04, y + cy * 0.55, p[1] + ladeo[1] * 0.6], cruz], 0.22, T, 10, 0.2); esfera(m, cruz, 0.27, T, 9);
    const N = 7; for (let k = 0; k < N; k++) { const a = (k / N) * 6.2832 + al(k) * 0.6, r = 0.75 + al(k + 9) * 0.55, h = H * (0.2 + al(k + 20) * 0.12), A = (t: number, g: number, u: number): V3 => [cruz[0] + Math.cos(a + g) * r * t, cruz[1] + h * u, cruz[2] + Math.sin(a + g) * r * t], c = A(1, 0.1, 1); tubo(m, [cruz, A(0.55, -0.08, 0.38), c], 0.125, T, 7, 0.075); esfera(m, c, 0.12, V, 7);
      for (let j = 0; j < 3; j++) { const b = a + (j - 1) * 0.75 + (al(k * 7 + j) - 0.5) * 0.4, w = 0.35 + al(k * 5 + j) * 0.4, e: V3 = [c[0] + Math.cos(b) * w, c[1] + H * (0.1 + al(k * 3 + j) * 0.09), c[2] + Math.sin(b) * w]; tubo(m, [c, [(c[0] + e[0]) / 2 + 0.04, (c[1] + e[1]) / 2 - 0.03, (c[2] + e[2]) / 2], e], 0.06, V, 5, 0.038); esfera(m, e, 0.065, V, 5);
        for (let i = 0; i < 6; i++) { const q = k * 41 + j * 13 + i, g = b + (al(q) - 0.5) * 2.2, v = 0.12 + al(q + 3) * 0.42, L = H * (0.13 + al(q + 5) * 0.17), f: V3 = [e[0] + Math.cos(g) * v, e[1] + L, e[2] + Math.sin(g) * v]; tubo(m, [e, [e[0] + Math.cos(g) * v * 0.7, e[1] + L * 0.45, e[2] + Math.sin(g) * v * 0.7], f], 0.013, '#6d5d49', 3, 0.004); brotes.push(e, f); } } } });
  m.con(MAT.hoja, () => hojas(m, 900, sem * 41, 0.055, ['#8a9b4c', '#76893e', '#a0ae62', '#6b6a3a'], (a, b) => { const k = Math.floor(a * (brotes.length / 2)) * 2, e = brotes[k], f = brotes[k + 1], t = 0.25 + 0.75 * b, g = a * 911; return { p: [e[0] + (f[0] - e[0]) * t, e[1] + (f[1] - e[1]) * t, e[2] + (f[2] - e[2]) * t], n: [Math.cos(g), 0.6, Math.sin(g)] }; })); };

function bruis(m: Malla, suelo: Suelo, segs: Segmento[]) {
  const T0 = taller2(m, segs), T: typeof T0 = { ...T0, muro: (a, b, y, pie, alto, c, o = {}) => T0.muro(a, b, y, pie, alto, c, { tipo: 49, ...o }) }, f = marco([922.9, -322.5], [0.986, -0.171]), C = '#cfc7b8', CV = '#cbbda2', REV = '#c9b592', TJ = '#ab967c', TEJAS = ['#b39c80', '#a08a70', '#bfa98c', '#8f7c66'], y = suelo(...f(0, 5)) + 0.35, B = 10.55, H = 6, HC = 8, Tw = 2.4, HT = 10;
  const pie = -1.8, W = 15.7, clara = '#d6cfc0';
  // ---- Torres de los pies, con cubierta de teja a cuatro aguas y cruz ----
  for (const b of [0, B - Tw]) {
    const q = [f(0, b), f(0, b + Tw), f(Tw, b + Tw), f(Tw, b)]; q.forEach((a, k) => T.muro(a, q[(k + 1) % 4], y, pie, HT, k ? C : clara, k ? {} : { h: [vano(Tw / 2, 0.72, 8.2, 9.6), cuadro(Tw / 2 - 0.05, Tw / 2 + 0.05, 6.6, 7)] }));
    const c = f(Tw / 2, b + Tw / 2), e = [f(-0.25, b - 0.25), f(-0.25, b + Tw + 0.25), f(Tw + 0.25, b + Tw + 0.25), f(Tw + 0.25, b - 0.25)], alto = (p: P2, h: number): V3 => [p[0], y + h, p[1]];
    e.forEach((a, k) => { const j = e[(k + 1) % 4], n: V3 = [(a[0] + j[0]) / 2 - c[0], 0, (a[1] + j[1]) / 2 - c[1]]; m.con(MAT.teja, () => m.tri(alto(a, HT + 0.1), alto(j, HT + 0.1), alto(c, HT + 1.05), matiz(TJ, k / 4, 0.08), ARRIBA)); m.con(MAT.piedra, () => { m.quad(alto(a, HT - 0.04), alto(j, HT - 0.04), alto(j, HT + 0.1), alto(a, HT + 0.1), '#7d6552', n); m.tri(alto(a, HT - 0.04), alto(j, HT - 0.04), alto(c, HT - 0.04), '#75604d', [0, -1, 0]); }); });
    m.con(MAT.piedra, () => torno(m, [c[0], y + HT + 0.95, c[1]], [[0.17, 0], [0.03, 0.6]], 6, '#8d8069')); T.O.cruz([c[0], y + HT + 1.5, c[1]], [0.171, 0, 0.986], 0.5, 0.3, false, 0.012);
    const o = new Plano(q[0], q[1], y); campana(m, o, Tw / 2, 8.75, -0.17, 1);
    e.forEach((a, k) => { const A = new Plano(a, e[(k + 1) % 4], y); T.O.tejas(A, 0, A.L, HT + 0.1, 0.05, 0.3, TEJAS, 0.092, 0.4); });
  }
  // ---- Pórtico de tres arcos y fachada de los pies con óculo y espadaña ----
  { const P = new Plano(f(0.2, Tw), f(0.2, B - Tw), y), l = P.L, c = l / 2, hs = [vano(c - 1.75, 1.15, 0, 2.35), vano(c, 1.45, 0, 2.75), vano(c + 1.75, 1.15, 0, 2.35)];
    T.O.comun(P, 3, [[0, pie], [l, pie], [l, 3.35], [0, 3.35]], hs, '#dedad0', 0.45);
    // Pilares de piedra gris azulada hasta el arranque de los arcos, impostas y placa, como en la foto.
    P.con(m, 43, () => { for (const [a, b] of [[0.01, c - 2.325], [c - 1.175, c - 0.725], [c + 0.725, c + 1.175], [c + 2.325, l - 0.01]]) for (let k = 0; k < 6; k++) P.caja(m, a, b, k * 0.3 + 0.005, (k + 1) * 0.3 - 0.005, -0.02, 0.02, ['#949ca0', '#a3a8a8', '#8a9296'][(k + Math.round(a * 3)) % 3]); for (const s of [-1, 1]) P.caja(m, c + s * 0.95 - 0.27, c + s * 0.95 + 0.27, 1.8, 1.9, -0.02, 0.05, '#a3a8a8'); P.caja(m, c - 0.22, c + 0.22, 3.04, 3.24, 0, 0.025, '#8f9698'); }); for (const [s, r, h] of [[-1.75, 0.575, 1.775], [0, 0.725, 2.025], [1.75, 0.575, 1.775]]) T.O.rosca(P, c + s, h, r, 0.26, 0.02, 9, ['#949ca0', '#a3a8a8', '#8a9296'], { tipo: 43 });
    segs.push([...f(0.2, Tw), ...f(0.2, Tw + 0.5)] as Segmento, [...f(0.2, B - Tw - 0.5), ...f(0.2, B - Tw)] as Segmento);
    const Z = new Plano(f(Tw - 0.2, Tw), f(Tw - 0.2, B - Tw), y); T.O.comun(Z, 49, [[0, pie], [l, pie], [l, HC - (HC - H) * (l / B)], [c, HC], [0, HC - (HC - H) * (l / B)]], [vano(c, 1.7, 0, 2.6), Array.from({ length: 14 }, (_, k): P2 => [c + Math.cos((k / 14) * 6.2832) * 0.36, 5.2 + Math.sin((k / 14) * 6.2832) * 0.36])], clara, 0.3);
    { // Puerta de tablas claveteada con postigo, y hornacina con la Virgen sobre la clave (ficha SIPCA, foto 5).
      const VC = ['#54301f', '#4a2a1c', '#5e3825'], cab = (s: number) => 1.75 + Math.sqrt(Math.max(0, 0.7225 - (s - c) ** 2)); T.O.hojaTablas(Z, c - 0.85, c + 0.85, 0.02, cab, -0.2, 9, VC);
      m.con(MAT.metal, () => { for (let i = 0; i < 9; i++) for (let k = 0; k < 10; k++) { const s0 = c - 0.76 + i * 0.19, h = 0.16 + k * 0.255; if (h > cab(s0) - 0.07 || (Math.abs(s0 - c) < 0.36 && h > 0.2 && h < 1.75 && k % 3)) continue; Z.caja(m, s0 - 0.016, s0 + 0.016, h - 0.016, h + 0.016, -0.2, -0.178, '#2a2320', 0.006); } });
      m.con(MAT.madera, () => { for (const [a, b, h0, h1] of [[c - 0.4, c - 0.36, 0.08, 1.8], [c + 0.36, c + 0.4, 0.08, 1.8], [c - 0.4, c + 0.4, 1.8, 1.86]]) Z.caja(m, a, b, h0, h1, -0.2, -0.17, '#3d2317'); });
      Z.con(m, 43, () => { for (const l of [-1, 1]) for (let k = 0; k < 4; k++) Z.caja(m, l < 0 ? c - 1.47 : c + 0.86, l < 0 ? c - 0.86 : c + 1.47, k * 0.437 + 0.005, (k + 1) * 0.437 - 0.005, 0, 0.035, ['#c8b48f', '#bda985', '#d0bd99'][(k + (l > 0 ? 1 : 0)) % 3], 0.008); Z.caja(m, c - 0.2, c + 0.2, 3.28, 3.48, 0.02, 0.09, '#cbbb9b', 0.02); Z.caja(m, c - 0.22, c + 0.22, 3.48, 4.02, 0.02, 0.08, '#d3c6a8', 0.02); });
      m.con(MAT.enfoscado, () => { Z.rect(m, c - 0.12, c + 0.12, 3.55, 3.95, 0.083, '#5fa7a0'); Z.rect(m, c - 0.05, c + 0.05, 3.58, 3.88, 0.086, '#c98a4b'); Z.rect(m, c - 0.025, c + 0.025, 3.84, 3.91, 0.088, '#e2c79a'); }); } m.con(MAT.vidrio, () => Z.rect(m, c - 0.4, c + 0.4, 4.8, 5.6, -0.28, HUECO)); T.O.rosca(Z, c, 1.75, 0.86, 0.61, 0.035, 9, ['#cbb792', '#bfab86', '#d2c09b'], { tipo: 43 }); segs.push([...Z.a, ...f(Tw - 0.2, B - Tw)] as Segmento);
    // Enlucido blanco por dentro del pórtico.
    T.O.comun(Z, 3, [[0, 0], [l, 0], [l, 3.5], [0, 3.5]], [vano(c, 2.72, 0, 3.12)], '#dedad0', 0, 0.02); for (const [a, b] of [[f(0.65, Tw + 0.02), f(Tw - 0.2, Tw + 0.02)], [f(Tw - 0.2, B - Tw - 0.02), f(0.65, B - Tw - 0.02)]] as [P2, P2][]) for (const w of [new Plano(a, b, y), new Plano(b, a, y)]) T.O.comun(w, 3, [[0, 0], [w.L, 0], [w.L, 3.5], [0, 3.5]], [], '#dedad0');
    T.O.tejas(new Plano(f(-0.2, Tw), f(-0.2, B - Tw), y), 0.02, l - 0.02, 3.47, 0.05, 0.3, TEJAS);
    const g = (a: number, b: number, h: number): V3 => { const w = f(a, b); return [w[0], y + h, w[1]]; }; T.faldon([g(-0.2, Tw, 3.35), g(-0.2, B - Tw, 3.35), g(Tw - 0.2, B - Tw, 3.95), g(Tw - 0.2, Tw, 3.95)], TJ);
    m.con(MAT.losa, () => m.quad(g(0, Tw, 0), g(0, B - Tw, 0), g(Tw, B - Tw, 0), g(Tw, Tw, 0), '#8b8375', ARRIBA));
    // Explanada en rampa suave hasta la hierba y banco bajo de piedra junto a la torre sur.
    m.con(MAT.losa, () => { for (let k = 0; k < 6; k++) { const b0 = 0.4 + k * 1.66, b1 = b0 + 1.66, s = (b: number): V3 => { const w = f(-3.4, b); return [w[0], suelo(...w) + 0.03, w[1]]; }; m.quad(g(0.1, b0, 0), g(0.1, b1, 0), s(b1), s(b0), '#978f80', ARRIBA); } });
    m.con(MAT.piedra, () => new Plano(f(-0.02, B - 2.3), f(-0.02, B - 0.1), y).caja(m, 0, 2.2, -0.5, 0.42, 0, 0.5, '#8b8474'));
    // Espadaña sobre el piñón.
    const E = new Plano(f(Tw - 0.2, B / 2 - 0.55), f(Tw - 0.2, B / 2 + 0.55), y), ev = vano(0.55, 0.42, 8.5, 9.35, 10), F = new Plano(f(Tw + 0.3, B / 2 + 0.55), f(Tw + 0.3, B / 2 - 0.55), y), bo: P2[] = [[0, 7.5], [1.1, 7.5], [1.1, 9.75], [0.55, 9.95], [0, 9.75]];
    T.O.comun(E, 49, bo, [ev], clara, 0.5); T.O.comun(F, 49, bo, [ev], clara); m.con(MAT.piedra, () => { for (const s of [0, 1.1]) m.quad(E.en(s, 7.5, 0), E.en(s, 7.5, -0.5), E.en(s, 9.75, -0.5), E.en(s, 9.75, 0), clara, E.dir(s ? 1 : -1, 0, 0)); for (const [a, b] of [[-0.08, 0.55], [1.18, 0.55]]) { const q = [E.en(a, 9.72, 0.1), E.en(b, 10.06, 0.1), E.en(b, 10.06, -0.6), E.en(a, 9.72, -0.6)], s = q.map(([x, h, z]): V3 => [x, h + 0.09, z]); m.quad(s[0], s[1], s[2], s[3], '#7f7563', ARRIBA); m.quad(q[0], q[1], q[2], q[3], '#6f6656', [0, -1, 0]); m.quad(q[0], q[1], s[1], s[0], '#776d5b', E.n); m.quad(q[2], q[3], s[3], s[2], '#776d5b', F.n); m.quad(q[3], q[0], s[0], s[3], '#776d5b', E.dir(a < 0.5 ? -1 : 1, 0, 0)); } }); campana(m, E, 0.55, 8.72, -0.25, 0.55); }
  // ---- Nave y capillas del crucero ----
  T.muro(f(Tw, B), f(11, B), y, pie, H, REV, { tipo: 7, h: [vano(7.4, 1, 0, 2.05)], color: '#3c2430' }); T.muro(f(11.5, 0), f(Tw, 0), y, pie, H, REV, { tipo: 7, h: [cuadro(4, 4.4, 4.6, 5.15)] });
  T.tejado([f(Tw, 0), f(Tw, B), f(W, B), f(W, 0)], y + H, y + HC, 0.12, TJ, MAT.teja);
  { const hc = 5.55; T.muro(f(11, B), f(11, 12.1), y, pie, hc, C); T.muro(f(11, 12.1), f(W, 12.1), y, pie, hc, C); T.muro(f(W, 12.1), f(W, 9), y, pie, hc, C); T.muro(f(W, -2.05), f(11.5, -2.05), y, pie, hc, '#c4a57a', { tipo: 7, h: [cuadro(1.8, 2.2, 4.4, 4.95)] }); T.muro(f(11.5, -2.05), f(11.5, 0), y, pie, hc, C);
    const g = (a: number, b: number, h: number): V3 => { const w = f(a, b); return [w[0], y + h, w[1]]; }; T.faldon([g(11.4, -2.2, hc - 0.05), g(W, -2.2, hc - 0.05), g(W, 0.1, H + 0.02), g(11.4, 0.1, H + 0.02)], TJ); T.faldon([g(10.9, 12.25, hc - 0.05), g(W, 12.25, hc - 0.05), g(W, B - 0.1, H + 0.02), g(10.9, B - 0.1, H + 0.02)], TJ);
    // Contrafuertes en talud, uno por costado.
    for (const [s, b0] of [[-1, 0], [1, B]]) { const p = (a: number, v: number, h: number) => g(a, b0 + s * v, h), n = (a: number, v: number): V3 => { const o = f(0, 0), w = f(a, s * v); return [w[0] - o[0], 0.2, w[1] - o[1]]; }; const apa = (o: V3, ux: number, uz: number) => { m.marco = { ox: o[0], oz: o[2], ux, uz, tipo: 49, L: 1.7, g: y }; }; apa(p(7.8, 1.7, 0), 0.986, -0.171); m.quad(p(7.8, 1.7, pie), p(8.7, 1.7, pie), p(8.7, 0.3, 5.2), p(7.8, 0.3, 5.2), C, n(0, 1)); for (const a of [7.8, 8.7]) { apa(p(a, 0, 0), 0.171, 0.986); m.quad(p(a, 0, pie), p(a, 1.7, pie), p(a, 0.3, 5.2), p(a, 0, 5.2), C, n(a > 8 ? 1 : -1, 0)); } m.marco = null; m.con(MAT.piedra, () => { m.quad(p(7.8, 0, 5.3), p(8.7, 0, 5.3), p(8.7, 0.3, 5.2), p(7.8, 0.3, 5.2), '#8a806d', ARRIBA); }); segs.push([...f(7.8, b0), ...f(7.8, b0 + s * 1.7)] as Segmento, [...f(7.8, b0 + s * 1.7), ...f(8.7, b0 + s * 1.7)] as Segmento, [...f(8.7, b0 + s * 1.7), ...f(8.7, b0)] as Segmento); } }
  // ---- Casa del norte: piñón a poniente por encima de la nave ----
  { const q = [f(W, -3.95), f(W, 9.05), f(26.4, 9.05), f(26.4, -3.95)], h = 9.6, hc = 11.8; T.muro(q[0], q[1], y, pie, h, C, { pico: hc, h: [cuadro(4.3, 5.6, 8.9, 9.75), cuadro(7.4, 8.5, 8.9, 9.7)], color: TABLA }); const S = T.muro(q[1], q[2], y, pie, h, C, { h: [1.7, 3.6, 5.5].map((s) => vano(s, 1.3, 4.2, 6.3)), color: PINO }); for (const s of [1.7, 3.6, 5.5]) T.O.rosca(S, s, 5.65, 0.66, 0.26, 0.025, 9, ['#a1957f', '#ada18b'], { tipo: 43 }); m.con(MAT.vidrio, () => S.fondo(m, Array.from({ length: 12 }, (_, k): P2 => [5.5 + Math.cos(k * 0.5236) * 0.32, 2 + Math.sin(k * 0.5236) * 0.32]), 0.012, HUECO)); T.muro(q[2], q[3], y, pie, h, C, { pico: hc, h: [cuadro(9.2, 10.05, 0, 1.95), cuadro(11.2, 12.05, 0, 1.95), cuadro(9.1, 10.1, 5.4, 6.4), cuadro(10.8, 11.8, 5.5, 6.5), cuadro(9.1, 10.1, 8.2, 9)], color: TABLA }); T.muro(q[3], q[0], y, pie, h, C, { h: [cuadro(8.1, 9.1, 7.1, 8.3), cuadro(7.2, 7.8, 3.3, 4)], color: TABLA }); T.tejado(q, y + h, y + hc, 0.22, TJ, MAT.teja);
    const c = f(18.4, 2.6); m.con(MAT.metal, () => { torno(m, [c[0], y + hc - 0.1, c[1]], [[0.14, 0], [0.14, 0.75], [0.26, 0.8], [0.26, 0.86], [0.02, 1]], 10, HIERRO); }); }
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
  porche();
  // ---- Porche del sur, bajo la terraza de las tres puertas en arco (foto del blog «Historias de Palo») ----
  { const q: P2[] = [[940.2, -316.2], [940.4, -313.2], [943.7, -313.9], [947.5, -316.6], [946.8, -317.4]], hs = 4.15, V = (p: P2, h: number): V3 => [p[0], y + h, p[1]];
    m.con(MAT.hormigon, () => { for (const [h, n] of [[hs, 1], [hs - 0.22, -1]]) for (let k = 1; k < 4; k++) m.tri(V(q[0], h), V(q[k], h), V(q[k + 1], h), n > 0 ? '#a29b8c' : '#7d6a52', [0, n, 0]); });
    for (const k of [1, 2]) { const B2 = new Plano(q[k], q[k + 1], y); m.con(MAT.madera, () => B2.caja(m, 0, B2.L, hs - 0.24, hs + 0.02, -0.12, 0.03, '#6b3f2a')); m.con(MAT.metal, () => { for (const h of [0.12, 0.98]) tubo(m, [B2.en(0, hs + h, -0.05), B2.en(B2.L, hs + h, -0.05)], 0.02, HIERRO, 5); const n = Math.round(B2.L / 0.14); for (let i = 0; i <= n; i++) tubo(m, [B2.en((B2.L * i) / n, hs, -0.05), B2.en((B2.L * i) / n, hs + 0.98, -0.05)], i % 10 ? 0.008 : 0.018, HIERRO, 4); }); }
    for (const [x, z] of [[940.75, -313.65], [943.65, -314.25]]) { const e: P2[] = [[-0.3, -0.3], [-0.3, 0.3], [0.3, 0.3], [0.3, -0.3]]; e.forEach(([a, b], k) => { const [c, d] = e[(k + 1) % 4]; T.muro([x + a, z + b], [x + c, z + d], y, pie, hs - 0.22, CV); }); }
    // Mesa de piedra ante la pared.
    const c: P2 = [944.4, -315.6], g = suelo(...c), M2 = new Plano([c[0] - 0.8, c[1] + 0.2], [c[0] + 0.8, c[1] - 0.2], g); m.con(MAT.piedra, () => { M2.caja(m, 0, 1.65, 0.72, 0.84, -0.35, 0.35, '#aba595', 0.01); M2.caja(m, 0.55, 1.1, -0.2, 0.72, -0.18, 0.18, '#9a9384'); }); }
  // ---- Pasadizo entre la casa y el ala larga: arco grande de lado a lado y tres ventanas en arco encima ----
  { const A1: P2 = [947.5, -316.6], B1: P2 = [952.8, -309.4], B2: P2 = [956.8, -312.4], A2: P2 = [952.3, -318.5], yl = y + 0.85, H3 = 6.2, P = new Plano(A1, B1, yl), N = new Plano(B2, A2, yl), LS = 2.75, RS = 2, LN = 5.7, RN = 1.75;
    const arco = (s: number, r: number, k: number, top: number): P2[] => [[s - r, -0.35], [s + r, -0.35], ...Array.from({ length: 17 }, (_, i): P2 => { const a = (i / 16) * Math.PI; return [s + Math.cos(a) * r, k + Math.sin(a) * (top - k)]; })];
    const aS = arco(LS, RS, 1, 2.85), aN = arco(LN, RN, 1.05, 2.8), ven = [1.45, 3.45, 5.45].map((s) => vano(s, 1.2, 3.75, 5.35));
    T.O.comun(P, 49, [[0, pie], [P.L, pie], [P.L, H3], [0, H3]].map(([s, h]): P2 => [s, h]), [aS, ...ven], CV, [0.6, 0.25, 0.25, 0.25]); m.con(MAT.madera, () => ven.forEach((v) => P.fondo(m, v, -0.24, PINO)));
    T.O.comun(N, 49, [[0, pie], [N.L, pie], [N.L, H3], [0, H3]].map(([s, h]): P2 => [s, h]), [aN], CV, 0.6);
    const dov = (Q: Plano, s: number, r: number, k: number, top: number) => Q.con(m, 43, () => { for (let i = 0; i < 15; i++) { const t = (j: number, g: number): [number, number, number] => { const a = (j / 15) * Math.PI; return [s + Math.cos(a) * (r + g), k + Math.sin(a) * (top - k + g), 0.025]; }; m.quad(Q.en(...t(i, 0)), Q.en(...t(i + 1, 0)), Q.en(...t(i + 1, 0.36)), Q.en(...t(i, 0.36)), ['#aba18d', '#9d937f', '#b5ab98'][i % 3], Q.n); } });
    dov(P, LS, RS, 1, 2.85); dov(N, LN, RN, 1.05, 2.8); for (const s of [1.45, 3.45, 5.45]) T.O.rosca(P, s, 4.75, 0.61, 0.22, 0.02, 9, ['#a1957f', '#ada18b'], { tipo: 43 });
    // Interior: dos paredes y bóveda rebajada en sombra.
    const S0 = (i: number) => { const p = aS[i + 2]; return P.en(p[0], p[1], -0.6); }, N0 = (i: number) => { const p = aN[18 - i]; return N.en(p[0], p[1], -0.6); }, cen = P.en(LS, 1, -2.5);
    const W1 = (a: V3, b: V3) => { const n: V3 = [cen[0] - (a[0] + b[0]) / 2, 0, cen[2] - (a[2] + b[2]) / 2]; m.con(MAT.piedra, () => m.quad([a[0], yl - 0.9, a[2]], [b[0], yl - 0.9, b[2]], b, a, '#5d5444', n)); };
    W1(S0(0), N0(0)); W1(S0(16), N0(16)); m.con(MAT.piedra, () => { for (let i = 0; i < 16; i++) m.quad(S0(i), S0(i + 1), N0(i + 1), N0(i), '#564d3f', [cen[0] - S0(i)[0], -2, cen[2] - S0(i)[2]]); });
    for (const [Q, a, b] of [[P, 0, LS - RS], [P, LS + RS, P.L], [N, 0, LN - RN], [N, LN + RN, N.L]] as [Plano, number, number][]) { const c = Q.en(a, 0, 0), d = Q.en(b, 0, 0); segs.push([c[0], c[2], d[0], d[2]]); } { const a = S0(0), b = N0(0), c = S0(16), d = N0(16); segs.push([a[0], a[2], b[0], b[2]], [c[0], c[2], d[0], d[2]]); }
    T.tejado([A1, B1, B2, A2], yl + H3, yl + H3 + 1, 0.2, TJ, MAT.teja); T.O.tejas(P, 0.1, P.L - 0.1, H3 + 0.02, 0.18, 0.3, TEJAS); }
  // ---- Ala larga: tres plantas; a mediodía, balcones, puertas y dinteles medidos sobre la foto del blog; a levante, ventanas con contraventana ----
  { const q: P2[] = [[961.6, -315.9], [952.8, -309.4], [966.7, -290.6], [976.9, -295.4]], h = 7.3, hc = 9.3, y1 = y + 1.4, L = Math.hypot(13.9, 18.8), g = (s: number) => suelo(952.8 + 0.594 * s - 0.24, -309.4 + 0.804 * s + 0.18) - y1 + 0.03;
    const baja: [number, number, number, number][] = [[8.45, 9.4, 0.6, 1.6], [12.3, 13.5, 0.7, 1.7], [15, 15.65, 1, 1.55]], alta: [number, number, number, number][] = [[3.05, 4.05, 3.2, 4.2], [20.75, 21.6, 3.5, 4.5]], bal: [number, number][] = [[7.35, 8.25], [13.2, 14.2], [16.8, 18]], bajoTeja: [number, number][] = [[2.3, 3.4], [5.5, 6.2], [7.6, 8.8], [11.4, 12.5], [16.3, 17.5], [21, 21.8]];
    const HB = 2.55, hs: P2[][] = [...baja.map(([a, b, c, d]) => cuadro(a, b, c + g(a), d + g(a))), ...alta.map(([a, b, c, d]) => cuadro(a, b, c + 0.2, d + 0.2)), ...bal.map(([a, b]) => cuadro(a, b, HB, HB + 1.95)), ...bajoTeja.map(([a, b]) => cuadro(a, b, 5.75, 6.6)), cuadro(18.2, 19.15, g(18.6), g(18.6) + 2.02), vano(4.65, 1.15, g(4.6), g(4.6) + 2.05)];
    T.muro(q[0], q[1], y1, pie, h, CV, { pico: hc }); const P = T.muro(q[1], q[2], y1, pie, h, CV, { h: hs, color: PINO, hondo: 0.32 }); T.muro(q[2], q[3], y1, pie, h, CV, { pico: hc });
    T.O.rosca(P, 4.65, g(4.6) + 1.475, 0.59, 0.36, 0.025, 9, ['#a99f8b', '#b5ab97', '#9d937f'], { tipo: 43 });
    m.con(MAT.madera, () => { for (const [a, b, h1] of [...baja.slice(0, 2).map(([a, b, , d]) => [a, b, d + g(a)]), ...alta.map(([a, b, , d]) => [a, b, d + 0.2]), ...bal.slice(1).map(([a, b]) => [a, b, HB + 1.95]), [18.2, 19.15, g(18.6) + 2.02]]) P.caja(m, a - 0.22, b + 0.22, h1, h1 + 0.17, -0.1, 0.035, '#9a6a3c'); });
    for (const [a, b] of bal) { m.con(MAT.hormigon, () => P.caja(m, a - 0.12, b + 0.12, HB - 0.14, HB, 0, 0.32, '#a8a497')); m.con(MAT.metal, () => { const e = (s: number, v: number, k: number) => P.en(s, HB + k, v), l: P2[] = [[a - 0.08, 0], [a - 0.08, 0.28], [b + 0.08, 0.28], [b + 0.08, 0]]; for (const k of [0.1, 1]) tubo(m, l.map(([s, v]) => e(s, v, k)), 0.016, HIERRO, 4); const n = Math.round((b - a) / 0.11); for (let i = 0; i <= n; i++) { const s = a - 0.08 + ((b - a + 0.16) * i) / n; tubo(m, [e(s, 0.28, 0.02), e(s, 0.28, 1)], 0.008, HIERRO, 4); } }); }
    m.con(MAT.piedra, () => { for (const [a, b, c] of [...baja.map(([a, b, c]) => [a, b, c + g(a)]), ...bajoTeja.map(([a, b]) => [a, b, 5.75])]) P.caja(m, a - 0.08, b + 0.08, c - 0.09, c, -0.05, 0.04, '#a59b86'); });
    // Bajantes, canalón, farolas, banco corrido, mesa larga y barandilla.
    m.con(MAT.metal, () => { for (const s of [0.45, 19.75]) tubo(m, [P.en(s, h - 0.12, 0.2), P.en(s, h - 0.45, 0.07), P.en(s, g(s), 0.07)], 0.05, '#8f979b', 6); tubo(m, [P.en(0, h - 0.1, 0.22), P.en(L, h - 0.1, 0.22)], 0.065, '#8f979b', 6); });
    T.O.farolPared(P, 0.75, 3.75, 1); T.O.farolPared(P, 18.6, 4.35, 1); T.O.tejas(P, 0.05, L - 0.05, h + 0.02, 0.18, 0.3, TEJAS);
    m.con(MAT.piedra, () => { P.caja(m, 9.8, 16.4, g(13) - 0.5, g(13) + 0.3, 0.9, 1.4, '#9d9584'); P.caja(m, 11, 17, g(14) + 0.66, g(14) + 0.78, 1.75, 2.45, '#aaa392'); for (const s of [11.6, 14, 16.3]) P.caja(m, s, s + 0.35, g(14) - 0.4, g(14) + 0.66, 1.9, 2.3, '#968e7d'); });
    m.con(MAT.metal, () => { const v = [0.5, 1.6, 2.7, 3.8, 4.8], e = (w: number, k: number): V3 => { const p = P.en(20.4, 0, w); return [p[0], suelo(p[0], p[2]) + k, p[2]]; }; for (const k of [0.3, 0.6, 1]) tubo(m, v.map((w) => e(w, k)), 0.018, '#4b4a48', 5); for (const w of v) tubo(m, [e(w, -0.1), e(w, 1.03)], 0.022, '#4b4a48', 5); }); { const a = P.en(20.4, 0, 0.5), b = P.en(20.4, 0, 4.8); segs.push([a[0], a[2], b[0], b[2]]); }
    const hp = suelo(975.9, -297.6) - y1 + 0.05, NE = T.muro(q[3], q[0], y1, pie, h, CV, { h: [cuadro(0.8, 1.75, hp, hp + 1.95), cuadro(2.2, 3.1, 5.5, 6.5), cuadro(4.6, 5.6, 5.5, 6.5), cuadro(2.4, 3.2, 3.2, 4.2), cuadro(4.9, 6, 3.2, 4.3)], color: PINO });
    // Puerta adintelada de 1573 junto a la torre (ficha SIPCA; sitio aproximado).
    NE.con(m, 43, () => { NE.caja(m, 0.55, 2, hp + 1.95, hp + 2.4, 0, 0.03, '#a09f94', 0.01); NE.caja(m, 0.58, 0.8, hp, hp + 1.95, 0, 0.025, '#a99f8b', 0.01); NE.caja(m, 1.75, 1.97, hp, hp + 1.95, 0, 0.025, '#a99f8b', 0.01); });
    T.tejado(q, y1 + h, y1 + hc, 0.2, TJ, MAT.teja); }
  // ---- Exterior: camino de hormigón, patio de losa, senda, hierba, seto, farola de globo y árboles podados ----
  { const H2 = MAT.hierba, V1 = '#77884f'; tira(m, suelo, [f(-26, 5.9), f(-8, 5.3), f(-3.4, 5.2)], [16.8, 15.4, 15.2], H2, V1, 0.02);
    // Seto recortado entre la hierba y el camino del norte (Street View, abril de 2025).
    for (let k = 0; k < 11; k++) { const a = f(-26 + k * 2, -2.9), b = f(-24 + k * 2, -2.9), S1 = new Plano(a, b, 0), ga = suelo(...a), gb = suelo(...b), e = (s: number, v: number, h: number): V3 => { const q = S1.en(s ? S1.L : 0, 0, v); return [q[0], (s ? gb : ga) + h, q[2]]; }; m.con(MAT.hoja, () => { for (const v of [0.35, -0.35]) m.quad(e(0, v, -0.1), e(1, v, -0.1), e(1, v, 0.95), e(0, v, 0.95), k % 2 ? '#40562c' : '#465d30', [S1.n[0] * v, 0, S1.n[2] * v]); m.quad(e(0, 0.35, 0.95), e(1, 0.35, 0.95), e(1, -0.35, 0.95), e(0, -0.35, 0.95), '#52693a', ARRIBA); for (const s of k ? (k > 9 ? [1] : []) : [0]) m.quad(e(s, 0.35, -0.1), e(s, -0.35, -0.1), e(s, -0.35, 0.95), e(s, 0.35, 0.95), '#40562c', [S1.u[0] * (s ? 1 : -1), 0, S1.u[2] * (s ? 1 : -1)]);
      // Hoja menuda en las tres caras, para que no sea un cajón liso.
      hojas(m, 620, k * 23 + 5, 0.07, ['#4d6b33', '#5d7d3c', '#3f5a2a', '#6b8a45'], (t, w) => { const c = w * 2.6, s1 = t * S1.L, q = (v: number, h: number): V3 => { const o = S1.en(s1, 0, v); return [o[0], ga + (gb - ga) * t + h, o[2]]; }; return c < 0.95 ? { p: q(0.35, c), n: [S1.n[0], 0.3, S1.n[2]] } : c < 1.65 ? { p: q(0.35 - (c - 0.95), 0.95), n: [0.05, 1, 0.05] } : { p: q(-0.35, 2.6 - c), n: [-S1.n[0], 0.3, -S1.n[2]] }; }); }); } tira(m, suelo, [f(-26, 16), f(-8, 14.9), f(4, 14.4), f(14, 14.6), f(22, 15)], [3.6, 3.8, 4.2, 5, 6], MAT.hormigon, '#a39d92', 0.05);
    tira(m, suelo, [[945.5, -309], [952, -305.4], [958, -297], [962.5, -290]], [6, 8, 8, 6], MAT.losa, '#a0937d', 0.06); tira(m, suelo, [[945.5, -311.6], [950.5, -313.2], [954.6, -315.6], [958, -319]], 3.6, MAT.losa, '#9c907b', 0.07); tira(m, suelo, [f(-22, 8.6), f(-10, 6.6), f(-3.2, 5.4)], 1.5, MAT.losa, '#a39782', 0.05);
    for (const [a, b, H1, s, l] of [[-4.6, 7.1, 4.9, 1, [0, 0]], [-5.6, 2.6, 4.6, 2, [0, 0]], [-5.2, 0.4, 4.4, 3, [-0.3, -0.3]], [-8.6, 5, 4.7, 4, [-0.5, -0.9]]] as [number, number, number, number, P2][]) { const p = f(a, b); mocho(m, suelo, p, H1, s, l); segs.push([p[0] - 0.2, p[1], p[0] + 0.2, p[1]], [p[0], p[1] - 0.2, p[0], p[1] + 0.2]); }
    // Los de la entrada, en el sitio que da la ortofoto; y los ciruelos rojos del otro lado del camino (Street View; número y sitio aproximados).
    for (const [x, z, H1, s] of [[896.7, -311.7, 5.4, 11], [902.4, -317.7, 5, 12], [902.9, -310.6, 4.8, 13], [886, -313.5, 6, 14], [882.5, -308.6, 5.3, 15]] as const) { mocho(m, suelo, [x, z], H1, s, [0.15 * Math.cos(s), 0.15 * Math.sin(s)]); segs.push([x - 0.2, z, x + 0.2, z], [x, z - 0.2, x, z + 0.2]); }
    for (const [x, z] of [[937, -341.2], [932.4, -342.6], [927.2, -341.8], [921.4, -339.6], [915.6, -337.4]] as const) { ciruelo(m, x, suelo(x, z), z); segs.push([x - 0.1, z, x + 0.1, z]); }
    { const p: P2 = [944.6, -311.6]; mocho(m, suelo, p, 4.2, 6, [0.2, 0]); segs.push([p[0] - 0.2, p[1], p[0] + 0.2, p[1]], [p[0], p[1] - 0.2, p[0], p[1] + 0.2]); }
    const p = f(1, -4.2), yf = suelo(...p); m.con(MAT.metal, () => tubo(m, [[p[0], yf - 0.1, p[1]], [p[0], yf + 2.2, p[1]]], 0.035, HIERRO, 6)); m.con(MAT.plastico, () => esfera(m, [p[0], yf + 2.38, p[1]], 0.2, '#e9e6dc', 10)); }
  // ---- Ala y torre redonda ----
  { const y2 = suelo(972, -286) + 0.1, q: P2[] = [[964, -289.3], [967, -283], [978.3, -288.5], [976.5, -294.5]], P = T.muro(q[1], q[2], y2, pie, 7, CV, { h: [...[2.5, 4.7, 6.8].map((s) => vano(s, 1.55, 4.1, 6.2)), cuadro(7.05, 7.95, 0, 1.9), cuadro(8.85, 9.35, 1.6, 2.35), cuadro(3.2, 3.65, 1.1, 2.3)], color: TABLA }); T.muro(q[0], q[1], y2, pie, 7, CV); { const s = new Plano(q[0], q[1], y2); T.O.comun(s, 49, [[0, 7], [s.L, 7], [0, 7.95]], [], CV); }
    for (const s of [2.5, 4.7, 6.8]) T.O.rosca(P, s, 5.425, 0.78, 0.26, 0.025, 9, ['#a1957f', '#ada18b'], { tipo: 43 });
    // Farol, puerta adintelada y bajante de la fachada (SIPCA, foto 4).
    T.O.farolPared(P, 9.6, 4.9, 1); P.con(m, 43, () => { P.caja(m, 6.8, 8.2, 1.9, 2.28, 0, 0.03, '#a59b86', 0.01); for (const s of [6.86, 7.96]) P.caja(m, s, s + 0.18, 0, 1.9, 0, 0.025, '#a99f8b', 0.01); P.caja(m, 8.72, 9.48, 2.35, 2.55, 0, 0.025, '#a59b86', 0.01); }); m.con(MAT.metal, () => { tubo(m, [P.en(5.75, 6.85, 0.2), P.en(5.75, 6.6, 0.07), P.en(5.75, 0.1, 0.07)], 0.05, '#8f979b', 6); tubo(m, [P.en(0, 6.88, 0.24), P.en(P.L - 1.2, 6.88, 0.24)], 0.065, '#8f979b', 6); });
    // Costado de levante del ala y cierre contra el ala larga: la torre arranca pegada a los dos, sin hueco (SIPCA, fotos 1 y 3).
    { const s = T.muro(q[2], q[3], y2, pie, 7, CV); T.O.comun(s, 49, [[0, 6.98], [s.L, 6.98], [s.L, 7.95]], [], CV); const e: P2[] = [[976.3, -294.2], [977.6, -296], [979.6, -293.6]]; for (const [a, b] of [[e[2], e[1]], [e[1], e[0]]] as [P2, P2][]) T.muro(a, b, y2, pie, 7.95, CV); m.con(MAT.piedra, () => m.tri([e[0][0], y2 + 7.95, e[0][1]], [e[1][0], y2 + 7.95, e[1][1]], [e[2][0], y2 + 7.95, e[2][1]], '#77746b', ARRIBA)); }
    T.faldon([[966.9, y2 + 6.95, -282.8], [978.3, y2 + 6.95, -288.3], [976.5, y2 + 7.9, -294.3], [964, y2 + 7.9, -289.3]], TJ);
    const cx = 978.8, cz = -291.6, R = 2.3, N = 20, HR = 11.5; m.curvo(cx, cz, () => { for (let k = 0; k < N; k++) { const a = (k / N) * 6.2832, b = ((k + 1) / N) * 6.2832, A: P2 = [cx + Math.cos(b) * R, cz + Math.sin(b) * R], D: P2 = [cx + Math.cos(a) * R, cz + Math.sin(a) * R], w = Math.hypot(A[0] - D[0], A[1] - D[1]); m.marco = { ox: A[0] - ((D[0] - A[0]) / w) * (N - k) * w, oz: A[1] - ((D[1] - A[1]) / w) * (N - k) * w, ux: (D[0] - A[0]) / w, uz: (D[1] - A[1]) / w, tipo: 49, L: w, g: y2 }; m.quad([A[0], y2 + pie, A[1]], [D[0], y2 + pie, D[1]], [D[0], y2 + HR, D[1]], [A[0], y2 + HR, A[1]], CV, [A[0] - cx, 0, A[1] - cz]); m.marco = null; segs.push([A[0], A[1], D[0], D[1]]); } });
    // Cubierta cónica de losas solapadas en cinco vueltas, con el borde desigual, como en las fotos del SIPCA.
    m.con(MAT.piedra, () => { torno(m, [cx, y2, cz], [[R - 0.05, HR - 0.06], [R + 0.08, HR - 0.03], [R + 0.05, HR + 0.02], [0.05, HR + 0.85]], N, '#5f5a50', 0, false); const al = (k: number) => { const v = Math.sin(k * 127.1) * 43758.5453; return v - Math.floor(v); };
      for (let v = 0; v < 5; v++) { const r1 = (R + 0.24) * (1 - v / 5.2), r0 = r1 - 0.62, n = Math.max(7, Math.round(r1 * 9)), h = (q: number) => HR + 0.03 + (1 - q / (R + 0.24)) * 0.95; for (let k = 0; k < n; k++) { const j = k + v * 31, a0 = ((k + 0.12 * al(j)) / n) * 6.2832 + v, a1 = ((k + 1.02 + 0.08 * al(j + 7)) / n) * 6.2832 + v, e = r1 + (al(j + 3) - 0.5) * 0.12, g = 0.05 + 0.03 * al(j + 5), q = (t: number, d: number, z: number): V3 => [cx + Math.cos(t) * d, y2 + h(d) + z, cz + Math.sin(t) * d], c = matiz('#77746b', al(j + 11), 0.16), o: V3 = [Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)]; m.quad(q(a0, e, g), q(a1, e, g), q(a1, Math.max(0.02, r0), g * 0.4), q(a0, Math.max(0.02, r0), g * 0.4), c, ARRIBA); m.quad(q(a0, e, 0), q(a1, e, 0), q(a1, e, g), q(a0, e, g), matiz('#5e5b53', al(j + 13), 0.12), o); m.quad(q(a0, e, 0), q(a1, e, 0), q(a1, r0 + 0.3, 0), q(a0, r0 + 0.3, 0), '#4c4942', [0, -1, 0]); } } });
    // Ventanucos de la torre, al sudeste.
    for (const [g, h] of [[0.95, 10], [1.55, 7.6], [1.05, 3.6], [0.25, 9.6], [-0.5, 10.2], [0.3, 5.9], [-0.35, 2.7], [-0.9, 7.9]]) { const n: P2 = [Math.cos(g), Math.sin(g)], u: P2 = [n[1], -n[0]], V = new Plano([cx + n[0] * (R + 0.02) - u[0] * 0.3, cz + n[1] * (R + 0.02) - u[1] * 0.3], [cx + n[0] * (R + 0.02) + u[0] * 0.3, cz + n[1] * (R + 0.02) + u[1] * 0.3], y2); V.con(m, 43, () => V.caja(m, 0.03, 0.57, h - 0.3, h + 0.3, -0.1, 0.02, '#8d8371')); m.con(MAT.vidrio, () => V.rect(m, 0.14, 0.46, h - 0.2, h + 0.2, 0.026, HUECO)); } }
}

export function mallaFase2(m: Malla, suelo: Suelo, segs: Segmento[]) { crucero(m, suelo, segs); sanClemente(m, suelo, segs); bruis(m, suelo, segs); }

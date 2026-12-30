/** Calle Barrio, tramo del número 3 al 5: cobertizo de losa, ciruelo rojo, árbol podado, parterres, jardineras y sombrillas del muro.
 *  Situado con la foto de Street View de abril de 2025 (scripts de cámara). ESTIMADO: altos del tejado y puntos de las sombrillas del sur. */
import { azar } from '../../datos';
import { MAT, matiz, type Malla, type V3 } from '../malla';
import { hojas, prisma } from '../piezas';
import { esfera, torno, tubo } from '../taller';
import type { Segmento } from '../edificios';
import { colgante } from './ramaje';

type P2 = [number, number];
type Cara = { L: number; g: (s: number, v?: number) => number; en: (s: number, y: number, v: number) => V3; caja: (M: Malla, s0: number, s1: number, y0: number, y1: number, v0: number, v1: number, c: string) => void; P: { nx: number; nz: number } };
const ARRIBA: V3 = [0, 1, 0], al = (k: number) => azar(k * 1.93 + 0.7);

/** Cobertizo de la calle Barrio: muro bajo de revoco viejo, dos puertas pequeñas y tejado de losa irregular. */
export function cobertizo(m: Malla, d: Malla, C: Cara, segs: Segmento[]) {
  const L = C.L, F = 8.4, M = 4.3, y0 = Math.max(C.g(0.4), C.g(L - 0.4)) + 2.1, yc = y0 + 1.75, n: V3 = [C.P.nx, 0, C.P.nz], u: P2 = [(C.en(1, 0, 0)[0] - C.en(0, 0, 0)[0]), (C.en(1, 0, 0)[2] - C.en(0, 0, 0)[2])], o = C.en(0, 0, 0), col = '#9d9380';
  const P: [number, number, number][] = [[2.85, 3.5, 1.72], [6.95, 7.7, 1.68]], bajo = Math.min(C.g(0), C.g(L)) - 0.5;
  const pared = (s0: number, s1: number, a: number, b: number, v = 0) => { m.marco = { ox: o[0], oz: o[2], ux: u[0], uz: u[1], tipo: 7, L, g: C.g(s0), g1: C.g(s1) }; m.quad(C.en(s0, a, v), C.en(s1, a, v), C.en(s1, b, v), C.en(s0, b, v), col, n); m.marco = null; };
  let s = 0; for (const [a, b, h] of P) { pared(s, a, bajo, y0); pared(a, b, C.g((a + b) / 2) + h, y0); s = b; } pared(s, L, bajo, y0);
  for (const [k, [a, b, h]] of P.entries()) { const g = C.g((a + b) / 2) + 0.12, t = C.g((a + b) / 2) + h; // jambas, hoja de tablas y umbral
    m.con(MAT.enfoscado, () => { m.quad(C.en(a, bajo, 0), C.en(a, bajo, -0.22), C.en(a, t, -0.22), C.en(a, t, 0), '#8a806e', [u[0], 0, u[1]]); m.quad(C.en(b, bajo, 0), C.en(b, bajo, -0.22), C.en(b, t, -0.22), C.en(b, t, 0), '#8a806e', [-u[0], 0, -u[1]]); m.quad(C.en(a, t, 0), C.en(b, t, 0), C.en(b, t, -0.22), C.en(a, t, -0.22), '#6d6455', [0, -1, 0]); });
    m.con(MAT.madera, () => { const N = k ? 7 : 6, H = k ? 0.42 : 0; for (let i = 0; i < N; i++) { const q0 = g + H + ((t - g - H) * i) / N, q1 = g + H + ((t - g - H) * (i + 1)) / N - 0.004; C.caja(m, a, b, q0, q1, -0.2, -0.17, matiz('#6b4a30', al(i * 3 + k), 0.16).getStyle()); } C.caja(m, a - 0.08, b + 0.08, t, t + 0.12, -0.05, 0.03, '#5d4a38'); });
    m.con(MAT.piedra, () => C.caja(m, a - 0.05, b + 0.05, bajo, g + (k ? 0.42 : 0), -0.25, k ? -0.05 : 0.08, '#8f887a')); }
  m.con(MAT.hormigon, () => { C.caja(m, 2.2, 4.0, y0 - 0.02, y0 + 0.05, -0.1, 0.34, '#b9b4a8'); C.caja(m, 6.3, 8.5, y0 + 0.02, y0 + 0.07, -0.3, 0.36, '#8f8b80'); });
  // Testeros y trasera.
  m.con(MAT.enfoscado, () => { for (const [q, w] of [[0, -1], [L, 1]] as const) { const k: V3 = [u[0] * w, 0, u[1] * w]; m.quad(C.en(q, bajo, 0), C.en(q, bajo, -F), C.en(q, y0, -F), C.en(q, y0, 0), col, k); m.tri(C.en(q, y0, 0), C.en(q, y0, -F), C.en(q, yc, -M), col, k); } m.quad(C.en(0, bajo - 1, -F), C.en(L, bajo - 1, -F), C.en(L, y0, -F), C.en(0, y0, -F), col, [-n[0], 0, -n[2]]); });
  // Tejado: base y, encima, losas sueltas que se montan unas sobre otras.
  const V0 = 0.28, alto = (v: number) => y0 + ((V0 - v) / (V0 + M)) * (yc - y0) + 0.06;
  m.con(MAT.piedra, () => { m.quad(C.en(-0.1, alto(V0), V0), C.en(L + 0.1, alto(V0), V0), C.en(L + 0.1, yc + 0.06, -M), C.en(-0.1, yc + 0.06, -M), '#57524a', ARRIBA); m.quad(C.en(-0.1, y0, -F - 0.2), C.en(L + 0.1, y0, -F - 0.2), C.en(L + 0.1, yc + 0.06, -M), C.en(-0.1, yc + 0.06, -M), '#6a645a', ARRIBA);
    const R = 17, D = (V0 + M) / R; for (let r = 0; r <= R; r++) for (let q = -0.15 - al(r) * 0.3, i = 0; q < L; i++) { const w = 0.26 + al(r * 31 + i) * 0.34, k = r * 47 + i * 5, a = Math.max(-0.14, q), b = Math.min(L + 0.14, q + w), f = V0 + 0.07 - r * D + (al(k) - 0.5) * 0.2, t = f - D * 1.5, g = 0.035 + al(k + 1) * 0.035, sk = (al(k + 2) - 0.5) * 0.14, c = matiz(al(k + 3) > 0.82 ? '#77734c' : al(k + 3) > 0.5 ? '#7d7362' : '#665d4e', al(k + 4), 0.16).getStyle(); q += w - 0.015; if (b - a < 0.08) continue;
      const e = (S: number, v: number, h: number): V3 => C.en(S, alto(v) + h, v); m.quad(e(a, f, g + 0.02), e(b, f + sk, g + 0.02), e(b - 0.02, t, 0.012), e(a + 0.02, t, 0.012), c, ARRIBA); m.quad(e(a, f, -0.01), e(b, f + sk, -0.01), e(b, f + sk, g + 0.02), e(a, f, g + 0.02), matiz('#4c483f', al(k + 6), 0.1).getStyle(), n); } });
  // Musgo crecido entre las losas.
  d.con(MAT.hoja, () => hojas(d, 380, 91, 0.07, ['#6f8a34', '#86a03e', '#5b7430'], (a, b) => { const q = 2.2 + a * 1.9 + (b - 0.5) * 0.5, v = -1.0 - b * 1.1; return { p: C.en(q, alto(v) + 0.05, v), n: [0.05, 1, 0.05] }; }));
  const A = C.en(0, 0, 0), B = C.en(L, 0, 0); segs.push([A[0], A[2], B[0], B[2]]);
}

/** Ventanas del costado sur del número 3, sobre el cobertizo: hueco hondo, contraventana de madera y alféizar. */
export function costado3(m: Malla, C: Cara, y: number) {
  for (const [s, w, a, b] of [[2.0, 0.62, 4.55, 5.55], [3.9, 0.55, 4.25, 4.95]] as const) { const h = w / 2;
    m.con(MAT.enfoscado, () => { C.caja(m, s - h, s + h, y + a, y + b, 0, 0.012, '#2b2420'); C.caja(m, s - h - 0.06, s + h + 0.06, y + a - 0.06, y + a, 0, 0.07, '#cfcac0'); });
    m.con(MAT.madera, () => { for (const [p, q] of [[-h, -0.02], [0.02, h]]) C.caja(m, s + p, s + q, y + a + 0.03, y + b - 0.03, 0.014, 0.035, '#8a5a35'); }); }
}

/** Sombrilla recortada: tronco delgado con horquilla y copa plana y apretada de hoja oscura. */
export function sombrilla(m: Malla, x: number, y: number, z: number, sem: number, R = 1.3) {
  const T = '#6a6152', H = 1.72 + al(sem) * 0.12, yb = y + H + 0.05, dx = (al(sem + 3) - 0.5) * 0.22;
  m.con(MAT.madera, () => { const c: V3 = [x + dx, y + H * 0.66, z]; tubo(m, [[x, y - 0.15, z], [x + dx * 0.3, y + H * 0.35, z + 0.03], c], 0.085, T, 8, 0.07); for (let k = 0; k < 6; k++) { const a = k * 1.05 + al(sem + k) * 0.5, r = R * 0.62; tubo(m, [c, [c[0] + Math.cos(a) * r * 0.35, y + H * 0.88, c[2] + Math.sin(a) * r * 0.35], [c[0] + Math.cos(a) * r, yb + 0.3, c[2] + Math.sin(a) * r]], 0.04, T, 5, 0.016); } });
  const X = x + dx, perf: P2[] = [[0.02, 0.2], [R * 0.6, 0.17], [R * 0.8, 0.28], [R * 0.76, 0.44], [R * 0.5, 0.62], [R * 0.2, 0.7], [0.01, 0.72]];
  m.con(MAT.hoja, () => { torno(m, [X, yb, z], perf, 18, '#1f2a17');
    hojas(m, 3600, sem * 17 + 3, 0.062, ['#3f5230', '#4c6138', '#5a7042', '#374a2b', '#6b7f4c'], (a, b) => { const g = a * 6.2832, t = Math.asin(Math.min(1, Math.max(-0.32, b * 1.32 - 0.32))), r = t > 0 ? Math.cos(t) : 1 + t * 0.8, onda = (1 + 0.05 * Math.sin(g * 5 + sem)) * (0.86 + 0.17 * al(a * 1931 + b * 77)); return { p: [X + Math.cos(g) * R * r * onda, yb + 0.22 + Math.sin(Math.max(-0.35, t)) * 0.66, z + Math.sin(g) * R * r * onda], n: [Math.cos(g) * r, Math.sin(t) + 0.15, Math.sin(g) * r] }; }); });
}

/** Ciruelo de hoja roja: varios brazos abiertos y copa suelta. */
export function ciruelo(m: Malla, x: number, y: number, z: number) {
  const T = '#4a4038', c: V3 = [x, y + 1.15, z], puntas: V3[] = [];
  m.con(MAT.madera, () => { tubo(m, [[x + 0.03, y - 0.15, z], [x - 0.02, y + 0.6, z + 0.03], c], 0.1, T, 8, 0.085); for (let k = 0; k < 9; k++) { const a = k * 0.698 + al(k) * 0.5, r = 0.75 + al(k + 9) * 0.65, h = 0.75 + al(k + 20) * 0.95, p: V3 = [x + Math.cos(a) * r, c[1] + h, z + Math.sin(a) * r]; puntas.push(p, [x + Math.cos(a) * r * 0.55, c[1] + h * 0.62, z + Math.sin(a) * r * 0.55]); tubo(m, [c, [x + Math.cos(a) * r * 0.4, c[1] + h * 0.35, z + Math.sin(a) * r * 0.4], p], 0.045, T, 5, 0.012); } });
  m.con(MAT.hoja, () => hojas(m, 5200, 57, 0.05, ['#5b2430', '#6e2c38', '#47202a', '#7d3a3e', '#38181f'], (a, b) => { const k = Math.floor(a * puntas.length), q = puntas[Math.min(k, puntas.length - 1)], g = al(a * 977) * 6.2832, e = al(b * 613) * 2 - 1, R = 0.1 + 0.42 * al(b * 331 + a), h = Math.sqrt(1 - e * e); return { p: [q[0] + Math.cos(g) * h * R, q[1] + e * R * 0.8, q[2] + Math.sin(g) * h * R], n: [Math.cos(g) * h, e + 0.3, Math.sin(g) * h] }; }));
}

/** Árbol podado a cabeza: tronco grueso, nudo oscuro y varas con los primeros brotes. */
export function podadoBarrio(m: Malla, x: number, y: number, z: number) {
  const T = '#5e5346', c: V3 = [x + 0.12, y + 2.35, z - 0.05], p: V3[] = [];
  m.con(MAT.madera, () => { tubo(m, [[x, y - 0.15, z], [x + 0.03, y + 1.2, z], c], 0.13, T, 10, 0.1); esfera(m, c, 0.19, '#4a4138', 9); for (let k = 0; k < 7; k++) esfera(m, [c[0] + Math.cos(k * 0.9) * 0.2, c[1] + 0.05 + al(k) * 0.12, c[2] + Math.sin(k * 0.9) * 0.16], 0.07, '#443b33', 6);
    for (let k = 0; k < 7; k++) { const a = k * 0.9 + al(k + 3) * 0.4, r = 0.55 + al(k + 13) * 0.55, h = 0.55 + al(k + 23) * 0.6, q: V3 = [c[0] + Math.cos(a) * r, c[1] + h, c[2] + Math.sin(a) * r]; tubo(m, [c, [c[0] + Math.cos(a) * r * 0.6, c[1] + h * 0.35, c[2] + Math.sin(a) * r * 0.6], q], 0.055, T, 6, 0.028); esfera(m, q, 0.05, '#4a4138', 6); p.push(q); for (let j = 0; j < 2; j++) { const w: V3 = [q[0] + (al(k * 3 + j) - 0.5) * 0.3, q[1] + 0.22 + al(k + j) * 0.15, q[2] + (al(k * 5 + j) - 0.5) * 0.3]; tubo(m, [q, w], 0.012, '#6d6a45', 4, 0.006); p.push(w); } } });
  m.con(MAT.hoja, () => hojas(m, 260, 33, 0.045, ['#8fa648', '#a3b85a', '#7c953c'], (a, b) => { const q = p[Math.min(p.length - 1, Math.floor(a * p.length))], g = al(a * 811) * 6.28, R = 0.03 + 0.13 * b; return { p: [q[0] + Math.cos(g) * R, q[1] + (al(b * 77) - 0.3) * 0.16, q[2] + Math.sin(g) * R], n: [Math.cos(g), 0.7, Math.sin(g)] }; }));
}

/** Parterre tupido y bajo al pie de un árbol. */
export function parterre(m: Malla, x: number, y: number, z: number, u: P2, a: number, b: number, sem: number) {
  const q = (s: number, v: number): P2 => [x + u[0] * s - u[1] * v, z + u[1] * s + u[0] * v];
  m.con(MAT.hoja, () => { prisma(m, x, z, u[0], u[1], a * 1.8, b * 1.8, y - 0.1, y + 0.2, '#2f4a1e'); hojas(m, 900, sem, 0.075, ['#4f7a2a', '#5f8c34', '#3f6522', '#70a040'], (s, t) => { const g = s * 6.2832, r = Math.sqrt(t), n = Math.max(Math.abs(Math.cos(g)), Math.abs(Math.sin(g))), i = (Math.cos(g) / n) * r, j = (Math.sin(g) / n) * r, p = q(i * a, j * b), e = Math.max(Math.abs(i), Math.abs(j)); return { p: [p[0], y + 0.05 + 0.26 * Math.sqrt(Math.max(0, 1 - e ** 5)), p[1]], n: [i * 0.7, 1, j * 0.7] }; }); });
}

/** Jardinera rectangular de hormigón, con tierra dentro. */
export function jardinera(m: Malla, x: number, y: number, z: number, u: P2, L = 0.9, W = 0.36) {
  const e = (s: number, v: number, h: number): V3 => [x + u[0] * s - u[1] * v, y + h, z + u[1] * s + u[0] * v], a = L / 2, b = W / 2;
  m.con(MAT.hormigon, () => { const c = '#aaa598'; for (const [s0, v0, s1, v1] of [[-a, -b, a, -b], [a, -b, a, b], [a, b, -a, b], [-a, b, -a, -b]]) { const n: V3 = [e((s0 + s1) / 2, (v0 + v1) / 2, 0)[0] - x, 0, e((s0 + s1) / 2, (v0 + v1) / 2, 0)[2] - z], k = 0.86; m.quad(e(s0 * k, v0 * k, -0.05), e(s1 * k, v1 * k, -0.05), e(s1, v1, 0.3), e(s0, v0, 0.3), c, n); m.quad(e(s0, v0, 0.3), e(s1, v1, 0.3), e(s1 * k, v1 * 0.72, 0.3), e(s0 * k, v0 * 0.72, 0.3), '#b7b2a6', ARRIBA); m.quad(e(s0 * k, v0 * 0.72, 0.3), e(s1 * k, v1 * 0.72, 0.3), e(s1 * k, v1 * 0.72, 0.18), e(s0 * k, v0 * 0.72, 0.18), '#8d887c', [-n[0], 0, -n[2]]); } });
  m.con(MAT.tierra, () => m.quad(e(-a * 0.87, -b * 0.74, 0.21), e(a * 0.87, -b * 0.74, 0.21), e(a * 0.87, b * 0.74, 0.21), e(-a * 0.87, b * 0.74, 0.21), '#5d4c3a', ARRIBA));
}

/** Hierba que rebosa la coronación del muro y cuelga, y la valla de tela metálica de detrás. `q` da el borde: punto, normal hacia la calle y cota. */
export function coronaVerde(m: Malla, Q: { p: P2; n: P2; y: number }[]) {
  const V = ['#5a6e33', '#6b7f3c', '#4a5d2a', '#7f8f4a', '#3f5124'];
  m.con(MAT.hoja, () => Q.forEach((q, i) => { const n: V3 = [q.n[0], 0, q.n[1]], t: P2 = [-q.n[1], q.n[0]], fr = 0.55 + 0.45 * Math.sin(i * 0.7) + (al(i) - 0.5) * 0.5;
    for (let k = 0; k < 26; k++) { const s = al(i * 41 + k) - 0.5, v = -0.45 + al(i * 43 + k) * 0.6, x = q.p[0] + t[0] * s + q.n[0] * v, z = q.p[1] + t[1] * s + q.n[1] * v, h = (0.22 + al(i * 47 + k) * 0.42) * (0.7 + 0.4 * fr), g = al(i * 53 + k) * 6.28, w = 0.007, dx = Math.cos(g), dz = Math.sin(g), c = matiz(V[Math.floor(al(i * 59 + k) * V.length)], al(i * 61 + k), 0.12).getStyle(), f = h * 0.5; for (let j = -1; j <= 1; j++) { const X = x + j * 0.045, Z = z + j * 0.02, F = f * (1 + j * 0.35), a: V3 = [X + dx * F * 0.35 - dz * w, q.y + h * 0.65, Z + dz * F * 0.35 + dx * w], b: V3 = [X + dx * F * 0.35 + dz * w, q.y + h * 0.65, Z + dz * F * 0.35 - dx * w], o: V3 = [n[0], 0.6, n[2]]; m.quad([X - dz * w, q.y, Z + dx * w], [X + dz * w, q.y, Z - dx * w], b, a, c, o); m.tri(a, b, [X + dx * F, q.y + h * (1 - j * 0.12), Z + dz * F], c, o); } }
    const N = Math.max(0, Math.round(9 * fr)); for (let k = 0; k < N; k++) { const s = al(i * 67 + k) - 0.5; colgante(m, [q.p[0] + t[0] * s + q.n[0] * 0.08, q.y + 0.05, q.p[1] + t[1] * s + q.n[1] * 0.08], n, 0.08 + al(i * 71 + k) * 0.16, 0.25 + al(i * 73 + k) * 0.75 * fr, i * 11 + k, V, V, 0); } }));
  m.con(MAT.metal, () => { const e = (q: (typeof Q)[number], h: number): V3 => [q.p[0] - q.n[0] * 0.55, q.y + h, q.p[1] - q.n[1] * 0.55]; Q.forEach((q, i) => { if (i % 3 === 0) tubo(m, [e(q, -0.3), e(q, 1.55)], 0.022, '#8d9290', 5); const b = Q[i + 1]; if (b && Math.hypot(b.p[0] - q.p[0], b.p[1] - q.p[1]) < 1.6) for (const h of [0.35, 0.65, 0.95, 1.25, 1.52]) tubo(m, [e(q, h), e(b, h)], 0.004, '#9aa09d', 3); }); });
}

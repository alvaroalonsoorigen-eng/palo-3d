/** Piezas comunes de los suelos de Palo: perfiles, muros de línea y barandilla negra de barrotes. */
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';

export type P2 = [number, number];
export const ARRIBA: V3 = [0, 1, 0], HIERRO = '#1d1f22';
/** Valor entre puntos [posición, valor] ordenados. */
export const perfil = (t: [number, number][], s: number): number => { if (s <= t[0][0]) return t[0][1]; for (let k = 1; k < t.length; k++) if (s <= t[k][0]) { const [a, u] = t[k - 1], [b, v] = t[k]; return u + ((v - u) * (s - a)) / (b - a); } return t[t.length - 1][1]; };
/** Puntos cada `paso` metros sobre una línea, con la normal a su izquierda (compartida en los quiebros). */
export function anda(l: P2[], paso = 1): { p: P2; n: P2; s: number }[] {
  const o: { p: P2; n: P2; s: number }[] = [], N = l.slice(1).map((b, k): P2 => { const a = l[k], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; }); let s = 0;
  l.slice(1).forEach((b, k) => { const a = l[k], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / paso)), mz = (u: P2, v: P2): P2 => { const x = u[0] + v[0], z = u[1] + v[1], g = Math.max(0.5, (x * x + z * z) / 2); return [x / g, z / g]; };
    for (let i = 0; i < n; i++) o.push({ p: [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], n: i || !k ? N[k] : mz(N[k - 1], N[k]), s: s + (L * i) / n });
    s += L; if (k === l.length - 2) o.push({ p: b, n: N[k], s }); });
  return o;
}
type Nudo = { p: P2; n: P2; s: number };
/** Muro de grueso `g` con pie y coronación por punto. `tipo` es el aparejo de las fachadas (2 mampostería, 3 revoco); la albardilla es de hormigón. */
export function murete(m: Malla, segs: Segmento[], l: P2[], pie: (q: Nudo) => number, alto: (q: Nudo) => number, g: number, c: string, tipo: number, cima = c, detras?: (q: Nudo) => number) {
  const Q = anda(l), e = (q: Nudo, v: number, y: number): V3 => [q.p[0] + q.n[0] * v, y, q.p[1] + q.n[1] * v], h = g / 2;
  for (let k = 0; k + 1 < Q.length; k++) {
    const A = Q[k], B = Q[k + 1], L = B.s - A.s, ya = alto(A), yb = alto(B), pa = pie(A), pb = pie(B), da = detras ? detras(A) : pa, db = detras ? detras(B) : pb; if (ya - Math.min(pa, da) < 0.02 && yb - Math.min(pb, db) < 0.02) continue;
    const u: P2 = [(B.p[0] - A.p[0]) / L, (B.p[1] - A.p[1]) / L], o = A.s % 60; m.marco = { ox: A.p[0] - u[0] * o, oz: A.p[1] - u[1] * o, ux: u[0], uz: u[1], tipo, L, g: pa, g1: pb };
    m.quad(e(A, h, pa - 0.4), e(B, h, pb - 0.4), e(B, h, yb), e(A, h, ya), c, [A.n[0], 0, A.n[1]]); m.quad(e(A, -h, da - 0.4), e(B, -h, db - 0.4), e(B, -h, yb), e(A, -h, ya), c, [-A.n[0], 0, -A.n[1]]);
    if (!k) m.quad(e(A, h, pa - 0.4), e(A, -h, pa - 0.4), e(A, -h, ya), e(A, h, ya), c, [-u[0], 0, -u[1]]); if (k === Q.length - 2) m.quad(e(B, h, pb - 0.4), e(B, -h, pb - 0.4), e(B, -h, yb), e(B, h, yb), c, [u[0], 0, u[1]]);
    m.marco = null; m.con(MAT.hormigon, () => { const w = h + 0.03; m.quad(e(A, w, ya + 0.05), e(B, w, yb + 0.05), e(B, -w, yb + 0.05), e(A, -w, ya + 0.05), cima, ARRIBA); for (const s of [w, -w]) m.quad(e(A, s, ya - 0.03), e(B, s, yb - 0.03), e(B, s, yb + 0.05), e(A, s, ya + 0.05), cima, [A.n[0] * s, 0, A.n[1] * s]); });
    segs.push([A.p[0], A.p[1], B.p[0], B.p[1]]);
  }
}
/** Barandilla negra vista en la plaza: pies cada 2 m, pasamanos, larguero bajo él y otro al pie, y barrotes. */
export function baranda(m: Malla, segs: Segmento[], l: P2[], y: (q: Nudo) => number, H = 0.95, choca = false) {
  const Q = anda(l, 2), tubo = (a: Nudo, b: Nudo, ya: number, yb: number, r: number) => { const e = (q: Nudo, v: number, w: number): V3 => [q.p[0] + q.n[0] * v, w, q.p[1] + q.n[1] * v]; for (const s of [r, -r]) m.quad(e(a, s, ya - r), e(b, s, yb - r), e(b, s, yb + r), e(a, s, ya + r), HIERRO, [a.n[0] * s, 0, a.n[1] * s]); m.quad(e(a, r, ya + r), e(b, r, yb + r), e(b, -r, yb + r), e(a, -r, ya + r), HIERRO, ARRIBA); };
  const pie = (x: number, z: number, u: P2, y0: number, y1: number, r: number) => { const v: P2 = [-u[1], u[0]], e = (a: number, b: number, h: number): V3 => [x + u[0] * a + v[0] * b, h, z + u[1] * a + v[1] * b]; for (const s of [r, -r]) { m.quad(e(-r, s, y0), e(r, s, y0), e(r, s, y1), e(-r, s, y1), HIERRO, [v[0] * s, 0, v[1] * s]); m.quad(e(s, -r, y0), e(s, r, y0), e(s, r, y1), e(s, -r, y1), HIERRO, [u[0] * s, 0, u[1] * s]); } };
  m.con(MAT.metal, () => { for (let k = 0; k < Q.length; k++) {
    const A = Q[k], B = Q[k + 1], ya = y(A), u: P2 = [-A.n[1], A.n[0]]; pie(A.p[0], A.p[1], u, ya - 0.05, ya + H + 0.03, 0.022); if (!B) break;
    const yb = y(B), L = B.s - A.s, n = Math.round(L / 0.125); tubo(A, B, ya + H, yb + H, 0.022); tubo(A, B, ya + H - 0.14, yb + H - 0.14, 0.012); tubo(A, B, ya + 0.1, yb + 0.1, 0.012);
    for (let i = 1; i < n; i++) { const t = i / n, yy = ya + (yb - ya) * t; pie(A.p[0] + (B.p[0] - A.p[0]) * t, A.p[1] + (B.p[1] - A.p[1]) * t, u, yy + 0.1, yy + H - 0.14, 0.006); }
    if (choca) segs.push([A.p[0], A.p[1], B.p[0], B.p[1]]);
  } });
}

/** Muro de contención de la calle Barrio: hormigón viejo con pilastras de piedra, escalonado al bajar, y las aceras estrechas de los dos lados.
 *  Visto en Street View (abril de 2025). La línea y los desniveles los escribe scripts/palo_suelos.py en el terreno, que se parte ahí. ESTIMADO: alto en cada punto (unos 30 cm). */
import { alturaPartida, azar, type Datos } from '../../datos';
import { MAT, matiz, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { anda, ARRIBA, type P2 } from './suelos-kit';

/** Pie de las fachadas del este, de norte a sur. */
const CASAS: P2[] = [[-17.75, 50.4], [-15.5, 55.4], [-11.35, 64.2], [-8.8, 71.9], [-8.3, 78.6], [-6.4, 80.1], [-5.1, 87.8], [-3.9, 94.8], [-1, 103.3], [3.6, 116.6]];
export function mallaBarrio(d: Datos, m: Malla, segs: Segmento[]) {
  const S = d.casco.salto; if (!S) return;
  const L: P2[] = []; for (let k = 0; k < S.p.length; k += 2) L.push([S.p[k], S.p[k + 1]]);
  // La normal de `anda` mira a la izquierda de la marcha: hacia la calle, al este.
  const Q = anda(L).map((q) => ({ ...q, a: alturaPartida(d.casco, S, q.p[0] - q.n[0] * 0.1, q.p[1] - q.n[1] * 0.1, true), b: alturaPartida(d.casco, S, q.p[0] + q.n[0] * 0.3, q.p[1] + q.n[1] * 0.3, false), e: (v: number, y: number): V3 => [q.p[0] + q.n[0] * v, y, q.p[1] + q.n[1] * v] }));
  // Coronación a escalones: cada paño entre pilastras es casi horizontal, como en la foto.
  const PAÑO = 6, tope = (i: number) => { const l = Q.filter((q) => Math.floor(q.s / PAÑO) === i); return l.length ? Math.max(...l.map((q) => q.a)) + 0.12 : 0; };
  for (let k = 0; k + 1 < Q.length; k++) {
    const A = Q[k], B = Q[k + 1], i = Math.floor(A.s / PAÑO), T = tope(i), mira: V3 = [A.n[0], 0, A.n[1]], l = B.s - A.s, u: P2 = [(B.p[0] - A.p[0]) / l, (B.p[1] - A.p[1]) / l], o = A.s % 60, bajo = A.p[1] > 119;
    if (T - A.b < 0.12) continue;
    const c = matiz(bajo ? '#9a9486' : '#948a78', azar(i * 7 + 3), 0.07).clone(), cae = 0.28, ta = T, tb = T;
    m.marco = { ox: A.p[0] - u[0] * o, oz: A.p[1] - u[1] * o, ux: u[0], uz: u[1], tipo: 3, L: l, g: A.b, g1: B.b }; m.quad(A.e(cae, A.b - 0.4), B.e(cae, B.b - 0.4), B.e(0.05, tb), A.e(0.05, ta), c, mira); m.quad(A.e(-0.25, A.a - 0.5), B.e(-0.25, B.a - 0.5), B.e(-0.25, tb), A.e(-0.25, ta), c, [-mira[0], 0, -mira[2]]); m.marco = null;
    m.con(MAT.hormigon, () => { m.quad(A.e(0.1, ta + 0.07), B.e(0.1, tb + 0.07), B.e(-0.28, tb + 0.07), A.e(-0.28, ta + 0.07), '#8d8678', ARRIBA); m.quad(A.e(0.1, ta - 0.02), B.e(0.1, tb - 0.02), B.e(0.1, tb + 0.07), A.e(0.1, ta + 0.07), '#8d8678', mira); });
    // Pilastra de piedra al empezar cada paño, con la misma inclinación que el muro.
    if ((!k || Math.floor(Q[k - 1].s / PAÑO) !== i) && !bajo) { const w = 0.3, y1 = Math.max(T, k ? tope(i - 1) : T), P = (s: number, v: number, y: number): V3 => [A.p[0] + u[0] * s + A.n[0] * v, y, A.p[1] + u[1] * s + A.n[1] * v], f = cae + 0.14, g = 0.2;
      const cara = (a: V3, b: V3, q: V3, r: V3, n: V3, U: P2) => { m.marco = { ox: a[0], oz: a[2], ux: U[0], uz: U[1], tipo: 2, L: 0.6, g: A.b }; m.quad(a, b, q, r, '#8f8471', n); m.marco = null; };
      cara(P(-w, f, A.b - 0.4), P(w, f, A.b - 0.4), P(w, g, y1), P(-w, g, y1), mira, u); for (const s of [w, -w]) cara(P(s, -0.1, A.b - 0.4), P(s, f, A.b - 0.4), P(s, g, y1), P(s, -0.1, y1), [u[0] * s, 0, u[1] * s], A.n); m.con(MAT.hormigon, () => m.quad(P(-w, g, y1 + 0.02), P(w, g, y1 + 0.02), P(w, -0.28, y1 + 0.02), P(-w, -0.28, y1 + 0.02), '#857c6c', ARRIBA)); }
    // En el tramo bajo no hay pilastras: un machón a ras tapa la rendija del escalón.
    if (k && bajo && Math.floor(Q[k - 1].s / PAÑO) !== i) { const y1 = Math.max(T, tope(i - 1)) + 0.07, w = 0.14, P = (s: number, v: number, y: number): V3 => [A.p[0] + u[0] * s + A.n[0] * v, y, A.p[1] + u[1] * s + A.n[1] * v]; m.con(MAT.hormigon, () => { m.quad(P(-w, 0.31, A.b - 0.4), P(w, 0.31, A.b - 0.4), P(w, 0.12, y1), P(-w, 0.12, y1), '#8d8678', mira); for (const s of [w, -w]) m.quad(P(s, -0.28, A.b - 0.4), P(s, 0.31, A.b - 0.4), P(s, 0.12, y1), P(s, -0.28, y1), '#8d8678', [u[0] * s, 0, u[1] * s]); m.quad(P(-w, 0.12, y1), P(w, 0.12, y1), P(w, -0.28, y1), P(-w, -0.28, y1), '#8d8678', ARRIBA); }); }
    segs.push([A.p[0] + A.n[0] * 0.15, A.p[1] + A.n[1] * 0.15, B.p[0] + B.n[0] * 0.15, B.p[1] + B.n[1] * 0.15]);
  }
  // ---- Aceras: tira al pie del muro y acera de las casas, con bordillo ----
  const h = (x: number, z: number) => alturaPartida(d.casco, S, x, z, false) + 0.13;
  const tira = (l: P2[], de: number, a: number, lado: number, z0: number, z1: number) => m.con(MAT.hormigon, () => { const q = anda(l).map((v) => ({ ...v, n: [v.n[0] * lado, v.n[1] * lado] as P2 })); for (let k = 0; k + 1 < q.length; k++) { const A = q[k], B = q[k + 1]; if (A.p[1] < z0 || B.p[1] > z1) continue; const e = (v: typeof A, o: number, y: number): V3 => { const x = v.p[0] + v.n[0] * o, z = v.p[1] + v.n[1] * o; return [x, h(v.p[0] + v.n[0] * (a + 0.2), v.p[1] + v.n[1] * (a + 0.2)) + y, z]; } /* a nivel de lado a lado: manda la cota de la calzada */, c = matiz('#99938a', azar(k * 3 + de), 0.05), b = '#aba59a', H = 0.13;
    m.quad(e(A, de, H), e(B, de, H), e(B, a - 0.13, H), e(A, a - 0.13, H), c, ARRIBA); m.quad(e(A, a - 0.13, H + 0.004), e(B, a - 0.13, H + 0.004), e(B, a, H + 0.004), e(A, a, H + 0.004), b, ARRIBA); m.quad(e(A, a, -0.2), e(B, a, -0.2), e(B, a, H + 0.004), e(A, a, H + 0.004), b, [A.n[0], 0, A.n[1]]);
    for (const [v, g] of [[A, -1], [B, 1]] as const) if ((g < 0 && (!k || q[k - 1].p[1] < z0)) || (g > 0 && (k === q.length - 2 || q[k + 2].p[1] > z1))) m.quad(e(v, de, -0.2), e(v, a, -0.2), e(v, a, H), e(v, de, H), b, [(B.p[0] - A.p[0]) * g, 0, (B.p[1] - A.p[1]) * g]); } });
  tira(L, 0.1, 0.75, 1, 51.5, 117); tira(CASAS, -0.05, 0.95, -1, 51.5, 117);
}

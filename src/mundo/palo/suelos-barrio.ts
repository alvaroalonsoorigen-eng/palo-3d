/** Muro de contención de la calle Barrio: hormigón viejo con pilastras de piedra, escalonado al bajar, y las aceras estrechas de los dos lados.
 *  Visto en Street View (abril de 2025). La línea y los desniveles los escribe scripts/palo_suelos.py en el terreno, que se parte ahí. ESTIMADO: alto en cada punto (unos 30 cm). */
import { mata } from '../maceteros';
import { alturaPartida, azar, type Datos } from '../../datos';
import { MAT, matiz, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { hojas } from '../piezas';
import { anda, ARRIBA, type P2 } from './suelos-kit';
import { coronaVerde, jardinera, sombrilla } from './barrioDetalle';

/** Pie de las fachadas del este, de norte a sur. */
const CASAS: P2[] = [[-17.75, 50.4], [-15.5, 55.4], [-11.35, 64.2], [-8.8, 71.9], [-8.3, 78.6], [-6.4, 80.1], [-5.1, 87.8], [-3.9, 94.8], [-1, 103.3], [3.6, 116.6]];
export function mallaBarrio(d: Datos, m: Malla, segs: Segmento[]) {
  const S = d.casco.salto; if (!S) return;
  const L: P2[] = []; for (let k = 0; k < S.p.length; k += 2) L.push([S.p[k], S.p[k + 1]]);
  // La normal de `anda` mira a la izquierda de la marcha: hacia la calle, al este.
  const Q = anda(L).map((q) => ({ ...q, a: alturaPartida(d.casco, S, q.p[0] - q.n[0] * 0.1, q.p[1] - q.n[1] * 0.1, true), b: alturaPartida(d.casco, S, q.p[0] + q.n[0] * 0.3, q.p[1] + q.n[1] * 0.3, false), e: (v: number, y: number): V3 => [q.p[0] + q.n[0] * v, y, q.p[1] + q.n[1] * v] }));
  // Coronación a escalones: cada paño entre pilastras es casi horizontal, como en la foto.
  const PAÑO = 6, tope = (i: number) => { const l = Q.filter((q) => Math.floor(q.s / PAÑO) === i); return l.length ? Math.max(...l.map((q) => q.a)) + 0.12 : 0; };
  const corona: { p: P2; n: P2; y: number }[] = [];
  for (let k = 0; k + 1 < Q.length; k++) {
    const A = Q[k], B = Q[k + 1], i = Math.floor(A.s / PAÑO), T = tope(i), mira: V3 = [A.n[0], 0, A.n[1]], l = B.s - A.s, u: P2 = [(B.p[0] - A.p[0]) / l, (B.p[1] - A.p[1]) / l], o = A.s % 60, bajo = A.p[1] > 119;
    if (T - A.b < 0.12) continue;
    const c = matiz(bajo ? '#9a9486' : '#8f8674', azar(i * 7 + 3), 0.07).clone(), cae = 0.28, ta = T, tb = T;
    m.marco = { ox: A.p[0] - u[0] * o, oz: A.p[1] - u[1] * o, ux: u[0], uz: u[1], tipo: bajo ? 3 : 51, L: l, g: A.b, g1: B.b }; m.quad(A.e(cae, A.b - 0.4), B.e(cae, B.b - 0.4), B.e(0.05, tb), A.e(0.05, ta), c, mira); m.quad(A.e(-0.25, A.a - 0.5), B.e(-0.25, B.a - 0.5), B.e(-0.25, tb), A.e(-0.25, ta), c, [-mira[0], 0, -mira[2]]); m.marco = null;
    m.con(MAT.hormigon, () => { m.quad(A.e(0.1, ta + 0.07), B.e(0.1, tb + 0.07), B.e(-0.28, tb + 0.07), A.e(-0.28, ta + 0.07), '#8d8678', ARRIBA); m.quad(A.e(0.1, ta - 0.02), B.e(0.1, tb - 0.02), B.e(0.1, tb + 0.07), A.e(0.1, ta + 0.07), '#8d8678', mira); });
    // Zócalo de mampostería que asoma al pie.
    if (!bajo) { const y = 0.42 + 0.12 * azar(k * 3.1); m.marco = { ox: A.p[0] - u[0] * o, oz: A.p[1] - u[1] * o, ux: u[0], uz: u[1], tipo: 2, L: l, g: A.b, g1: B.b }; m.quad(A.e(cae + 0.07, A.b - 0.4), B.e(cae + 0.07, B.b - 0.4), B.e(cae + 0.03, B.b + y), A.e(cae + 0.03, A.b + y), '#6f6656', mira); m.marco = null; m.con(MAT.hormigon, () => m.quad(A.e(cae + 0.03, A.b + y), B.e(cae + 0.03, B.b + y), B.e(cae - 0.1, B.b + y + 0.03), A.e(cae - 0.1, A.b + y + 0.03), '#6f6758', ARRIBA)); corona.push({ p: [A.p[0] + A.n[0] * 0.05, A.p[1] + A.n[1] * 0.05], n: A.n, y: T + 0.06 }); }
    // Pilastra de piedra al empezar cada paño, con la misma inclinación que el muro.
    if ((!k || Math.floor(Q[k - 1].s / PAÑO) !== i) && !bajo) { const w = 0.27, y1 = Math.max(T, k ? tope(i - 1) : T) + 0.02, P = (s: number, v: number, y: number): V3 => [A.p[0] + u[0] * s + A.n[0] * v, y, A.p[1] + u[1] * s + A.n[1] * v], f = cae + 0.1, g = 0.13;
      const cara = (a: V3, b: V3, q: V3, r: V3, n: V3, U: P2) => { m.marco = { ox: a[0], oz: a[2], ux: U[0], uz: U[1], tipo: 2, L: 0.6, g: A.b }; m.quad(a, b, q, r, '#7a705e', n); m.marco = null; };
      cara(P(-w, f, A.b - 0.4), P(w, f, A.b - 0.4), P(w, g, y1), P(-w, g, y1), mira, u); for (const s of [w, -w]) cara(P(s, -0.1, A.b - 0.4), P(s, f, A.b - 0.4), P(s, g, y1), P(s, -0.1, y1), [u[0] * s, 0, u[1] * s], A.n); m.con(MAT.hormigon, () => m.quad(P(-w, g, y1 + 0.02), P(w, g, y1 + 0.02), P(w, -0.28, y1 + 0.02), P(-w, -0.28, y1 + 0.02), '#857c6c', ARRIBA)); }
    // En el tramo bajo no hay pilastras: un machón a ras tapa la rendija del escalón.
    if (k && bajo && Math.floor(Q[k - 1].s / PAÑO) !== i) { const y1 = Math.max(T, tope(i - 1)) + 0.07, w = 0.14, P = (s: number, v: number, y: number): V3 => [A.p[0] + u[0] * s + A.n[0] * v, y, A.p[1] + u[1] * s + A.n[1] * v]; m.con(MAT.hormigon, () => { m.quad(P(-w, 0.31, A.b - 0.4), P(w, 0.31, A.b - 0.4), P(w, 0.12, y1), P(-w, 0.12, y1), '#8d8678', mira); for (const s of [w, -w]) m.quad(P(s, -0.28, A.b - 0.4), P(s, 0.31, A.b - 0.4), P(s, 0.12, y1), P(s, -0.28, y1), '#8d8678', [u[0] * s, 0, u[1] * s]); m.quad(P(-w, 0.12, y1), P(w, 0.12, y1), P(w, -0.28, y1), P(-w, -0.28, y1), '#8d8678', ARRIBA); }); }
    segs.push([A.p[0] + A.n[0] * 0.15, A.p[1] + A.n[1] * 0.15, B.p[0] + B.n[0] * 0.15, B.p[1] + B.n[1] * 0.15]);
  }
  coronaVerde(m, corona);
  // Sombrillas, jardineras: en la acera, a medio metro largo del muro.
  const junto = (z: number, v: number) => { const q = Q.reduce((a, b) => (Math.abs(b.p[1] - z) < Math.abs(a.p[1] - z) ? b : a)); return { x: q.p[0] + q.n[0] * v, z: q.p[1] + q.n[1] * v, u: [-q.n[1], q.n[0]] as P2, y: q.b + 0.24 }; };
  for (const z of [51.6, 61.2, 71.6, 83, 93, 103, 112]) { const q = junto(z, 0.7); sombrilla(m, q.x, q.y, q.z, z, 1.2 + 0.15 * azar(z)); segs.push([q.x - 0.1, q.z - 0.1, q.x + 0.1, q.z + 0.1]); }
  for (const z of [57.6, 65.2, 74.6]) { const q = junto(z, 0.62); jardinera(m, q.x, q.y, q.z, q.u); if (z > 60) mata(m, m, [q.x, q.y + 0.2, q.z], q.u, 0.4, 0.15, { planta: 'largas', porte: 0.55, densidad: 1.7, sem: z }); } // plantas de hoja larga: Street View P08
  // ---- Aceras: tira al pie del muro y acera de las casas, con bordillo ----
  const h = (x: number, z: number) => alturaPartida(d.casco, S, x, z, false) + 0.13;
  const tira = (l: P2[], de: number, ancho: (z: number) => number, lado: number, z0: number, z1: number) => m.con(MAT.hormigon, () => { const q = anda(l).map((v) => ({ ...v, n: [v.n[0] * lado, v.n[1] * lado] as P2 })); for (let k = 0; k + 1 < q.length; k++) { const A = q[k], B = q[k + 1]; if (A.p[1] < z0 || B.p[1] > z1) continue; const a = 0, e = (v: typeof A, w: number, y: number): V3 => { const f = ancho(v.p[1]), o = w === de ? de : f + w, x = v.p[0] + v.n[0] * o, z = v.p[1] + v.n[1] * o; return [x, h(v.p[0] + v.n[0] * (f + 0.2), v.p[1] + v.n[1] * (f + 0.2)) + y, z]; } /* a nivel de lado a lado: manda la cota de la calzada */, c = matiz('#8b857a', azar(k * 3 + de), 0.11).clone(), b = matiz('#8f897d', azar(k * 5 + de), 0.08).clone(), H = 0.13;
    // Junta entre losas, abierta y con tierra; cada dos o tres metros la losa está partida.
    if (k % 2 === 0) { const g = 0.018 + 0.02 * azar(k * 7 + lado), J = (w: number, s: number): V3 => { const p = e(A, w, H + 0.012), t = [B.p[0] - A.p[0], B.p[1] - A.p[1]]; return [p[0] + t[0] * s, p[1], p[2] + t[1] * s]; }; m.quad(J(de, 0), J(de, g), J(a, g), J(a, 0), '#3f3a31', ARRIBA); if (k % 6 === 0) { const q0 = J(de, 0.9), q1 = J(-0.4, 0.55), q2 = J(a, 0.62), l = 0.012; for (const [u, v] of [[q0, q1], [q1, q2]]) m.quad(u, v, [v[0], v[1], v[2] + l], [u[0], u[1], u[2] + l], '#453f36', ARRIBA); } }
    m.quad(e(A, de, H), e(B, de, H), e(B, a - 0.13, H), e(A, a - 0.13, H), c, ARRIBA); m.quad(e(A, a - 0.13, H + 0.004), e(B, a - 0.13, H + 0.004), e(B, a, H + 0.004), e(A, a, H + 0.004), b, ARRIBA); m.quad(e(A, a, -0.2), e(B, a, -0.2), e(B, a, H + 0.004), e(A, a, H + 0.004), b, [A.n[0], 0, A.n[1]]);
    for (const [v, g] of [[A, -1], [B, 1]] as const) if ((g < 0 && (!k || q[k - 1].p[1] < z0)) || (g > 0 && (k === q.length - 2 || q[k + 2].p[1] > z1))) m.quad(e(v, de, -0.2), e(v, a, -0.2), e(v, a, H), e(v, de, H), b, [(B.p[0] - A.p[0]) * g, 0, (B.p[1] - A.p[1]) * g]); } });
  tira(L, 0.1, () => 0.95, 1, 51.5, 117);
  // La acera de las casas se ensancha delante del cobertizo, donde están el banco y los dos árboles.
  const paso = (a: number, b: number, z: number) => { const t = Math.min(1, Math.max(0, (z - a) / (b - a))); return t * t * (3 - 2 * t); };
  tira(CASAS, -0.05, (z) => 0.95 + 1.15 * paso(60.5, 63.5, z) * (1 - paso(74, 79, z)) + (z > 78.6 && z < 87.8 ? Math.min(1.45, (87.8 - z) * 0.185) * paso(78.6, 80, z) : 0), -1, 51.5, 117);
  // ---- Hojarasca y tierra arrimadas al bordillo, brotes en las juntas y tapa de registro (Street View, abril de 2025) ----
  const suelo = (x: number, z: number) => alturaPartida(d.casco, S, x, z, false) + 0.155, W = anda(L, 0.5).filter((q) => q.p[1] > 51.5 && q.p[1] < 117), E = anda(CASAS, 0.5).filter((q) => q.p[1] > 53 && q.p[1] < 116);
  m.con(MAT.hoja, () => {
    hojas(m, 2600, 311, 0.036, ['#6a5134', '#7d6340', '#54432e', '#8a7550'], (a, b) => { const q = W[Math.floor(a * W.length)], v = 1.08 + b * b * b * 1.5, x = q.p[0] + q.n[0] * v, z = q.p[1] + q.n[1] * v + (a * 977) % 0.5; return { p: [x, suelo(x, z), z], n: [0.22, 1, 0.12] }; });
    hojas(m, 420, 733, 0.06, ['#4f6b2f', '#64803c', '#7c8f4b'], (a, b) => { const q = W[Math.floor(a * W.length)], v = 0.4 + b * 0.07, x = q.p[0] + q.n[0] * v, z = q.p[1] + q.n[1] * v; return { p: [x, suelo(x, z) + 0.1, z], n: [q.n[0], 0.7, q.n[1]] }; });
    hojas(m, 260, 947, 0.05, ['#4f6b2f', '#6d8442', '#6a5134'], (a, b) => { const q = E[Math.floor(a * E.length)], v = 0.03 + b * 0.05, x = q.p[0] - q.n[0] * v, z = q.p[1] - q.n[1] * v; return { p: [x, suelo(x, z) + 0.1, z], n: [-q.n[0], 0.8, -q.n[1]] }; });
  });
  const tapa = (x: number, z: number, r: number) => { const y = suelo(x, z) + 0.012, disco = (R: number, h: number, c: string) => { for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.2832, b = ((i + 1) / 20) * 6.2832; m.tri([x, y + h, z], [x + Math.cos(b) * R, y + h, z + Math.sin(b) * R], [x + Math.cos(a) * R, y + h, z + Math.sin(a) * R], c, ARRIBA); } }; m.con(MAT.hormigon, () => disco(r + 0.13, 0, '#7f7a70')); m.con(MAT.metal, () => { disco(r, 0.006, '#4c4a46'); disco(r - 0.05, 0.01, '#5a5751'); disco(0.05, 0.014, '#3c3a37'); }); };
  tapa(-14.1, 64.2, 0.3);
}

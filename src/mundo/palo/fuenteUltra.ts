/** Acabado de cerca de la fuente de la plaza Mayor y su abrevadero, encima de los volúmenes de fuente.ts.
 *  Todo va en la malla de detalle: solo se carga al acercarse.
 *  Referencias: dos fotos de SIPCA (1-INM-HUE-003-168-020 y 021, lado norte) y Street View de abril de 2025 (lado sur).
 *  En ninguna sale agua, así que no se pone. SIN FOTO: caras este y oeste de la pila (se funden las dos vistas). */
import { Color } from 'three';
import { MAT, type Malla, type V3 } from '../malla';
import { al, ARRIBA, type P2, Plano } from '../obra';

type Suelo = (x: number, z: number) => number;
const TAU = Math.PI * 2, X = -19.24, Z = 9.7, C = (h: string) => new Color(h), lim = (v: number) => Math.max(0, Math.min(1, v)), paso = (a: number, b: number, v: number) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Ruido suave en una y en dos dimensiones. */
const r1 = (x: number, q = 0) => { const k = Math.floor(x), f = x - k, g = f * f * (3 - 2 * f); return al(k * 3.71 + q) * (1 - g) + al((k + 1) * 3.71 + q) * g; };
/** Dos octavas giradas, para que no se note la cuadrícula. */
const r2 = (x: number, y: number, q = 0) => 0.64 * rr(x * 0.83 + y * 0.56, y * 0.83 - x * 0.56, q) + 0.36 * rr(x * 1.3 - y * 1.7 + 5, y * 1.3 + x * 1.7, q + 31);
const rr = (x: number, y: number, q = 0) => { const k = Math.floor(y), f = y - k, g = f * f * (3 - 2 * f); return r1(x, k * 17.3 + q) * (1 - g) + r1(x, (k + 1) * 17.3 + q) * g; };
/** Pátina general: baja el tono y lo lleva hacia el pardo, como en las fotos. */
const PATINA = (c: Color) => { c.r *= 0.72; c.g *= 0.68; c.b *= 0.6; return c; };
const mez = (a: Color, b: Color, t: number) => a.clone().lerp(b, lim(t));

/** Superficie con un color y una normal por vértice. */
function piel(d: Malla, nu: number, nv: number, en: (i: number, j: number) => { p: V3; n: V3; c: Color }) {
  let a = Array.from({ length: nu + 1 }, (_, i) => en(i, 0));
  for (let j = 1; j <= nv; j++) { const b = Array.from({ length: nu + 1 }, (_, i) => en(i, j)); for (let i = 0; i < nu; i++) { const [p, q, r, s] = [a[i], a[i + 1], b[i + 1], b[i]]; d.triS(p.p, q.p, r.p, p.n, q.n, r.n, p.c, q.c, r.c); d.triS(p.p, r.p, s.p, p.n, r.n, s.n, p.c, r.c, s.c); } a = b; }
}
/** Mancha irregular pegada a una superficie. */
function mota(d: Malla, p: V3, u: V3, v: V3, n: V3, r: number, c: string, q: number) { const e = (i: number): V3 => { const a = (i / 7) * TAU, k = r * (0.6 + 0.6 * al((i % 7) * 2.9 + q)); return [p[0] + (u[0] * Math.cos(a) + v[0] * Math.sin(a)) * k, p[1] + (u[1] * Math.cos(a) + v[1] * Math.sin(a)) * k, p[2] + (u[2] * Math.cos(a) + v[2] * Math.sin(a)) * k]; }; for (let i = 0; i < 7; i++) d.tri(p, e(i), e(i + 1), c, n); }

export function mallaFuenteUltra(d: Malla, suelo: Suelo, muroA: (z: number) => number) {
  const g = Math.min(suelo(X, Z), suelo(X - 0.5, Z), suelo(X + 0.5, Z), suelo(X, Z + 0.5)) + 0.02;
  d.con(MAT.piedra, () => { disco(d, g); zocalo(d, g); pilar(d, g); });
  d.con(MAT.liso, () => liquen(d, g));
  abrevadero(d, suelo); poyo(d, suelo, muroA);
}

/** Perfil recorrido por puntos: devuelve radio y altura en t (0 a 1). */
const recorre = (P: P2[], t: number): P2 => { const l = P.slice(1).map((p, k) => Math.hypot(p[0] - P[k][0], p[1] - P[k][1])), L = l.reduce((a, b) => a + b, 0); let s = t * L, k = 0; while (k < l.length - 1 && s > l[k]) s -= l[k++]; const f = lim(s / l[k]); return [P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f]; };

function gira(d: Malla, g: number, P: P2[], nu: number, nv: number, alza: (a: number, r: number, y: number) => number, color: (a: number, r: number, y: number, h: number) => Color) {
  const base = (a: number, t: number): { p: V3; n: V3; r: number; y: number; h: number } => { const [r, y] = recorre(P, lim(t)), A = recorre(P, lim(t - 0.012)), B = recorre(P, lim(t + 0.012)), dr = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dr, dy) || 1, nr = dy / l, ny = -dr / l, h = alza(a, r, y), R = r + nr * h; return { p: [X + Math.cos(a) * R, g + y + ny * h, Z + Math.sin(a) * R], n: [Math.cos(a) * nr, ny, Math.sin(a) * nr], r, y, h }; };
  piel(d, nu, nv, (i, j) => { const a = ((i % nu) / nu) * TAU, t = j / nv, o = base(a, t), e = 0.012, u = base(a + e, t).h - base(a - e, t).h, w = base(a, t + 0.008).h - base(a, t - 0.008).h, T: V3 = [-Math.sin(a), 0, Math.cos(a)], V: V3 = [-o.n[1] * Math.cos(a), Math.hypot(o.n[0], o.n[2]), -o.n[1] * Math.sin(a)], ku = u / (2 * e * Math.max(0.2, o.r)), kw = w / 0.016; return { p: o.p, n: [o.n[0] - T[0] * ku - V[0] * kw, o.n[1] - V[1] * kw, o.n[2] - T[2] * ku - V[2] * kw], c: PATINA(color(a, o.r, o.y, o.h)) }; });
}

/** Pieza redonda maciza: cara de arriba picada, canto gastado y churretes por el costado. */
function disco(d: Malla, g: number) {
  const CLARA = C('#aba392'), GRIS = C('#6b675d'), PARDA = C('#7c6e57'), HUMO = C('#57534a'), NORTE = C('#8b806c'), NOSC = C('#5d5547'), ARR = C('#958c7a'), CAL = C('#b5ad9c'), TIERRA = C('#857a66');
  const xy = (a: number, r: number): P2 => [Math.cos(a) * r, Math.sin(a) * r];
  gira(d, g, [[0.57, 0.405], [0.58, 0.5], [0.585, 0.62], [0.585, 0.735], [0.572, 0.755], [0.4, 0.763], [0.185, 0.765]], 128, 30,
    (a, r, y) => { const [x, z] = xy(a, r), arriba = paso(0.738, 0.755, y); return 0.004 + 0.003 * paso(0.7, 0.73, y) * (1 - paso(0.756, 0.76, y)) + arriba * (0.005 * r2(x * 26, z * 26, 3) + 0.003 * r2(x * 60, z * 60, 9)) + (1 - arriba) * (0.002 * r2(a * 22, y * 30, 5) + 0.0015 * r1(a * 55, 2)) - 0.003 * paso(0.7, 0.74, y) * (1 - arriba) * r1(a * 13, 8); },
    (a, r, y, h) => {
      const sur = paso(-0.45, 0.35, Math.sin(a)), [x, z] = xy(a, r), arriba = paso(0.738, 0.755, y), t = lim((y - 0.42) / 0.32), s = a * r;
      // Costado sur: franjas claras y grises que cuelgan del borde; al este del frente, una franja parda.
      const f = r1(s * 17, 4), l = 0.2 + 0.85 * r1(s * 23, 11), cuelga = paso(1 - l - 0.12, 1 - l + 0.12, t);
      let S = mez(CLARA, GRIS, paso(0.42, 0.62, f) * cuelga * 0.9); S = mez(S, PARDA, 0.75 * Math.exp(-(((a - 1.42) / 0.17) ** 2))); S = mez(S, HUMO, 0.35 * paso(0.6, 0.8, r1(s * 60, 7)) * cuelga); S = mez(S, NORTE, 0.4 * (1 - paso(0, 0.25, t)));
      // Costado norte: pardo, más oscuro, con regueros finos y la parte baja más clara.
      let N = mez(NORTE, NOSC, 0.8 * paso(0.35, 0.7, r1(s * 19, 21)) * paso(0.05, 0.6, t) + 0.25 * r1(s * 70, 5)); N = mez(N, C('#9b8f78'), 0.5 * (1 - paso(0, 0.35, t)));
      const lado = mez(N, S, sur), hoyo = paso(0.0055, 0.0095, h);
      // Cara de arriba: placas claras junto al canto y tierra al pie del pilar.
      let T = mez(TIERRA, ARR, hoyo); T = mez(T, CAL, 0.85 * paso(0.5, 0.68, r2(x * 9, z * 9, 6)) * (0.35 + 0.65 * paso(0.3, 0.5, r))); T = mez(T, HUMO, 0.55 * (1 - paso(0.19, 0.3, r)) + 0.3 * paso(0.68, 0.8, r2(x * 34, z * 34, 2)));
      return mez(lado, T, arriba);
    });
  // Mata de moho oscuro bajo el canto inferior.
  gira(d, g, [[0.5, 0.385], [0.545, 0.385], [0.57, 0.405]], 90, 3, () => 0.003, (a) => mez(HUMO, NOSC, r1(a * 14, 3)));
}

/** Zócalo: arenisca parda con vetas de óxido y verdín al pie. */
function zocalo(d: Malla, g: number) {
  const B = C('#7b6e58'), O = C('#80674a'), V = C('#5f6345'), G = C('#8f897b'), K = C('#4c463b'), J = Array.from({ length: 9 }, (_, k) => (k * TAU) / 9 + 0.2);
  gira(d, g, [[0.6, -0.02], [0.6, 0.05], [0.592, 0.185], [0.575, 0.2], [0.475, 0.2]], 126, 12,
    (a, _r, y) => { const j = Math.min(...J.map((q) => Math.abs(Math.atan2(Math.sin(a - q), Math.cos(a - q))))); return 0.0025 + 0.006 * r2(a * 9, y * 22, 4) * paso(0.01, 0.05, j); },
    (a, r, y) => { const s = a * 0.6, j = Math.min(...J.map((q) => Math.abs(Math.atan2(Math.sin(a - q), Math.cos(a - q))))); let c = mez(B, O, 0.7 * paso(0.55, 0.78, r2(s * 8, y * 40, 1))); c = mez(c, V, 0.75 * (1 - paso(0, 0.1, y)) * r1(s * 12, 6) + 0.35 * paso(0.6, 0.8, r2(s * 16, y * 26, 8))); c = mez(c, G, paso(0.19, 0.2, y) * (0.75 + 0.25 * r1(s * 30, 2))); c = mez(c, K, 0.4 * paso(0.62, 0.85, r2(s * 42, y * 60, 3)) + 0.7 * (1 - paso(0.004, 0.018, j)) * (r < 0.58 ? 0.5 : 1)); return c; });
}

/** Pilar de dos sillares y losa de cornisa: cada cara con la mancha que se le ve en la foto. */
function pilar(d: Malla, g: number) {
  const u: P2 = [0.93, -0.368], v: P2 = [0.368, 0.93], A = C('#a29a8a'), B = C('#877c69'), O = C('#a06a3a'), K = C('#5a5346'), L = C('#8f8893'), H = C('#716755');
  const caras: [P2, P2, 'E' | 'S' | 'O' | 'N'][] = [[[-v[0], -v[1]], u, 'E'], [u, v, 'S'], [v, [-u[0], -u[1]], 'O'], [[-u[0], -u[1]], [-v[0], -v[1]], 'N']];
  for (const [e, f, k] of caras) for (const [y0, y1, r] of [[0.812, 0.93, 0.1785], [0.947, 1.128, 0.1745]] as [number, number, number][]) {
    const w = r - 0.013, nu = 14, nv = y1 - y0 > 0.15 ? 12 : 8;
    piel(d, nu, nv, (i, j) => { const s = -w + (2 * w * i) / nu, y = y0 + ((y1 - y0) * j) / nv, q = (a: number, b: number) => 0.0035 * r2(a * 40 + 9, b * 40, k.charCodeAt(0)), h = q(s, y), R = r + 0.001 + h, x = s / w, t = (y - 0.81) / 0.32;
      let c = mez(k === 'S' ? A : B, H, 0.55 * r2(s * 30, y * 14, k.charCodeAt(0) + 2));
      if (k === 'S') { c = mez(c, K, 0.9 * (1 - paso(0.05, 0.16 + 0.32 * paso(0.7, 1, t), Math.abs(x + 0.05))) * paso(0.55, 0.8, t)); c = mez(c, L, 0.4 * paso(0.55, 0.75, r2(s * 14, y * 12, 5))); }
      if (k === 'O') c = mez(c, O, 0.75 * paso(0.42, 0.62, r2(s * 11 + 3, y * 9, 7)) * paso(0.3, 0.6, t));
      if (k === 'N') c = mez(c, K, 0.45 * paso(0.72, 1, t) + 0.3 * paso(0.55, 0.8, r1(s * 45, 4)) * paso(0.2, 0.9, t));
      c = mez(c, K, 0.35 * (1 - paso(0, 0.12, t)));
      const ku = (q(s + 0.006, y) - q(s - 0.006, y)) / 0.012, kv = (q(s, y + 0.006) - q(s, y - 0.006)) / 0.012;
      return { p: [X + f[0] * R + e[0] * s, g + y, Z + f[1] * R + e[1] * s], n: [f[0] - e[0] * ku, -kv, f[1] - e[1] * ku], c: PATINA(c) }; });
  }
  // Canto y cara de la losa de cornisa, picados y con liquen.
  const cor = (k: number, s: number, y: number) => mez(mez(C('#8a8069'), C('#5d5546'), paso(0.4, 0.7, r2(s * 48, y * 50, k))), C('#b5ab92'), 0.7 * paso(0.62, 0.8, r2(s * 60, y * 60, k + 5)));
  caras.forEach(([e, f], k) => piel(d, 22, 4, (i, j) => { const s = -0.224 + (0.448 * i) / 22, y = 1.168 + (0.044 * j) / 4, R = 0.2375 + 0.004 * r2(s * 50, y * 50, k); return { p: [X + f[0] * R + e[0] * s, g + y, Z + f[1] * R + e[1] * s], n: [f[0], 0, f[1]], c: PATINA(cor(k, s, y)) }; }));
  piel(d, 20, 20, (i, j) => { const a = -0.233 + (0.466 * i) / 20, b = -0.233 + (0.466 * j) / 20; return { p: [X + u[0] * a + v[0] * b, g + 1.2165 + 0.004 * r2(a * 50, b * 50, 4), Z + u[1] * a + v[1] * b], n: [0, 1, 0], c: PATINA(cor(9, a, b)) }; });
}

/** Liquen: motas claras en la parte baja del costado norte, en la cara de arriba y moteado de la bola. */
function liquen(d: Malla, g: number) {
  for (let k = 0; k < 90; k++) { const a = -Math.PI / 2 + (al(k * 3.1) - 0.5) * 2.4, y = 0.44 + 0.27 * al(k * 5.7) ** 1.8, R = 0.593; mota(d, [X + Math.cos(a) * R, g + y, Z + Math.sin(a) * R], [-Math.sin(a), 0, Math.cos(a)], [0, 1, 0], [Math.cos(a), 0, Math.sin(a)], 0.003 + 0.008 * al(k * 7.3) ** 2, k % 4 ? '#a8a18b' : '#978a60', k); }
  for (let k = 0; k < 110; k++) { const a = al(k * 2.3) * TAU, r = 0.24 + 0.3 * Math.sqrt(al(k * 4.9)); mota(d, [X + Math.cos(a) * r, g + 0.7815, Z + Math.sin(a) * r], [1, 0, 0], [0, 0, 1], ARRIBA, 0.004 + 0.011 * al(k * 8.7) ** 2, k % 3 ? '#a59e8d' : '#5a5447', k + 200); }
  for (let k = 0; k < 170; k++) { const a = al(k * 2.7 + 3) * TAU, e = -0.05 + al(k * 5.9 + 1) * 1.45, r = 0.1318, n: V3 = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)]; mota(d, [X + n[0] * r, g + 1.235 + n[1] * r, Z + n[2] * r], [-Math.sin(a), 0, Math.cos(a)], [-Math.cos(a) * Math.sin(e), Math.cos(e), -Math.sin(a) * Math.sin(e)], n, 0.003 + 0.007 * al(k * 8.1), ['#4f4736', '#857750', '#6b5f47', '#3f392d'][k % 4], k + 400); }
}

/** Abrevadero: costra clara de liquen en el frente, canto gastado, grieta de la derecha y hojas secas del rincón. */
function abrevadero(d: Malla, suelo: Suelo) {
  const A: P2 = [-21.12, 7.68], U: P2 = [0.984, -0.18], en = (s: number, v: number): P2 => [A[0] + U[0] * s + U[1] * v, A[1] + U[1] * s - U[0] * v], g = Math.min(suelo(...en(0.3, -0.3)), suelo(...en(1.7, -0.3)), suelo(...en(3, 0.3))) + 0.02, P = new Plano(en(0, 0), en(1, 0), g);
  const B = C('#918776'), O = C('#6a6454'), W = C('#aca697'), M = C('#998670'), V = C('#5f6148'), a = 0.033, b = 1.667;
  d.con(MAT.piedra, () => {
    piel(d, 72, 20, (i, j) => { const s = a + ((b - a) * i) / 72, y = 0.02 + (0.497 * j) / 20, q = (x: number, z: number) => 0.003 * r2(x * 30, z * 30, 4) + 0.002 * r2(x * 75, z * 75, 8), h = q(s, y); let c = mez(B, O, 0.6 * paso(0.45, 0.75, r2(s * 7, y * 12, 3))); c = mez(c, W, 0.75 * paso(0.44, 0.7, r2(s * 17, y * 24, 6)) * paso(0.04, 0.2, y) * (1 - paso(0.42, 0.47, y))); c = mez(c, M, 0.6 * paso(0.42, 0.48, y)); c = mez(c, V, 0.5 * (1 - paso(0.02, 0.14, y)));
      const ku = (q(s + 0.006, y) - q(s - 0.006, y)) / 0.012, kv = (q(s, y + 0.006) - q(s, y - 0.006)) / 0.012, p = P.en(s, y, 0.0015 + h), n = P.dir(-ku, -kv, 1); return { p, n, c }; });
    // Canto de arriba del frente: arenisca más rosada, lavada por el uso.
    piel(d, 80, 5, (i, j) => { const s = a + ((b - a) * i) / 80, v = -0.033 - (0.07 * j) / 5; return { p: P.en(s, 0.5575 + 0.0025 * r2(s * 30, v * 30, 2), v), n: [0, 1, 0], c: mez(M, W, 0.55 * r2(s * 18, v * 40, 5)) }; });
  });
  d.con(MAT.liso, () => { const G: P2[] = [[1.46, 0.5], [1.49, 0.43], [1.475, 0.36], [1.52, 0.29], [1.505, 0.2]]; for (let k = 0; k + 1 < G.length; k++) { const [p, q] = [G[k], G[k + 1]], w = 0.0035 * (1 - k / 5) + 0.001; d.quad(P.en(p[0] - w, p[1], 0.0075), P.en(p[0] + w, p[1], 0.0075), P.en(q[0] + w, q[1], 0.0075), P.en(q[0] - w, q[1], 0.0075), '#3f3a30', P.n); } });
  // Respaldo de mampuestos grandes tomados con mortero, según la foto de frente.
  d.con(MAT.piedra, () => { for (const [s0, s1, y0, y1, c, q] of [[-0.1, 0.42, 0.57, 0.915, '#766350', 1], [0.47, 1.4, 0.57, 0.925, '#77705f', 2], [0.14, 0.47, 0.95, 1.29, '#705c49', 3], [0.52, 1.0, 0.95, 1.29, '#6a6457', 4], [0.42, 0.76, 1.32, 1.64, '#6d6352', 5]] as [number, number, number, number, string, number][]) {
    const nu = Math.round((s1 - s0) / 0.035), nv = 10, k0 = C(c), k1 = C('#8e8069'), k2 = C('#4b463b'), en3 = (i: number, j: number): V3 => { const x = (2 * i) / nu - 1, y = (2 * j) / nv - 1, m4 = Math.max(Math.abs(x), Math.abs(y)), e = (Math.abs(x) ** 5 + Math.abs(y) ** 5) ** 0.2 || 1, k = (m4 / e) * (1 - 0.07 * r1(Math.atan2(y, x) * 3 + 9, q) * m4), b = 1 - m4 ** 6, h = 0.031 + b * (0.012 + 0.016 * r2(x * 3 + 5, y * 3 + 5, q) + 0.007 * r2(x * 12, y * 9, q + 4)); return P.en((s0 + s1) / 2 + ((s1 - s0) / 2) * x * k, (y0 + y1) / 2 + ((y1 - y0) / 2) * y * k, -0.7 + h); };
    piel(d, nu, nv, (i, j) => { const p = en3(i, j), A1 = en3(Math.max(0, i - 1), j), A2 = en3(Math.min(nu, i + 1), j), B1 = en3(i, Math.max(0, j - 1)), B2 = en3(i, Math.min(nv, j + 1)), a3 = [A2[0] - A1[0], A2[1] - A1[1], A2[2] - A1[2]], b3 = [B2[0] - B1[0], B2[1] - B1[1], B2[2] - B1[2]], n: V3 = [a3[1] * b3[2] - a3[2] * b3[1], a3[2] * b3[0] - a3[0] * b3[2], a3[0] * b3[1] - a3[1] * b3[0]], s = n[0] * P.n[0] + n[2] * P.n[2] < 0 ? -1 : 1; let c2 = mez(k0, k1, 0.6 * paso(0.5, 0.75, r2(i * 0.7, j * 0.8, q + 7))); c2 = mez(c2, k2, 0.6 * paso(0.55, 0.8, r2(i * 0.9 + 20, j * 0.7, q + 2))); return { p, n: [n[0] * s, n[1] * s, n[2] * s], c: c2 }; });
  } });
  // Hojas secas acumuladas entre el poyo y la pila (foto SIPCA).
  d.con(MAT.hoja, () => { for (let k = 0; k < 85; k++) { const s = 0.06 + 0.42 * al(k * 3.3), v = 0.03 + 0.5 * al(k * 5.1), [x, , z] = P.en(s, 0, v), y = suelo(x, z) + 0.045 + 0.035 * al(k * 9.7) * (1 - v * 1.6), t = al(k * 7.7) * TAU, l = 0.022 + 0.02 * al(k * 1.9), w = l * 0.55, e = (i: number, j: number, h: number): V3 => [x + Math.cos(t) * i - Math.sin(t) * j, y + h, z + Math.sin(t) * i + Math.cos(t) * j], c = ['#6e4c35', '#7e6044', '#5a3d2b', '#8a6d4d'][k % 4], up = 0.006 + 0.012 * al(k * 2.1); d.tri(e(-l, 0, 0), e(0, w, up), e(l, 0, 0.003), c, ARRIBA); d.tri(e(-l, 0, 0), e(l, 0, 0.003), e(0, -w, up), c, ARRIBA); } });
}

/** Losa del poyo, desgastada y con liquen, y paredes enfoscadas con humedad: regueros oscuros desde la coronación y zócalo sucio. */
function poyo(d: Malla, suelo: Suelo, muroA: (z: number) => number) {
  const a: P2 = [-20.72, 10.5], b: P2 = [-21.14, 7.72], g = Math.min(suelo(...a), suelo(...b)) + 0.02, B = C('#766e5e'), W = C('#928976'), O = C('#544e42');
  d.con(MAT.piedra, () => piel(d, 64, 12, (i, j) => { const t = i / 64, z = b[1] + (a[1] - 0.02 - b[1]) * t, x0 = b[0] + (a[0] - b[0]) * t, x = x0 + (muroA(z) + 0.13 - x0) * (j / 12), h = 0.5025 + 0.003 * r2(x * 30, z * 30, 3), junta = Math.abs(((t * 5 + 0.5) % 1) - 0.5) < 0.012 && i > 1 && i < 63; let c = mez(B, W, 0.8 * paso(0.52, 0.72, r2(x * 9, z * 7, 5))); c = mez(c, O, 0.7 * paso(0.5, 0.75, r2(x * 7 + 3, z * 5, 8)) + 0.35 * paso(0.6, 1, j / 12)); if (junta) c = mez(c, O, 0.8); return { p: [x, g + h, z], n: [0, 1, 0], c }; }));
  const M = C('#a3917f'), K = C('#5b5247'), R = C('#7a6b5b');
  const sucia = (s: number, y: number, H: number, q: number) => { const l = 0.12 + 1.15 * r1(s * 3.3, q) ** 2.2, baja = H - y; let c = mez(M, K, 0.85 * (1 - paso(l * 0.35, l, baja)) * (0.45 + 0.55 * r1(s * 16, q + 3))); c = mez(c, R, 0.75 * paso(0.6, 0.68, r2(s * 5, y * 4, q + 5)) * (1 - paso(0.75, 1.1, y))); return mez(c, K, 0.45 * (1 - paso(0, 0.22, y)) * r1(s * 8, q + 7)); };
  d.con(MAT.enfoscado, () => {
    // Muro del rincón y murete de la derecha.
    const en = (s: number, v: number): P2 => [-21.12 + 0.984 * s - 0.18 * v, 7.68 - 0.18 * s - 0.984 * v], g2 = Math.min(suelo(...en(0.3, -0.3)), suelo(...en(1.7, -0.3)), suelo(...en(3, 0.3))) + 0.02, P = new Plano(en(0, 0), en(1, 0), g2);
    for (const [s0, s1, H, nu, nv, q] of [[-1.0, 1.42, 1.735, 44, 20, 12], [1.425, 3.165, 1.215, 34, 15, 17]] as [number, number, number, number, number, number][]) piel(d, nu, nv, (i, j) => { const s = s0 + ((s1 - s0) * i) / nu, y = 0.02 + ((H - 0.02) * j) / nv; return { p: P.en(s, y, -0.695), n: P.n, c: sucia(s, y, H, q) }; });
    // Muro largo de la plaza, desde el rincón hasta el arbusto.
    piel(d, 96, 18, (i, j) => { const z = 6.98 + (5.9 * i) / 96, H = 1.79 - (z - 6.98) * 0.014, y = 0.02 + ((H - 0.02) * j) / 18, x = muroA(z) + 0.129; return { p: [x, g + y, z], n: [1, 0, -0.17], c: sucia(z, y, H, 2) }; });
  });
}

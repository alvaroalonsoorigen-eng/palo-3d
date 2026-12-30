/** Piscinas municipales y pista de pádel de Palo.
 *  Contornos: ortofoto PNOA (rejilla de 1 m). Vestuario, muro, enebros, hiedra y valla: Street View P21 (abril de 2025). Pista: ortofoto (20 x 10 m, red y líneas de saque de pádel) y P22, donde asoma su muro de bloque con malla encima.
 *  ESTIMADO: cotas de playa y pista (terreno del IGN), hondura de los vasos, alto de la valla y sitio exacto de los focos (1 m). Sin foto a pie: el recinto por dentro. */
import { ShapeUtils, Vector2 } from 'three';
import { azar, dentro, registrarSuelo, type Datos } from '../../datos';
import type { Segmento } from '../edificios';
import { MAT, type Malla, type V3 } from '../malla';
import { hojas, prisma } from '../piezas';
import { torno, tubo } from '../taller';
import { rama } from './ramaje';
import { baranda, murete } from './suelos-kit';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
const ARRIBA: V3 = [0, 1, 0], Y = 8.52, VERDE = '#3f6b52';
/** Vasos: contorno exterior del borde blanco. */
const GRANDE: P2[] = [[-12.2, 173], [-5, 170.8], [-1, 183.1], [-8.2, 185.7]], CHICO: P2[] = [[-4.2, 189.2], [1.2, 187.7], [2.2, 191.5], [-3.1, 193.2]];
const PLAYA: P2[] = [[-13.9, 170.6], [-12.1, 170.05], [-6, 168.3], [-1.3, 170.3], [3, 177.7], [3.7, 185], [6.3, 191.3], [-4, 195], [-6, 188.3], [-9.3, 188], [-12.3, 183.7], [-13.7, 177.7]];
const CESPED: P2[] = [[-13.7, 177.7], [-12.3, 183.7], [-9.3, 188], [-6, 188.3], [-4, 195], [-12, 197.7]];
/** Pista: centro y ejes. */
const C: P2 = [-1.35, 203.25], U: P2 = [0.944, -0.33], W: P2 = [0.33, 0.944], pi = (u: number, w: number): P2 => [C[0] + U[0] * u + W[0] * w, C[1] + U[1] * u + W[1] * w];
const PISTA: P2[] = [pi(-10, -5), pi(10, -5), pi(10, 5), pi(-10, 5)];
/** Paso de hormigón claro entre el recinto del agua y la pista, y por su lado este. */
const PASO: P2[] = [[-12, 197.7], [-4, 195], [6.3, 191.3], [8.6, 193.4], [11.6, 208.2], pi(10, 5), pi(10, -5), pi(-10, -5)];
const plano = (p: P2[]) => p.flat();
const ZONAS = [PLAYA, CESPED, PISTA, PASO].map(plano);

/** El recinto está nivelado: se pisa a su cota y no a la del terreno. */
export function suelosPiscinas(d: Datos) {
  const x = ZONAS.flatMap((p) => p.filter((_, k) => !(k % 2))), z = ZONAS.flatMap((p) => p.filter((_, k) => k % 2));
  registrarSuelo(d, { x0: Math.min(...x), x1: Math.max(...x), z0: Math.min(...z), z1: Math.max(...z), dentro: (u, v) => ZONAS.some((p) => dentro(u, v, p)), y: () => Y });
}

export function mallaPiscinas(m: Malla, d: Malla, suelo: Suelo): Segmento[] {
  const segs: Segmento[] = [];
  /** Pavimento plano con huecos, sin solapes. */
  const losa = (p: P2[], y: number, c: string, mat: number, huecos: P2[][] = []) => { const v = (l: P2[]) => l.map((q) => new Vector2(...q)), todo = [p, ...huecos].flat(); m.con(mat, () => { for (const t of ShapeUtils.triangulateShape(v(p), huecos.map(v))) { const [a, b, e] = t.map((k): V3 => [todo[k][0], y, todo[k][1]]); m.tri(a, b, e, c, ARRIBA); } }); };
  /** Canto del relleno hasta el terreno. `fuera` es el lado de la normal. */
  const canto = (l: P2[], c: string) => m.con(MAT.hormigon, () => { for (let k = 0; k + 1 < l.length; k++) { const a = l[k], b = l[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n: V3 = [(b[1] - a[1]) / L, 0, -(b[0] - a[0]) / L], N = Math.max(1, Math.round(L)); for (let i = 0; i < N; i++) { const q = (t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = q(i / N), r = q((i + 1) / N), pie = (s: P2) => Math.min(Y - 0.3, suelo(s[0] + n[0] * 0.4, s[1] + n[2] * 0.4) - 0.5); m.quad([p[0], pie(p), p[1]], [r[0], pie(r), r[1]], [r[0], Y, r[1]], [p[0], Y, p[1]], c, n); } } });
  losa(PLAYA, Y, '#b3a698', MAT.losa, [GRANDE, CHICO]); losa(CESPED, Y - 0.02, '#5d7440', MAT.hierba); losa(PASO, Y, '#b9b5aa', MAT.hormigon); losa(PISTA, Y, '#5f7f68', MAT.enfoscado);
  canto([[-6, 168.3], [-1.3, 170.3], [3, 177.7], [3.7, 185], [6.3, 191.3], [8.6, 193.4], [11.6, 208.2], pi(10, 5), pi(-10, 5), pi(-10, -5), [-12, 197.7], [-13.7, 177.7], [-13.9, 170.6]], '#a39d90');

  // ---- vasos ----
  const vaso = (p: P2[], fondo: number) => {
    const cx = p.reduce((s, q) => s + q[0], 0) / 4, cz = p.reduce((s, q) => s + q[1], 0) / 4, B = 0.55;
    // Hacia dentro medio metro largo de borde blanco: cada esquina se mueve por las dos caras a la vez.
    const dir = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [((b[0] - a[0]) / l) * B, ((b[1] - a[1]) / l) * B]; };
    const I = p.map((q, k): P2 => { const u = dir(q, p[(k + 1) % 4]), w = dir(q, p[(k + 3) % 4]); return [q[0] + u[0] + w[0], q[1] + u[1] + w[1]]; }), v = (q: P2, y: number): V3 => [q[0], Y + y, q[1]];
    m.con(MAT.agua, () => m.quad(v(I[0], -0.14), v(I[1], -0.14), v(I[2], -0.14), v(I[3], -0.14), '#5fb9d2', ARRIBA));
    for (let k = 0; k < 4; k++) { const j = (k + 1) % 4, n: V3 = [p[k][0] + p[j][0] - 2 * cx, 0, p[k][1] + p[j][1] - 2 * cz], r: V3 = [-n[0], 0, -n[2]];
      m.con(MAT.hormigon, () => { m.quad(v(p[k], 0.05), v(p[j], 0.05), v(I[j], 0.05), v(I[k], 0.05), '#ecebe6', ARRIBA); m.quad(v(p[k], -0.02), v(p[j], -0.02), v(p[j], 0.05), v(p[k], 0.05), '#dddcd6', n); });
      m.con(MAT.enfoscado, () => m.quad(v(I[k], -0.2), v(I[j], -0.2), v(I[j], 0.05), v(I[k], 0.05), '#bfe0e6', r)); segs.push([...I[k], ...I[j]]); }
    // Calles del fondo: solo en el vaso grande.
    if (fondo > 1) { const a: P2 = [(I[0][0] + I[1][0]) / 2, (I[0][1] + I[1][1]) / 2], b: P2 = [(I[2][0] + I[3][0]) / 2, (I[2][1] + I[3][1]) / 2], g = (t: number, s: number): V3 => { const u = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...u); return [a[0] + u[0] * t + (-u[1] / l) * s, Y + 0.05, a[1] + u[1] * t + (u[0] / l) * s]; };
      m.con(MAT.metal, () => { for (const s of [-0.28, 0.28]) { const q = g(0.97, s + 2.3), e = g(1.045, s + 2.3); tubo(m, [[q[0], Y - 0.5, q[2]], [q[0], Y + 0.62, q[2]], [(q[0] + e[0]) / 2, Y + 0.82, (q[2] + e[2]) / 2], [e[0], Y + 0.62, e[2]], [e[0], Y + 0.03, e[2]]], 0.022, '#c7cbcc', 6); } for (const h of [-0.1, 0.12]) { const q = g(0.97, 2.02), e = g(0.97, 2.58); tubo(m, [[q[0], Y + h, q[2]], [e[0], Y + h, e[2]]], 0.02, '#c7cbcc', 5); } }); }
  };
  vaso(GRANDE, 1.8); vaso(CHICO, 0.6);
  { // Sombrilla blanca junto al vaso pequeño: en la ortofoto es una mancha clara y redonda de unos 2,5 m.
    const x = 3.6, z = 189.3; m.con(MAT.metal, () => torno(m, [x, Y, z], [[0.22, 0], [0.22, 0.07], [0.03, 0.09], [0.025, 2.5]], 8, '#d9dbd8')); m.con(MAT.tela, () => { torno(m, [x, Y, z], [[1.3, 2.05], [0.7, 2.36], [0.02, 2.58]], 8, '#f1efe8'); torno(m, [x, Y, z], [[0.02, 2.54], [1.29, 2.03]], 8, '#d8d6cf'); }); segs.push([x - 0.2, z, x + 0.2, z], [x, z - 0.2, x, z + 0.2]); }

  // ---- valla verde de malla sobre postes ----
  const valla = (l: P2[], y0: number, H: number, choca = true) => { for (let k = 0; k + 1 < l.length; k++) { const a = l[k], b = l[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, n = Math.max(1, Math.round(L / 2.5)), en = (s: number, h: number): V3 => [a[0] + ux * s, y0 + h, a[1] + uz * s];
    m.con(MAT.metal, () => { for (let i = k ? 1 : 0; i <= n; i++) { const p = en((L * i) / n, 0); prisma(m, p[0], p[2], ux, uz, 0.05, 0.05, y0 - 0.05, y0 + H + 0.05, VERDE); } for (const h of [0.08, H]) tubo(m, [en(0, h), en(L, h)], 0.018, VERDE, 4); });
    d.con(MAT.metal, () => { const g = 0.008; for (let s = -H; s < L; s += 0.16) for (const v of [1, -1]) { const s0 = Math.max(0, s), s1 = Math.min(L, s + H); if (s1 - s0 < 0.02) continue; const h = (q: number) => (v > 0 ? q - s : H - (q - s)); for (const w of [1, -1]) d.quad(en(s0, h(s0)), en(s1, h(s1)), en(s1, h(s1) + g), en(s0, h(s0) + g), '#4d7a60', [-uz * w, 0, ux * w]); } });
    if (choca) segs.push([...a, ...b]); } };
  valla([[-5.9, 168.45], [-1.35, 170.45], [2.85, 177.8], [3.55, 185.05], [6.1, 191.2]], Y, 1.7);
  valla([[6.1, 191.2], [-4, 194.85], [-11.9, 197.5]], Y, 1.7); // separa el agua del paso a la pista

  // ---- pista de pádel ----
  const linea = (u0: number, w0: number, u1: number, w1: number) => { const e = 0.03, q: P2[] = u0 === u1 ? [pi(u0 - e, w0), pi(u0 + e, w0), pi(u1 + e, w1), pi(u1 - e, w1)] : [pi(u0, w0 - e), pi(u1, w1 - e), pi(u1, w1 + e), pi(u0, w0 + e)]; m.con(MAT.enfoscado, () => m.quad(...(q.map(([x, z]): V3 => [x, Y + 0.012, z]) as [V3, V3, V3, V3]), '#e9ebe4', ARRIBA)); };
  for (const s of [-6.95, 6.95]) linea(s, -5, s, 5); linea(-6.95, 0, 6.95, 0);
  const muroP = (a: P2, b: P2, H: number) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, g = Math.min(suelo(...a), suelo(...b), Y); for (const s of [0.1, -0.1]) { const q = (p: P2, y: number): V3 => [p[0] + uz * s, y, p[1] - ux * s]; m.marco = { ox: a[0], oz: a[1], ux, uz, tipo: 3, L, g }; m.quad(q(a, g - 0.6), q(b, g - 0.6), q(b, Y + H), q(a, Y + H), '#a49f95', [uz * s, 0, -ux * s]); m.marco = null; } m.con(MAT.hormigon, () => { m.quad([a[0] + uz * 0.1, Y + H, a[1] - ux * 0.1], [b[0] + uz * 0.1, Y + H, b[1] - ux * 0.1], [b[0] - uz * 0.1, Y + H, b[1] + ux * 0.1], [a[0] - uz * 0.1, Y + H, a[1] + ux * 0.1], '#aaa59b', ARRIBA); for (const [p, s] of [[a, -1], [b, 1]] as [P2, number][]) m.quad([p[0] + uz * 0.1, g - 0.6, p[1] - ux * 0.1], [p[0] - uz * 0.1, g - 0.6, p[1] + ux * 0.1], [p[0] - uz * 0.1, Y + H, p[1] + ux * 0.1], [p[0] + uz * 0.1, Y + H, p[1] - ux * 0.1], '#9d988e', [ux * s, 0, uz * s]); }); segs.push([...a, ...b]); };
  for (const s of [-1, 1]) { const f = 10.1 * s; muroP(pi(f, -5.1), pi(f, 5.1), 3); valla([pi(f, -5.1), pi(f, 5.1)], Y + 3, 1, false);
    for (const t of [-5.1, 5.1]) { muroP(pi(f, t), pi(f - 2 * s, t), 3); valla([pi(f, t), pi(f - 2 * s, t)], Y + 3, 1, false); muroP(pi(f - 2 * s, t), pi(f - 4 * s, t), 2); valla([pi(f - 2 * s, t), pi(f - 4 * s, t)], Y + 2, 1, false); valla([pi(f - 4 * s, t), pi(t < 0 ? 0.75 * s : 0, t)], Y, 3); } } // paso abierto junto a la red, en el lado del agua
  { const a = pi(0, -5), b = pi(0, 5), e = (t: number, h: number): V3 => [a[0] + (b[0] - a[0]) * t, Y + h, a[1] + (b[1] - a[1]) * t]; m.con(MAT.metal, () => { for (const p of [a, b]) prisma(m, p[0], p[1], ...U, 0.08, 0.08, Y, Y + 1.05, '#3a4a44'); });
    for (const s of [1, -1]) { const n: V3 = [U[0] * s, 0, U[1] * s]; m.con(MAT.tela, () => m.quad(e(0, 0.84), e(1, 0.84), e(1, 0.92), e(0, 0.92), '#f0f0ea', n)); d.con(MAT.tela, () => { for (let k = 1; k < 9; k++) d.quad(e(0, k * 0.1), e(1, k * 0.1), e(1, k * 0.1 + 0.01), e(0, k * 0.1 + 0.01), '#23292a', n); for (let k = 1; k < 80; k++) d.quad(e(k / 80, 0.03), e(k / 80 + 0.001, 0.03), e(k / 80 + 0.001, 0.86), e(k / 80, 0.86), '#23292a', n); }); } segs.push([...a, ...b]); }
  for (const [x, z, s] of [[...pi(4.2, 5.75), -1], [...pi(4.2, -5.75), 1]] as [number, number, number][]) { const g = suelo(x, z), n: P2 = [W[0] * s, W[1] * s]; m.con(MAT.metal, () => { torno(m, [x, g, z], [[0.09, -0.4], [0.075, 3], [0.055, Y + 6 - g]], 8, '#4a5250'); for (const k of [-0.35, 0.35]) prisma(m, x + U[0] * k + n[0] * 0.15, z + U[1] * k + n[1] * 0.15, ...U, 0.42, 0.22, Y + 5.95, Y + 6.2, '#3b4241'); prisma(m, x, z, ...U, 1.1, 0.06, Y + 5.88, Y + 5.95, '#4a5250'); }); segs.push([x - 0.12, z, x + 0.12, z], [x, z - 0.12, x, z + 0.12]); }

  // ---- muro de la calle, con los enebros rastreros colgando ----
  const MURO: P2[] = [[-11.4, 155.6], [-7.7, 158.6], [-3.9, 163.4], [-0.2, 168.2], [3.1, 173.6], [5.6, 180]];
  const pie = (q: { p: P2; n: P2 }) => suelo(q.p[0] + q.n[0] * 0.5, q.p[1] + q.n[1] * 0.5), alto = (q: { p: P2; n: P2; s: number }) => pie(q) + 0.35 + 0.85 * Math.min(1, q.s / 5, (29 - q.s) / 6 + 0.15);
  murete(m, segs, MURO, pie, alto, 0.25, '#948d7f', 3, '#8d8678', (q) => suelo(q.p[0] - q.n[0] * 0.4, q.p[1] - q.n[1] * 0.4));
  const largo = [0]; MURO.slice(1).forEach((b, k) => largo.push(largo[k] + Math.hypot(b[0] - MURO[k][0], b[1] - MURO[k][1])));
  const en = (s: number) => { let k = 1; while (k < MURO.length - 1 && largo[k] < s) k++; const a = MURO[k - 1], b = MURO[k], L = largo[k] - largo[k - 1], t = (s - largo[k - 1]) / L, n: P2 = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], p: P2 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return { p, n, s }; };
  const VERDES = ['#8a9a3f', '#74862f', '#5d702b', '#98a64a', '#667a31'], F = 20;
  // Bulto de follaje que se ve de lejos y hojas encima, que se cargan al acercarse. El perfil cae 60 cm por delante del muro.
  const perfil: P2[] = [[0.5, -0.6], [0.55, -0.1], [0.2, 0.3], [-0.6, 0.45], [-1.6, 0.3], [-2.3, -0.3]];
  const mata = (s: number, j: number, o = 0): V3 => { const q = en(s), y = alto(q), r = 0.75 + 0.45 * azar(Math.floor(s * 1.4) * 3.7 + j * 1.9), [v, h] = perfil[j], x = q.p[0] + q.n[0] * v * r, z = q.p[1] + q.n[1] * v * r; return [x, (j > 2 ? Math.max(y, suelo(x, z)) : y) + h * r + o, z]; };
  m.con(MAT.hoja, () => { for (let i = 0; i < F * 1.4; i++) for (let j = 0; j < 5; j++) { const s = 1.5 + i / 1.4, t = s + 1 / 1.4, q = en(s), n: V3 = [q.n[0] * (2.5 - j), 2, q.n[1] * (2.5 - j)]; m.quad(mata(s, j), mata(t, j), mata(t, j + 1), mata(s, j + 1), ['#2f3a1c', '#2a3419', '#36421f'][(i * 3 + j) % 3], n); } });
  // Ramas tendidas: unas pocas grandes que se ven siempre y muchas finas al acercarse.
  const sobre = (a: number, b: number): { p: V3; n: V3 } => { const s = 1.4 + a * F, f = b * 4.99, j = Math.floor(f), p = mata(s, j), r = mata(s, j + 1), t = f - j, q = en(s); return { p: [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t, p[2] + (r[2] - p[2]) * t], n: [q.n[0] * (1 - f * 0.16), 0.55, q.n[1] * (1 - f * 0.16)] }; };
  m.con(MAT.hoja, () => { for (let i = 0; i < 620; i++) { const { p, n } = sobre(azar(i * 1.37 + 3), azar(i * 2.71 + 8)); rama(m, p, n, 0.42 + 0.22 * azar(i), i, VERDES, 4); } });
  d.con(MAT.hoja, () => { for (let i = 0; i < 2600; i++) { const { p, n } = sobre(azar(i * 1.91 + 5), azar(i * 3.33 + 1)); rama(d, p, n, 0.3 + 0.28 * azar(i + 0.5), i + 900, VERDES, 5); }
    // Hiedra que asoma por debajo y baja por el hormigón.
    hojas(d, 1500, 77, 0.075, ['#3c5a2a', '#4d7034', '#2f4a22'], (a, b) => { const s = 2 + a * 17, q = en(s), y = alto(q); return { p: [q.p[0] + q.n[0] * 0.16, y - 0.1 - b * b * 0.85 * (0.4 + 0.6 * azar(Math.floor(s * 2.3))), q.p[1] + q.n[1] * 0.16], n: [q.n[0], 0.2, q.n[1]] }; }); });
  { // Hiedra en la esquina del vestuario que mira a la calle (P21).
    const e: P2 = [-7.3, 164.6], a: P2 = [-0.956, 0.297], b: P2 = [0.34, 0.94], g = suelo(...e);
    d.con(MAT.hoja, () => { for (const [u, n, L] of [[a, [-0.297, -0.956], 1.5], [b, [0.94, -0.34], 2.6]] as [P2, P2, number][]) hojas(d, 1100, L * 10, 0.12, ['#4f7034', '#3f5c2b', '#658543', '#38502a'], (s, h) => { const t = s * L * (0.35 + 0.65 * h); return { p: [e[0] + u[0] * t + n[0] * 0.08, g + h * 3.3, e[1] + u[1] * t + n[1] * 0.08], n: [n[0], 0.25, n[1]] }; }); }); }

  // ---- ciruelos rojos entre la playa y la calle, y arbustos del talud ----
  const ROJOS = ['#4a2832', '#5a333d', '#3a2028', '#6a3f48'];
  for (const [x, z, r, k] of [[5.6, 183.6, 1.7, 1], [7.9, 187.6, 1.9, 2], [3.6, 180.4, 1.1, 3]] as const) { const g = suelo(x, z), h = 1.5 + r * 0.5; m.con(MAT.madera, () => { tubo(m, [[x, g - 0.2, z], [x + 0.05, g + h * 0.6, z], [x, g + h + 0.3, z]], 0.1, '#43362e', 7, 0.06); for (let i = 0; i < 4; i++) { const a = i * 1.6 + k; tubo(m, [[x, g + h * 0.75, z], [x + Math.cos(a) * r * 0.6, g + h + r * 0.6, z + Math.sin(a) * r * 0.6]], 0.05, '#43362e', 5, 0.02); } });
    const esf = (a: number, b: number): V3 => { const t = Math.acos(1 - 2 * a), f = b * 6.283; return [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)]; };
    m.con(MAT.hoja, () => hojas(m, 260, k * 17, 0.34, ROJOS, (a, b) => { const n = esf(a, b), q = r * (0.55 + 0.4 * azar(a * 91 + b)); return { p: [x + n[0] * q, g + h + r * 0.75 + n[1] * q * 0.85, z + n[2] * q], n }; })); d.con(MAT.hoja, () => hojas(d, 1500, k * 29, 0.11, ROJOS, (a, b) => { const n = esf(a, b), q = r * (0.75 + 0.3 * azar(a * 57 + b * 3)); return { p: [x + n[0] * q, g + h + r * 0.75 + n[1] * q * 0.85, z + n[2] * q], n }; }));
    segs.push([x - 0.12, z, x + 0.12, z], [x, z - 0.12, x, z + 0.12]); }

  // ---- franja entre la calle Nueva alta y la baja: talud con mata baja, bordillo y barandilla negra (P21) ----
  const ALTA: P2[] = [[2.9, 139], [3.7, 146], [4.9, 152], [6.6, 158], [7.5, 163], [9, 168.5], [10.9, 175], [13, 181], [15.6, 187.5]], ANCHO = 1.5;
  const lin = ALTA.slice(1).flatMap((b, k) => { const a = ALTA[k], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P2 = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], N = Math.round(L); return Array.from({ length: N + (k === ALTA.length - 2 ? 1 : 0) }, (_, i) => ({ p: [a[0] + ((b[0] - a[0]) * i) / N, a[1] + ((b[1] - a[1]) * i) / N] as P2, n })); });
  const f = (q: (typeof lin)[number], v: number, h: number): V3 => { const x = q.p[0] + q.n[0] * v, z = q.p[1] + q.n[1] * v; return [x, suelo(x, z) + h, z]; }, ancho = (q: (typeof lin)[number]) => (q.p[1] < 150 ? 0.7 : ANCHO);
  for (let k = 0; k + 1 < lin.length; k++) { const A = lin[k], B = lin[k + 1], n: V3 = [A.n[0], 0, A.n[1]], wa = ancho(A), wb = ancho(B);
    m.con(MAT.hormigon, () => { m.quad(f(A, 0, 0.27), f(B, 0, 0.27), f(B, 0.2, 0.27), f(A, 0.2, 0.27), '#99948a', ARRIBA); m.quad(f(A, 0, -0.3), f(B, 0, -0.3), f(B, 0, 0.27), f(A, 0, 0.27), '#8f8a80', [-n[0], 0, -n[2]]); m.quad(f(A, 0.2, -0.3), f(B, 0.2, -0.3), f(B, 0.2, 0.27), f(A, 0.2, 0.27), '#8f8a80', n); });
    m.con(MAT.hierba, () => { m.quad(f(A, 0.2, 0.22), f(B, 0.2, 0.22), f(B, wb, 0.2), f(A, wa, 0.2), '#66703f', ARRIBA); m.quad(f(A, wa, -0.2), f(B, wb, -0.2), f(B, wb, 0.2), f(A, wa, 0.2), '#66703f', n); }); }
  d.con(MAT.hoja, () => hojas(d, 3600, 71, 0.085, ['#6d7f3c', '#56692f', '#83904c', '#4a5c2b', '#7a6a3c'], (a, b) => { const q = lin[Math.floor(a * (lin.length - 1))], v = 0.35 + b * (ancho(q) - 0.45), p = f(q, v, 0.21 + 0.2 * azar(a * 313 + b * 7)), t = azar(a * 77); return { p: [p[0] - q.n[1] * t, p[1], p[2] + q.n[0] * t], n: [azar(b * 9) - 0.5, 1, azar(b * 5) - 0.5] }; }));
  // Remate del muro de la calle Barrio, donde se queda sin altura: el terreno partido dejaba ver el cielo.
  murete(m, segs, [[-1.0, 146], [0.45, 154.3], [0.6, 155.2]], (q) => suelo(q.p[0] + 0.5, q.p[1]) - 0.3, (q) => Math.max(suelo(q.p[0] + 0.45, q.p[1]), suelo(q.p[0] - 0.45, q.p[1])) + 0.14, 0.6, '#9a9486', 3, '#8d8678');
  baranda(m, segs, ALTA, (q) => suelo(...q.p) + 0.27, 0.9, true);
  return segs;
}

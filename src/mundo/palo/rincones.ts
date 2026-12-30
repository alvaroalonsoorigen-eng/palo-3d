/** Rincones de Palo a mano: el solar abierto de la calle San Victorián y el huerto de la esquina de la calle Baja, junto a la casa de piedra 3095108.
 *  Visto en Street View (abril de 2025, puntos P05, P11 y P12) y en la foto del Catastro. ESTIMADO: sitio de cada poste y mata, y altos (unos 30 cm). */
import { ShapeUtils, Vector2 } from 'three';
import { azar } from '../../datos';
import { MAT, matiz, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { hojas, prisma } from '../piezas';
import { esfera, tubo } from '../taller';
import { ciruelo, podadoBarrio } from './barrioDetalle';
import { tira } from './fase2';
import { anda, ARRIBA, murete, type P2 } from './suelos-kit';

type Suelo = (x: number, z: number) => number;
const al = (k: number) => azar(k * 3.17 + 0.9);
/** Paño de suelo tendido sobre el terreno: el polígono se parte hasta que ningún lado pasa de un metro. */
export function manto(m: Malla, l: P2[], y: Suelo, mat: number, c: string, var_ = 0.05) {
  const p = (q: P2): V3 => [q[0], y(q[0], q[1]), q[1]], md = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const parte = (a: P2, b: P2, e: P2) => { const [i, j, k] = [L(a, b), L(b, e), L(e, a)], M = Math.max(i, j, k); if (M < 1) { m.tri(p(a), p(b), p(e), matiz(c, azar(Math.round(a[0] * 2) + Math.round(a[1] * 2) * 31), var_), ARRIBA); return; } if (M === i) { const q = md(a, b); parte(a, q, e); parte(q, b, e); } else if (M === j) { const q = md(b, e); parte(a, b, q); parte(a, q, e); } else { const q = md(e, a); parte(a, b, q); parte(q, b, e); } };
  m.con(mat, () => { for (const [a, b, e] of ShapeUtils.triangulateShape(l.map((q) => new Vector2(...q)), [])) parte(l[a], l[b], l[e]); });
}
/** Mata redonda de hoja menuda. */
const mata = (m: Malla, x: number, y: number, z: number, R: number, H: number, n: number, sem: number, t: string[], tam = 0.09) => m.con(MAT.hoja, () => hojas(m, n, sem, tam, t, (a, b) => { const g = a * 6.283, e = Math.asin(b), r = 0.72 + 0.28 * al(sem + a * 971), q: V3 = [Math.cos(g) * Math.cos(e), Math.sin(e), Math.sin(g) * Math.cos(e)]; return { p: [x + q[0] * R * r, y + q[1] * H * r, z + q[2] * R * r], n: [q[0], q[1] + 0.25, q[2]] }; }));
/** Seto sin recortar entre dos puntos. */
const seto = (m: Malla, suelo: Suelo, l: P2[], ancho: number, alto: number, dens: number, sem: number, t: string[]) => { for (const [i, q] of anda(l, 0.7).entries()) mata(m, q.p[0] + (al(sem + i) - 0.5) * 0.3, suelo(...q.p) - 0.05, q.p[1] + (al(sem + i * 3) - 0.5) * 0.3, ancho * (0.8 + 0.4 * al(sem + i * 7)), alto * (0.75 + 0.45 * al(sem + i * 5)), dens, sem * 13 + i, t); };
const VERDES = ['#4f6b2f', '#5e7d3a', '#3f5827', '#74904a'];

/** Solar sin edificar: hierba rala, postes viejos de cerca, dos bastidores de hierro, árbol podado y seto al fondo. */
function solar(m: Malla, suelo: Suelo, segs: Segmento[]) {
  const S = (x: number, z: number) => suelo(x, z) + 0.17;
  manto(m, [[-26.5, -15.6], [-26.7, -27.4], [-24.6, -27.8], [-13.9, -31.6], [-10.5, -19.5], [-18.3, -16.9]], S, MAT.tierra, '#857f6b', 0.08);
  // Bordillo de hormigón de la calle y rincón pavimentado al pie de la casa blanca.
  m.con(MAT.hormigon, () => { const Q = anda([[-26.75, -15.2], [-26.95, -27.4]], 1); Q.slice(1).forEach((b, k) => { const a = Q[k], e = (q: typeof a, v: number, h: number): V3 => [q.p[0] + v, S(...q.p) + h, q.p[1]], c = matiz('#99938a', al(k), 0.08).clone(); m.quad(e(a, -0.18, 0.05), e(b, -0.18, 0.05), e(b, 0.18, 0.05), e(a, 0.18, 0.05), c, ARRIBA); m.quad(e(a, -0.18, -0.2), e(b, -0.18, -0.2), e(b, -0.18, 0.05), e(a, -0.18, 0.05), c, [-1, 0, 0]); m.quad(e(a, 0.18, -0.2), e(b, 0.18, -0.2), e(b, 0.18, 0.05), e(a, 0.18, 0.05), c, [1, 0, 0]); }); });
  manto(m, [[-28, -12.4], [-23.1, -13.5], [-23.5, -14.5], [-18.7, -16.2], [-18.3, -16.9], [-26.5, -15.5]], S, MAT.hormigon, '#928c81');
  // Postes de hormigón de la cerca vieja, torcidos, y alambre flojo.
  const P: P2[] = [-16.4, -18, -19.7, -21.4, -23.6, -25.2, -26.8].map((z, i) => [-26.1 + 0.12 * al(i), z]), cab: V3[] = [];
  P.forEach(([x, z], i) => { const h = 0.75 + 0.4 * al(i * 5), t = (al(i * 7) - 0.5) * 0.22, w = (al(i * 9) - 0.5) * 0.2, y = S(x, z); cab.push([x + t, y + h, z + w]); m.con(MAT.hormigon, () => tubo(m, [[x, y - 0.2, z], [x + t, y + h, z + w]], 0.055, matiz('#a39d90', al(i), 0.1).getStyle(), 4)); });
  m.con(MAT.metal, () => cab.slice(1).forEach((b, k) => { const a = cab[k], c: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.16, (a[2] + b[2]) / 2]; tubo(m, [a, c, b], 0.005, '#6d665a', 3); }));
  segs.push([-26.05, -16, -26.05, -27.4]);
  // Bastidores de ángulo oxidado y portillo junto a la casa.
  const hierro = '#7a5a41'; m.con(MAT.metal, () => {
    for (const [x, z, w] of [[-25.3, -20.6, 1.5], [-24.7, -23, 1.2]] as const) { const y = S(x, z), a: V3 = [x, y, z], b: V3 = [x + 0.25, y, z - w], c: V3 = [x + 0.12, y + 0.95, z - w * 0.45]; tubo(m, [a, c], 0.022, hierro, 4); tubo(m, [c, b], 0.022, hierro, 4); tubo(m, [[x + 0.05, y + 0.42, z - w * 0.2], [x + 0.2, y + 0.42, z - w * 0.76]], 0.018, hierro, 4); }
    const a: P2 = [-24.9, -15.4], b: P2 = [-22.5, -16.2], ya = S(...a), yb = S(...b), e = (t: number, h: number): V3 => [a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t + h, a[1] + (b[1] - a[1]) * t]; for (const t of [0, 0.5, 1]) tubo(m, [e(t, -0.2), e(t, 1.35)], 0.035, '#7d776b', 5); for (const h of [0.35, 0.8, 1.28]) tubo(m, [e(0, h), e(1, h)], 0.018, '#7d776b', 4); tubo(m, [e(0, 0.35), e(0.5, 1.28)], 0.014, '#7d776b', 4); tubo(m, [e(0.5, 0.35), e(1, 1.28)], 0.014, '#7d776b', 4);
  });
  podadoBarrio(m, -25.6, S(-25.6, -18.9), -18.9); segs.push([-25.8, -18.9, -25.4, -18.9]);
  mata(m, -25.4, S(-25.4, -18.4) - 0.05, -18.2, 0.75, 0.6, 520, 41, VERDES); mata(m, -25.2, S(-25.2, -19.8) - 0.05, -19.9, 0.5, 0.42, 300, 43, VERDES);
  seto(m, suelo, [[-15.4, -30.6], [-13, -25.5], [-11.6, -20.2]], 0.85, 1.5, 420, 47, VERDES);
  // Hierba rala.
  m.con(MAT.hoja, () => hojas(m, 2600, 53, 0.1, ['#6f8240', '#839350', '#55692f', '#948c5a'], (a, b) => { const x = -26 + a * 13, z = -17.6 - b * 11.5 - a * 1.5; return { p: [x, S(x, z), z], n: [0.3 * (al(a * 77) - 0.5), 0.5, 0.3 * (al(b * 91) - 0.5)] }; }));
}

/** Huerto de la esquina: muro alto con costra sobre la calle Baja, tela metálica, muro bajo por la calle La Meca, puerta de reja con tejadillo y olivos. */
function huerto(m: Malla, suelo: Suelo, segs: Segmento[]) {
  const G = (x: number, z: number) => suelo(x, z) + 0.05, ALTO: P2[] = [[17.95, -15.2], [16.6, -13.6], [15.8, -9.5], [13.6, -5.6], [9.4, -3]], LARGO = 15.6;
  const calle = (q: { p: P2; n: P2 }) => suelo(q.p[0] - q.n[0] * 0.5, q.p[1] - q.n[1] * 0.5), yA = suelo(18.2, -14) + 2.95, yB = suelo(9.6, -2.3) + 1.75, cima = (s: number) => yA + (yB - yA) * Math.min(1, s / LARGO);
  murete(m, segs, ALTO, (q) => Math.min(calle(q), suelo(...q.p)) - 0.2, (q) => cima(q.s), 0.3, '#b3ab98', 51, '#8f8878');
  // Las calles Baja y La Meca llegan de hormigón hasta los muros, sin tierra en medio.
  manto(m, [[1.9, 2.5], [6.5, 2.3], [9.6, -2.3], [7.7, -2.3], [6.6, -4.6], [5.3, -9.8], [4.6, -12.5], [1.8, -12.6], [0.2, -10], [-2.6, -8.1], [3.5, -5.6], [4.3, -2.7], [4.3, -0.9], [3.6, 0.8]], (x, z) => suelo(x, z) + 0.165, MAT.hormigon, '#928c81', 0.03);
  // Tela metálica sobre el muro: postes, alambres y rombos.
  const Q = anda(ALTO, 0.45); m.con(MAT.metal, () => { const e = (i: number, h: number): V3 => [Q[i].p[0], cima(Q[i].s) + h, Q[i].p[1]]; for (let i = 0; i < Q.length; i++) { if (i % 6 === 0) tubo(m, [e(i, 0), e(i, 1.35)], 0.022, '#8c8a83', 5); if (i + 1 < Q.length) { for (const h of [0.1, 0.65, 1.2]) tubo(m, [e(i, h), e(i + 1, h)], 0.004, '#7d7b74', 3); for (let k = 0; k < 4; k++) { const h = 0.1 + k * 0.275; tubo(m, [e(i, h), e(i + 1, h + 0.275)], 0.003, '#7d7b74', 3); tubo(m, [e(i, h + 0.275), e(i + 1, h)], 0.003, '#7d7b74', 3); } } } });
  // Muro bajo de la calle La Meca.
  const BAJO: P2[] = [[7.5, -2.9], [6.7, -4.6], [5.4, -9.8], [4.7, -12.5]]; murete(m, segs, BAJO, (q) => suelo(...q.p), (q) => suelo(...q.p) + 0.95, 0.24, '#a39b8a', 3, '#99927f');
  // Puerta: dos machones de cemento, tejadillo a dos aguas y hoja de reja.
  { const a: P2 = [9.25, -2.75], b: P2 = [7.7, -2.55], y = Math.max(suelo(...a), suelo(...b)) + 0.1, L = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v: P2 = [-u[1], u[0]], e = (s: number, w: number, h: number): V3 => [a[0] + u[0] * s + v[0] * w, y + h, a[1] + u[1] * s + v[1] * w];
    m.con(MAT.hormigon, () => { for (const s of [0.05, L - 0.05]) { const p = e(s, 0, 0); prisma(m, p[0], p[2], u[0], u[1], 0.4, 0.4, y - 0.9, y + 2.05, '#a29b8d'); } const p = e(L / 2, 0, 0); prisma(m, p[0], p[2], u[0], u[1], L + 0.4, 0.36, y + 2.05, y + 2.2, '#99927f'); });
    m.con(MAT.teja, () => { for (const w of [-0.48, 0.48]) m.quad(e(-0.4, w, 2.18), e(L + 0.4, w, 2.18), e(L + 0.4, 0, 2.45), e(-0.4, 0, 2.45), '#b08d6d', [v[0] * w, 1, v[1] * w]); });
    m.con(MAT.barro, () => { for (const s of [-0.4, L + 0.4]) { m.tri(e(s, -0.48, 2.17), e(s, 0.48, 2.17), e(s, 0, 2.44), '#a98065', [u[0] * (s < 0 ? -1 : 1), 0, u[1] * (s < 0 ? -1 : 1)]); } for (let k = 0; k < 9; k++) for (const w of [-0.48, 0.48]) { const s = -0.34 + (k * (L + 0.68)) / 8; tubo(m, [e(s, w * 1.04, 2.2), e(s, 0, 2.47)], 0.06, matiz('#b08d6d', al(k + w), 0.14).getStyle(), 5); } });
    m.con(MAT.metal, () => { for (const h of [0.12, 1, 1.9]) tubo(m, [e(0.25, 0, h), e(L - 0.25, 0, h)], 0.018, '#2b2c2c', 4); for (let k = 0; k <= 8; k++) { const s = 0.25 + ((L - 0.5) * k) / 8; tubo(m, [e(s, 0, 0.1), e(s, 0, 1.92)], 0.01, '#2b2c2c', 4); } }); segs.push([...a, ...b] as Segmento); }
  // Dentro: hierba, setos asilvestrados tras el muro bajo, mata de otoño y hiedra.
  manto(m, [[8.9, -3.3], [13.2, -5.9], [15.3, -9.7], [16.2, -13.6], [17.2, -14.9], [11.5, -14.2], [11.4, -13.4], [4.9, -12.6], [5.7, -9.8], [7, -4.6]], G, MAT.hierba, '#74834c', 0.08);
  seto(m, suelo, [[7.6, -4.6], [6.3, -9.6], [5.8, -11.8]], 0.7, 1.75, 430, 61, VERDES); mata(m, 12, G(12, -6.8), -6.8, 1.1, 1.7, 800, 67, ['#b0762f', '#c08a3a', '#8f6a2c', '#7d8240']); mata(m, 14.2, G(14.2, -8.6), -8.6, 0.8, 1.2, 480, 69, VERDES);
  m.con(MAT.hoja, () => hojas(m, 900, 71, 0.085, VERDES, (a, b) => { const l = anda(BAJO, 0.5), q = l[Math.floor(a * l.length)], h = b * 1.0; return { p: [q.p[0] + q.n[0] * -0.15, suelo(...q.p) + 1.02 - h * h * 0.8, q.p[1] + q.n[1] * -0.15 + (al(b * 997) - 0.5) * 0.4], n: [-q.n[0], 0.4, -q.n[1]] }; }));
  // Casa de piedra: bajante oscura en la esquina del huerto y parra vieja en la esquina de La Meca.
  { const y = suelo(11.4, -13), t = y + 6.6; m.con(MAT.metal, () => tubo(m, [[11.2, y, -13.12], [11.2, t, -13.12]], 0.05, '#4a2f27', 7)); }
  { const a: P2 = [3.95, -14.4], y = suelo(...a), n: V3 = [-0.99, 0, 0.11], e = (s: number, h: number): V3 => [a[0] - 0.07 + s * 0.11, y + h, a[1] + s * 0.99], T = '#4d4034'; m.con(MAT.madera, () => { tubo(m, [e(0, -0.1), e(0.12, 0.8), e(-0.08, 1.7), e(0.1, 2.5)], 0.055, T, 6, 0.04); for (let k = 0; k < 9; k++) { const s = (k % 2 ? 1 : -1) * (0.5 + 1.1 * al(k)), h = 1.5 + k * 0.24; tubo(m, [e(0.05, h - 0.3), e(s * 0.5, h + 0.1), e(s, h + 0.05 + 0.4 * al(k * 3))], 0.022, T, 4, 0.01); } }); m.con(MAT.hoja, () => hojas(m, 420, 83, 0.1, ['#6b8038', '#7f9446', '#54692c'], (u, w) => ({ p: e((u - 0.5) * 3.2, 1.6 + w * 2.1), n }))); }
}

/** Muro de hormigón entre la calle Barrio y la entrada de la calle Nueva, con barandilla negra y dos bolas de piedra encima (Street View P09, abril de 2025). */
function muroBolas(m: Malla, suelo: Suelo, segs: Segmento[]) {
  const l: P2[] = [[0.35, 127.5], [0.75, 128.1], [2.4, 130.2], [4.7, 133.2], [5.7, 134.1], [10, 137.05], [14.9, 140.2], [19.6, 142.4]], alt = (q: { p: P2; n: P2; s: number }) => { const a = suelo(q.p[0] + q.n[0] * 0.7, q.p[1] + q.n[1] * 0.7), b = suelo(q.p[0] - q.n[0] * 0.7, q.p[1] - q.n[1] * 0.7); return Math.max(a, b) + 0.17 + 0.3 * Math.min(1, q.s / 2.2); };
  murete(m, segs, l, (q) => suelo(...q.p) - 1.2, alt, 0.3, '#a29b8d', 3, '#99927f');
  const Q = anda(l, 0.13), bola = (s: number, r: number) => { const q = Q.reduce((a, b) => (Math.abs(b.s - s) < Math.abs(a.s - s) ? b : a)), y = alt(q); m.con(MAT.enfoscado, () => esfera(m, [q.p[0], y + r * 0.93, q.p[1]], r, '#a9a394', 18)); };
  bola(1.15, 0.19); bola(2.15, 0.19);
  const B = Q.filter((q) => q.s > 3.2), N = '#22252a'; m.con(MAT.metal, () => { const e = (q: (typeof B)[0], h: number): V3 => [q.p[0], alt(q) + h, q.p[1]]; for (const h of [0.1, 0.92]) for (let i = 0; i + 1 < B.length; i++) tubo(m, [e(B[i], h), e(B[i + 1], h)], h > 0.5 ? 0.022 : 0.014, N, 4); B.forEach((q, i) => tubo(m, [e(q, i % 13 ? 0.1 : -0.02), e(q, i % 13 ? 0.92 : 0.98)], i % 13 ? 0.008 : 0.024, N, i % 13 ? 3 : 5)); const z = B[B.length - 1]; tubo(m, [e(z, -0.02), e(z, 0.98)], 0.024, N, 5); });
  // Parche claro de hormigón y sus dos tapas, a la entrada de la calle.
  const y = (x: number, z: number) => suelo(x, z) + 0.172; manto(m, [[-0.9, 130.6], [1.7, 130.4], [3.6, 133.2], [3.4, 135.6], [0.6, 135.2], [-0.2, 133.4]], y, MAT.hormigon, '#b3ac9f', 0.02);
  m.con(MAT.metal, () => { for (const [x, z] of [[1.3, 132.2], [2.2, 134]] as P2[]) { const n = 18, c: V3 = [x, y(x, z) + 0.008, z], e = (k: number): V3 => { const g = (k / n) * 6.2832, a = x + Math.cos(g) * 0.31, b = z + Math.sin(g) * 0.31; return [a, y(a, b) + 0.008, b]; }; for (let k = 0; k < n; k++) m.tri(c, e(k), e(k + 1), k % 2 ? '#5d5148' : '#64584e', ARRIBA); } });
}
/** Final de las dos calles Nuevas: explanada y vuelta de grava, sendas de tierra (ortofoto del IGN) y la valla de barrotes de madera gris (Street View P22 y P25). */
function finNueva(m: Malla, suelo: Suelo, segs: Segmento[]) {
  const LOT: P2[] = [[17.6, 291.5], [21.9, 291.5], [21.6, 297.5], [19.8, 301], [15, 302.4], [4.6, 303.4], [4.4, 296.6], [10.5, 296.8], [16.6, 295.6]];
  const canto = (x: number, z: number) => Math.min(...LOT.map((a, k) => { const b = LOT[(k + 1) % LOT.length], u = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((x - a[0]) * u[0] + (z - a[1]) * u[1]) / (u[0] * u[0] + u[1] * u[1]))); return Math.hypot(x - a[0] - u[0] * t, z - a[1] - u[1] * t); }));
  manto(m, LOT, (x, z) => suelo(x, z) + (Math.abs(x - 19.7) < 2.25 && z < 297.6 ? 0.225 : 0.05 + 0.175 * Math.min(1, canto(x, z) / 1.2)), MAT.enfoscado, '#b5ada0', 0.09);
  tira(m, suelo, [[18.6, 300], [14.6, 303.6], [13.4, 310], [14.8, 320], [17.2, 331]], [1.8, 1.3, 1.1, 1.1, 1], MAT.enfoscado, '#a39880', 0.07);
  tira(m, suelo, [[27.4, 290.5], [28.3, 294], [31, 296.4], [36.5, 295.7], [40.6, 297.2], [42, 300.8], [40.2, 304.3], [36.5, 305.6], [33.4, 304]], [3.2, 3.4, 2.8, 2.6, 2.6, 2.6, 2.6, 2.4, 1.6], MAT.enfoscado, '#bbb4a7', 0.225);
  tira(m, suelo, [[27.4, 294.5], [26.6, 300.5], [24, 307], [25.2, 314]], [3, 3, 2.4, 1.4], MAT.enfoscado, '#a89d88', 0.215);
  // Valla de barrotes: poste cada dos metros, dos travesaños y barrotes finos, de madera vieja.
  const Q = anda([[17.7, 201], [18.6, 209], [18.1, 221], [18.1, 238], [18.7, 254], [20.3, 267], [21.5, 278], [22.4, 292]], 0.155), M = ['#8f8573', '#9b917e', '#857a68', '#a39a88'], e = (q: (typeof Q)[0], h: number, v = 0): V3 => [q.p[0] + q.n[0] * v, suelo(...q.p) + 0.12 + h, q.p[1] + q.n[1] * v];
  m.con(MAT.madera, () => { Q.forEach((q, i) => { const c = M[Math.floor(al(i * 3.1) * 4)]; if (i % 13 === 0 || i === Q.length - 1) tubo(m, [e(q, -0.35), e(q, 1.02)], 0.055, c, 6); else tubo(m, [e(q, 0.14), e(q, 0.86 + 0.02 * al(i))], 0.021, c, 4); }); for (let i = 0; i + 13 <= Q.length + 11; i += 13) { const a = Q[i], b = Q[Math.min(Q.length - 1, i + 13)]; if (a === b) continue; for (const h of [0.18, 0.88]) tubo(m, [e(a, h), e(b, h)], h > 0.5 ? 0.042 : 0.032, M[(i / 13) % 4], 6); } });
  Q.filter((_, i) => i % 13 === 0).slice(1).forEach((b, k) => { const a = Q[k * 13]; segs.push([...a.p, ...b.p] as Segmento); });
  for (const [x, z] of [[15.6, 272.4], [21.4, 262.6]] as P2[]) { ciruelo(m, x, suelo(x, z), z); segs.push([x - 0.12, z, x + 0.12, z]); }
}

export function mallaRincones(m: Malla, _d: Malla, suelo: Suelo): Segmento[] { const s: Segmento[] = []; solar(m, suelo, s); huerto(m, suelo, s); muroBolas(m, suelo, s); finNueva(m, suelo, s); return s; }

/** Casa 3095109, junto a la plaza Mayor: cuerpo bajo de canto con terraza de balaustrada, puerta ocre en alto, trepadoras y, delante, el patio con arco rebajado, reja y pilar con tejadillo.
 *  Leído en la foto de fachada del Catastro. ESTIMADO: distancia del arco a la casa (2,6 m) y altos (unos 20 cm). */
import { azar } from '../../datos';
import { MAT, matiz, type Malla, type V3 } from '../malla';
import { hojas } from '../piezas';
import { torno, tubo } from '../taller';
import type { Segmento } from '../edificios';

type Cara = { L: number; g: (s: number, v?: number) => number; en: (s: number, y: number, v: number) => V3; caja: (M: Malla, s0: number, s1: number, y0: number, y1: number, v0: number, v1: number, c: string) => void; P: { nx: number; nz: number } };
const ARRIBA: V3 = [0, 1, 0], HORM = '#a39c8c';

export function casaBalaustrada(m: Malla, d: Malla, C: Cara, segs: Segmento[]) {
  const L = C.L, y = C.g(1.2), T = y + 4.85, F = 2.15, n: V3 = [C.P.nx, 0, C.P.nz], o = C.en(0, 0, 0), q1 = C.en(1, 0, 0), u: [number, number] = [q1[0] - o[0], q1[2] - o[2]], bajo = Math.min(C.g(0), C.g(L)) - 0.6;
  const muro = (s0: number, s1: number, y0: number, y1: number, v: number, c: string, cara = n, tipo = 2) => { const p = C.en(0, 0, v); m.marco = { ox: p[0], oz: p[2], ux: u[0], uz: u[1], tipo, L, g: y }; m.quad(C.en(s0, y0, v), C.en(s1, y0, v), C.en(s1, y1, v), C.en(s0, y1, v), c, cara); m.marco = null; };
  const costado = (s: number, v0: number, v1: number, y0: number, y1: number, w: number, c: string) => { const a = C.en(s, 0, v0); m.marco = { ox: a[0], oz: a[2], ux: n[0] * Math.sign(v1 - v0), uz: n[2] * Math.sign(v1 - v0), tipo: 2, L: Math.abs(v1 - v0), g: y }; m.quad(C.en(s, y0, v0), C.en(s, y0, v1), C.en(s, y1, v1), C.en(s, y1, v0), c, [u[0] * w, 0, u[1] * w]); m.marco = null; };
  const PI = '#a48c66';
  muro(0, L, bajo, T, 0, PI); costado(L, 0, -F, bajo, T, 1, PI); costado(0, 0, -F, bajo, T, -1, PI);
  // Terraza: losa con canto que vuela, solado, balaustrada de hormigón y machones.
  m.con(MAT.hormigon, () => { C.caja(m, -0.05, L + 0.12, T - 0.02, T + 0.16, -F, 0.16, HORM); C.caja(m, 0.02, L + 0.08, T + 0.16, T + 0.26, -0.13, 0.12, HORM); C.caja(m, 0.02, L + 0.08, T + 0.92, T + 1.05, -0.15, 0.13, '#99917f');
    for (const s of [0.1, 3.05, L - 0.06]) C.caja(m, s - 0.13, s + 0.13, T + 0.16, T + 1.1, -0.15, 0.13, '#a89f8c'); });
  const B = Math.round(L / 0.21); for (let i = 0; i < B; i++) { const s = 0.36 + i * 0.21; if (s > L - 0.25 || Math.abs(s - 3.05) < 0.2) continue; m.con(MAT.hormigon, () => torno(m, C.en(s, T + 0.26, 0), [[0.065, 0], [0.065, 0.05], [0.04, 0.09], [0.075, 0.26], [0.055, 0.42], [0.035, 0.52], [0.06, 0.6], [0.06, 0.66]], 8, matiz('#b0a793', azar(i * 3.1), 0.08).getStyle())); }
  // Huecos: puerta doble de tablas abajo; arriba, ventana con persiana, puerta ocre y ventana verdosa.
  const tablas = (a: number, b: number, h0: number, h1: number, c: string, N: number) => m.con(MAT.madera, () => { for (let i = 0; i < N; i++) C.caja(m, a + ((b - a) * i) / N, a + ((b - a) * (i + 1)) / N - 0.006, y + h0, y + h1, 0.015, 0.04, matiz(c, azar(i * 5.3 + h1), 0.12).getStyle()); });
  const cerco = (a: number, b: number, h0: number, h1: number, c: string) => m.con(MAT.madera, () => { C.caja(m, a - 0.07, a, y + h0, y + h1 + 0.07, 0, 0.06, c); C.caja(m, b, b + 0.07, y + h0, y + h1 + 0.07, 0, 0.06, c); C.caja(m, a - 0.07, b + 0.07, y + h1, y + h1 + 0.08, 0, 0.06, c); });
  tablas(0.42, 1.95, 0.02, 2.0, '#59402f', 9); cerco(0.42, 1.95, 0, 2.0, '#4a372a');
  m.con(MAT.persiana, () => C.caja(m, 1.12, 2.0, y + 3.0, y + 4.35, 0.01, 0.03, '#c9d6cd')); cerco(1.12, 2.0, 2.95, 4.35, '#4b3a2d'); m.con(MAT.hormigon, () => C.caja(m, 1.0, 2.12, y + 2.84, y + 2.94, 0, 0.12, HORM));
  tablas(2.32, 3.02, 2.6, 4.42, '#a5793c', 1); cerco(2.32, 3.02, 2.6, 4.42, '#8b7a5e');
  m.con(MAT.persiana, () => C.caja(m, 4.45, 5.05, y + 3.35, y + 4.35, 0.01, 0.03, '#4d8a80')); cerco(4.45, 5.05, 3.35, 4.35, '#5b5a4c');
  // Farol, bajante y tubo de la terraza.
  m.con(MAT.metal, () => { C.caja(m, 2.59, 2.75, y + 4.52, y + 4.74, 0.08, 0.22, '#2a2a2b'); tubo(m, [C.en(0.1, T - 0.1, 0.1), C.en(L - 0.1, T - 0.14, 0.1)], 0.045, '#c9c5b8', 7); tubo(m, [C.en(3.98, T - 0.12, 0.1), C.en(3.98, y + 2.7, 0.1)], 0.045, '#bdb8aa', 7); });
  // Repisa de la puerta alta, con baranda, y figura de piedra sobre su peana.
  m.con(MAT.hormigon, () => C.caja(m, 2.1, L, y + 2.42, y + 2.58, 0, 0.95, '#968e7e'));
  m.con(MAT.metal, () => { const l = [C.en(3.2, y + 2.58, 0.9), C.en(L - 0.05, y + 2.58, 0.9)], N = 14, p = (t: number, h: number): V3 => [l[0][0] + (l[1][0] - l[0][0]) * t, l[0][1] + h, l[0][2] + (l[1][2] - l[0][2]) * t]; tubo(m, [p(0, 0.85), p(1, 0.85)], 0.016, '#2f6b4a', 5); tubo(m, [p(0, 0.1), p(1, 0.1)], 0.012, '#2f6b4a', 5); for (let i = 0; i <= N; i++) tubo(m, [p(i / N, 0), p(i / N, 0.85)], 0.009, '#2f6b4a', 4); });
  m.con(MAT.piedra, () => { torno(m, C.en(3.52, y + 2.58, 0.32), [[0.15, 0], [0.15, 0.1], [0.1, 0.14], [0.1, 0.62], [0.15, 0.68], [0.15, 0.74]], 8, '#8f8775'); torno(m, C.en(3.52, y + 3.32, 0.32), [[0.12, 0], [0.13, 0.12], [0.1, 0.24], [0.13, 0.36], [0.06, 0.46], [0.045, 0.49], [0.075, 0.56], [0.07, 0.64], [0.01, 0.69]], 9, '#7f7868'); });
  // Pilar de la derecha, rematado en ladrillo.
  m.con(MAT.piedra, () => { C.caja(m, L - 0.02, L + 0.5, bajo, T + 1.25, -0.5, 0.02, '#8e8574'); C.caja(m, L - 0.07, L + 0.55, T + 1.25, T + 1.33, -0.55, 0.07, '#a39a87'); }); m.con(MAT.enfoscado, () => C.caja(m, L + 0.08, L + 0.4, T + 1.33, T + 1.52, -0.4, -0.08, '#a65a3d'));
  // Trepadora de hoja clara entre la puerta baja y la ventana.
  const HV = ['#93a058', '#b3ba74', '#6f8241', '#c6c98d', '#5c7036'];
  for (const [M, N, k] of [[m, 900, 3], [d, 1500, 71]] as const) M.con(MAT.hoja, () => hojas(M, N, k, 0.075, HV, (a, b) => { const s = 0.15 + a * 2.6, tope = 2.95 + 0.55 * Math.max(0, 1 - Math.abs(s - 0.5) / 0.6) + 0.2 * Math.sin(s * 6), h = 2.0 + (tope - 2.0) * b; return { p: C.en(s, y + h, 0.08 + 0.2 * azar(a * 311 + b)), n: [n[0], 0.35, n[2]] }; }));

  // ---- Patio de delante: arco rebajado, reja, pilar con tejadillo y murete ----
  const V = 2.6, a0 = -0.3, a1 = 2.85, g = C.g(1.4, V), Y = g + 2.35, N = 14, arco = (s: number) => Y - 0.42 * Math.pow(Math.abs((s - (a0 + a1) / 2) / ((a1 - a0) / 2)), 2.2), cp = '#978d79';
  m.con(MAT.piedra, () => { for (let i = 0; i < N; i++) { const s0 = a0 + ((a1 - a0) * i) / N, s1 = a0 + ((a1 - a0) * (i + 1)) / N, h0 = arco(s0), h1 = arco(s1), t = Y + 0.26, c = matiz(cp, azar(i * 7.7), 0.1).getStyle(), e = C.en; m.quad(e(s0, h0, V), e(s1, h1, V), e(s1, t, V), e(s0, t, V), c, n); m.quad(e(s0, h0, V - 0.32), e(s1, h1, V - 0.32), e(s1, t, V - 0.32), e(s0, t, V - 0.32), c, [-n[0], 0, -n[2]]); m.quad(e(s0, h0, V), e(s1, h1, V), e(s1, h1, V - 0.32), e(s0, h0, V - 0.32), '#70685a', [0, -1, 0]); } C.caja(m, a0 - 0.05, a1 + 0.1, Y + 0.26, Y + 0.36, V - 0.38, V + 0.06, '#a49a80'); });
  // Reja de cuadros de dos hojas, entornada a ras del arco.
  m.con(MAT.metal, () => { const c = '#5a4d43', t = g + 1.45, b = (s: number) => C.g(s, V) + 0.06; for (let i = 0; i <= 13; i++) { const s = a0 + 0.06 + ((a1 - a0 - 0.12) * i) / 13; tubo(m, [C.en(s, b(s), V - 0.16), C.en(s, t, V - 0.16)], i % 13 && i !== 7 ? 0.007 : 0.018, c, 4); } for (let k = 0; k <= 6; k++) { const f = k / 6; tubo(m, [C.en(a0 + 0.06, b(a0) + (t - b(a0)) * f, V - 0.16), C.en(a1 - 0.06, b(a1) + (t - b(a1)) * f, V - 0.16)], k % 6 ? 0.007 : 0.016, c, 4); } });
  // Pilar de piedra y tejadillo de placa ondulada a dos aguas.
  const p0 = 2.85, p1 = 3.95, gp = Math.min(C.g(p0, V), C.g(p1, V)) - 0.4, H = g + 2.55; muro(p0, p1, gp, H, V, '#857c6b'); muro(p0, p1, gp, H, V - 0.7, '#857c6b', [-n[0], 0, -n[2]]); costado(p0, V - 0.7, V, gp, H, -1, '#857c6b'); costado(p1, V, V - 0.7, gp, H, 1, '#857c6b');
  const pm = (p0 + p1) / 2; m.con(MAT.piedra, () => { for (const v of [V, V - 0.7]) m.tri(C.en(p0, H, v), C.en(p1, H, v), C.en(pm, H + 0.5, v), '#857c6b', v === V ? n : [-n[0], 0, -n[2]]); });
  m.con(MAT.hormigon, () => { const W = 10; for (const l of [-1, 1]) for (let i = 0; i < W; i++) { const v0 = V + 0.2 - (1.1 * i) / W, v1 = V + 0.2 - (1.1 * (i + 1)) / W, z = (k: number) => (k % 2 ? 0.04 : 0), e = pm + l * 0.85, c = i % 2 ? '#8b7a56' : '#77694b'; for (const h of [0, -0.03]) m.quad(C.en(pm, H + 0.6 + z(i) + h, v0), C.en(pm, H + 0.6 + z(i + 1) + h, v1), C.en(e, H - 0.02 + z(i + 1) + h, v1), C.en(e, H - 0.02 + z(i) + h, v0), c, h ? [0, -1, 0] : ARRIBA); } });
  // Hiedra que salta del pilar al arco.
  m.con(MAT.hoja, () => hojas(m, 520, 19, 0.06, ['#6e3f36', '#80503f', '#54643a', '#6b7a45', '#47552f'], (a, b) => ({ p: C.en(2.35 + a * 0.85, Y + 0.38 + (b - 0.6) * 0.7 * a, V + 0.05 + 0.1 * azar(a * 91 + b)), n: [n[0], 0.4, n[2]] })));
  const S = (s0: number, v0: number, s1: number, v1: number) => { const a = C.en(s0, 0, v0), b = C.en(s1, 0, v1); segs.push([a[0], a[2], b[0], b[2]]); };
  S(0, 0, L, 0); S(a0, V - 0.16, p1, V - 0.16); S(p1, V, p1, V - 0.7);
}

/** Cochera 2995702: portón de tres hojas de chapa ondulada con bastidor, bisagras y pasador, y dintel claro. */
export function cocheraChapa(m: Malla, d: Malla, C: Cara) {
  const a = 0.3, b = 3.1, y = C.g(1.7) + 0.05, h = 2.13, W = (b - a) / 3;
  m.con(MAT.metal, () => { for (let k = 0; k < 3; k++) { const s0 = a + W * k + 0.012, s1 = a + W * (k + 1) - 0.012, c = matiz('#8f9ba3', azar(k * 5.1), 0.06).getStyle(); C.caja(m, s0, s1, y, y + h, 0.03, 0.05, c); for (const q of [y, y + h - 0.04]) C.caja(m, s0, s1, q, q + 0.04, 0.05, 0.075, '#7d888f'); for (const q of [s0, s1 - 0.035]) C.caja(m, q, q + 0.035, y, y + h, 0.05, 0.075, '#7d888f'); }
    for (const s of [a - 0.06, b]) for (const q of [0.3, 1.75]) C.caja(m, s, s + 0.06, y + q, y + q + 0.1, 0.02, 0.1, '#4b4640'); C.caja(m, a + W - 0.08, a + W + 0.12, y + 1.02, y + 1.06, 0.075, 0.1, '#5a4035'); });
  d.con(MAT.metal, () => { const N = 42; for (let i = 0; i < N; i++) { const s = a + ((b - a) * (i + 0.5)) / N; if (Math.abs(((s - a) / W) % 1) < 0.05 || Math.abs(((s - a) / W) % 1) > 0.95) continue; C.caja(d, s - 0.014, s + 0.014, y + 0.045, y + h - 0.045, 0.05, 0.066, i % 2 ? '#a3adb3' : '#97a2a9'); } });
  m.con(MAT.hormigon, () => C.caja(m, a - 0.05, b + 0.05, y + h + 0.02, y + h + 0.2, 0, 0.03, '#cbbd9a'));
}

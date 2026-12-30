/** Calle Barrio y casas altas del sur de Palo: portadas de arco, prensa, terraza con trepadora, balcones, escalera de la casa de la ladera, parque infantil y almazara expuesta.
 *  Leído en Street View (abril de 2025) y en la foto de fachada del Catastro. */
import { maceta as macetaBarro } from '../maceteros';
import { azar } from '../../datos';
import { MAT, matiz, type Malla, type V3 } from '../malla';
import { Pared } from '../pared';
import { torno, tubo } from '../taller';
import { hojas, prisma } from '../piezas';
import type { Segmento } from '../edificios';
import { colgante } from './ramaje';
import { ciruelo, cobertizo, costado3, jardinera, parterre, podadoBarrio } from './barrioDetalle';
import { casaBalaustrada, cocheraChapa } from './casaBalaustrada';
import { maceta } from './sur';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
const ARRIBA: V3 = [0, 1, 0], HIERRO = '#2b2b2d', VERDES = ['#4c6a2c', '#5f7d34', '#3b5524'];

export const BARRIO_SUSTITUIDAS = ['3095109BG7829S_part2', '3094103BG7829S_part1', '3093303BG7829S_part3', '000800200BG78G_part1'];

export function mallaBarrio(m: Malla, d: Malla, suelo: Suelo): Segmento[] {
  const segs: Segmento[] = [];
  /** Cara de un edificio de izquierda a derecha según se mira; `S` pasa de metros desde la izquierda a los de la pared. */
  const cara = (a: P2, b: P2) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), P = new Pared(b[0], b[1], (a[0] - b[0]) / L, (a[1] - b[1]) / L, L), S = (s: number) => L - s, g = (s: number, v = 0.5) => { const [x, , z] = P.en(S(s), 0, v); return suelo(x, z); };
    const caja = (M: Malla, s0: number, s1: number, y0: number, y1: number, v0: number, v1: number, c: string) => P.caja(M, S(s1), S(s0), y0, y1, v0, v1, c);
    return { L, P, S, g, caja, en: (s: number, y: number, v: number) => P.en(S(s), y, v) }; };
  type Cara = ReturnType<typeof cara>;
  /** Barandilla de barrotes por una línea de puntos ya a su altura. */
  const baranda = (l: V3[], alto = 0.95, c = HIERRO, paso = 0.13) => { for (let i = 0; i + 1 < l.length; i++) { const [a, b] = [l[i], l[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(L / paso)), p = (t: number, h: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h, a[2] + (b[2] - a[2]) * t]; m.con(MAT.metal, () => { for (const h of [0.08, alto]) tubo(m, [p(0, h), p(1, h)], 0.02, c, 4); for (const t of i ? [1] : [0, 1]) tubo(m, [p(t, 0), p(t, alto)], 0.022, c, 4); }); d.con(MAT.metal, () => { for (let k = 1; k < n; k++) tubo(d, [p(k / n, 0.08), p(k / n, alto)], 0.007, c, 4); }); } };
  /** Portada de medio punto: dovelas y jambas de piedra con la hoja de tablas dentro. */
  const portada = (C: Cara, s: number, w: number, alto: number, piedra: string, madera: string, y = C.g(s), dov = 0.3) => {
    const r = w / 2, yr = y + alto - r, N = 9;
    m.con(MAT.piedra, () => { for (let i = 0; i < N; i++) { const a = (Math.PI * i) / N + 0.01, b = (Math.PI * (i + 1)) / N - 0.01, c = matiz(piedra, azar(i * 7 + s), 0.12).getStyle(), q = (R: number, t: number, v: number) => C.en(s + Math.cos(t) * R, yr + Math.sin(t) * R, v); for (let k = 0; k < 2; k++) { const t0 = a + ((b - a) * k) / 2, t1 = a + ((b - a) * (k + 1)) / 2; m.quad(q(r, t0, 0.06), q(r + dov, t0, 0.06), q(r + dov, t1, 0.06), q(r, t1, 0.06), c, [C.P.nx, 0, C.P.nz]); m.quad(q(r + dov, t0, 0), q(r + dov, t0, 0.06), q(r + dov, t1, 0.06), q(r + dov, t1, 0), c, ARRIBA); m.quad(q(r, t0, 0), q(r, t0, 0.06), q(r, t1, 0.06), q(r, t1, 0), c, [0, -1, 0]); } }
      const n = Math.max(2, Math.round((yr - y) / 0.42)); for (const l of [-1, 1]) for (let i = 0; i < n; i++) C.caja(m, l < 0 ? s - r - dov : s + r, l < 0 ? s - r : s + r + dov, y - (i ? 0 : 0.3) + ((yr - y) * i) / n + 0.005, y + ((yr - y) * (i + 1)) / n - 0.005, 0, 0.06, matiz(piedra, azar(i * 5 + l + s), 0.12).getStyle()); });
    m.con(MAT.madera, () => C.P.arco(m, C.S(s), w, y + 0.02, y + alto, 0.012, matiz(madera, 0.5).multiplyScalar(0.6)));
    d.con(MAT.madera, () => { const n = Math.round(w / 0.15); for (let i = 0; i < n; i++) { const a = -r + (w * i) / n + 0.006, b = -r + (w * (i + 1)) / n - 0.006, t = yr + Math.sqrt(Math.max(0, r * r - Math.max(a * a, b * b))); C.caja(d, s + a, s + b, y + 0.03, t, 0.014, 0.03, matiz(madera, azar(i * 3.3 + s), 0.12).getStyle()); } });
  };
  const trepadora = (n: number, sem: number, en: (a: number, b: number) => { p: V3; n: V3 }, tonos = VERDES, tam = 0.13) => m.con(MAT.hoja, () => hojas(m, n, sem, tam, tonos, en));

  // Calle Barrio 5: portada de arco, prensa de vino antigua con su banco y terraza con la trepadora de flor amarilla.
  {
    const C = cara([-6.4, 80.6], [-5.1, 87.9]); portada(C, 4.1, 1.1, 2.25, '#a89a84', '#7b6a55');
    const A: P2 = [-8.4, 78.85], B: P2 = [-8.3, 81.0], D: P2 = [-6.35, 80.65], E: P2 = [-6.7, 78.4], y = suelo(-8.9, 80) + 3.0, esq = [A, B, D, E], v3 = (p: P2, h: number): V3 => [p[0], h, p[1]];
    m.con(MAT.hormigon, () => { m.quad(v3(A, y), v3(B, y), v3(D, y), v3(E, y), '#a9a398', ARRIBA); m.quad(v3(A, y - 0.2), v3(B, y - 0.2), v3(D, y - 0.2), v3(E, y - 0.2), '#8f8a80', [0, -1, 0]); esq.forEach((p, i) => { const q = esq[(i + 1) % 4]; if (i < 2) m.quad(v3(p, y - 0.2), v3(q, y - 0.2), v3(q, y), v3(p, y), '#9d978b', i ? [0, 0, 1] : [-1, 0, 0]); }); });
    m.con(MAT.piedra, () => prisma(m, -8.12, 80.8, 1, 0, 0.36, 0.36, y - 3.4, y - 0.2, '#8d8371'));
    baranda([v3([-8.36, 78.9], y), v3([-8.26, 80.95], y), v3([-6.42, 80.62], y)], 0.95);
    { // Tallos arqueados que saltan la barandilla y caen casi hasta el suelo, cargados de flor amarilla (P20).
      const H = ['#5f7a35', '#6f8a3e', '#4c6a2c', '#82954a'], Fl = ['#e6c62a', '#d9b51f', '#f0d650'];
      const borde = (t: number): { p: V3; n: V3 } => (t < 1 ? { p: [-8.4 + 0.1 * t, y + 0.5, 78.9 + 2.05 * t], n: [-1, 0, 0] } : { p: [-8.28 + 1.8 * (t - 1), y + 0.5, 81.0 - 0.33 * (t - 1)], n: [0.17, 0, 0.985] });
      const pon = (M: Malla, k0: number, n: number) => M.con(MAT.hoja, () => { for (let i = 0; i < n; i++) { const k = k0 + i, { p, n: o } = borde(azar(k * 1.7) * 1.75), h = azar(k * 2.3); p[1] += h * 0.5; colgante(M, p, o, 0.12 + 0.45 * azar(k * 3.1), 0.7 + 2.3 * azar(k * 4.7), k, H, Fl); } });
      pon(m, 0, 50); pon(d, 100, 170); }
    const K = cara([-6.35, 80.15], [-5.05, 87.45]), g = K.g(7.15, 0.7), mad = '#8a8073'; // prensa
    m.con(MAT.madera, () => { for (const s of [6.55, 7.75]) K.caja(m, s - 0.12, s + 0.12, g - 0.15, g + 2.15, 0.55, 0.8, mad); K.caja(m, 6.1, 8.2, g + 2.15, g + 2.5, 0.5, 0.86, mad); K.caja(m, 6.6, 7.7, g + 1.12, g + 1.24, 0.52, 0.84, '#7a7064'); K.caja(m, 6.3, 7.9, g + 0.36, g + 0.5, 1.0, 1.35, '#93897b'); for (const s of [6.5, 7.7]) K.caja(m, s - 0.1, s + 0.1, g - 0.1, g + 0.36, 1.05, 1.3, '#857b6e'); });
    m.con(MAT.piedra, () => torno(m, K.en(7.15, g + 1.24, 0.68), [[0.24, 0], [0.24, 0.12], [0.17, 0.15], [0.2, 0.2], [0.13, 0.26], [0.17, 0.32], [0.12, 0.38], [0.16, 0.44], [0.12, 0.5], [0.15, 0.56], [0.11, 0.62], [0.11, 0.9]], 10, '#b3a892')); segs.push([...[K.en(6.4, 0, 0.7)].flatMap(([x, , z]): [number, number] => [x, z]), ...[K.en(7.9, 0, 0.7)].flatMap(([x, , z]): [number, number] => [x, z])] as unknown as Segmento);
  }
  // Calle Barrio 7: cortina ocre de la puerta, dinteles de madera vista y macetas de barro que hay en la fachada.
  { const C = cara([-5.1, 87.9], [-4, 95]), g = C.g(1.7), h = C.g(5.4), oc = '#c39a4a';
    m.con(MAT.enfoscado, () => C.caja(m, 1.29, 2.11, g + 0.03, g + 2.32, 0.02, 0.045, oc)); d.con(MAT.enfoscado, () => { for (let i = 0; i < 13; i++) C.caja(d, 1.3 + i * 0.062, 1.33 + i * 0.062, g + 0.03, g + 2.31, 0.045, 0.06, matiz(oc, azar(i * 3.1), 0.1).getStyle()); });
    m.con(MAT.madera, () => { C.caja(m, 1.05, 2.35, g + 2.35, g + 2.52, 0, 0.05, '#43352b'); C.caja(m, 4.6, 6.2, h + 3.2, h + 3.38, 0, 0.05, '#43352b'); });
    const barro = '#b0623f', tiesto = (K: Cara, s: number, v: number, R: number, flor: string[], sube = 0) => { const [x, , z] = K.en(s, 0, v), y = suelo(x, z) + sube; const seca = flor[0] === '#8d8566', oro = flor[0] === '#d6a92c'; macetaBarro(m, d, [x, y - 0.01, z], { r: R, h: R * 1.6, c: barro, mat: 'barro', plato: !sube, giro: s }, seca ? { planta: 'seca', sem: s * 7 + 1 } : oro ? { planta: 'petunia', flor: ['#d6a92c', '#c4951f'], porte: R * 1.1, sem: s * 7 + 1 } : { planta: 'geranio', flor: flor[2], porte: R * 1.3, sem: s * 7 + 1 }); if (sube) m.con(MAT.metal, () => tubo(m, [K.en(s, y + R * 0.7, 0), K.en(s, y + R * 0.7, v)], 0.012, HIERRO, 4)); };
    const V = ['#4f6b35', '#66813f'], N = cara([-6.4, 80.6], [-5.1, 87.9]);
    tiesto(N, 3.05, 0.55, 0.27, [...V, '#b23a30']); tiesto(C, 0.85, 0.2, 0.13, ['#8d8566', '#a89a78', '#6f7a4c'], 1.05); tiesto(C, 2.6, 0.2, 0.13, ['#8d8566', '#a89a78', '#6f7a4c'], 0.95); tiesto(C, 3.7, 0.2, 0.13, [...V, '#c0452f'], 0.85); tiesto(C, 4.7, 0.2, 0.12, [...V, '#c0452f'], 0.95); tiesto(C, 6.4, 0.5, 0.26, ['#d6a92c', '#c4951f', '#5f7a38']);
    const [x, , z] = N.en(5.25, 0, 0.6), y = suelo(x, z); m.con(MAT.hoja, () => { torno(m, [x, y - 0.12, z], [[0.3, 0], [0.34, 0.45], [0.22, 0.85], [0.02, 1.0]], 10, '#34461f'); hojas(m, 1700, 71, 0.05, ['#5f7a38', '#7d9440', '#b9a53a', '#4b6530'], (a, b) => { const f = a * 6.283, R = (0.36 + 0.16 * azar(a * 517 + b * 91)) * Math.sin(0.7 + b * 2.2); return { p: [x + Math.cos(f) * R, y + b * 1.2, z + Math.sin(f) * R], n: [Math.cos(f), b - 0.3, Math.sin(f)] }; }); }); }
  // Calle Barrio 9: puerta de arco del testero sur.
  portada(cara([4.8, 116.4], [12.4, 113.7]), 2.0, 1.05, 2.0, '#a3977f', '#4d3b2c');
  // Calle Barrio 3: hoja metálica oscura y escalón de la puerta.
  { const C = cara([-15.5, 55.5], [-11.5, 64.4]), g = C.g(7.6); m.con(MAT.metal, () => { C.caja(m, 7.08, 8.12, g + 0.1, g + 2.12, 0.01, 0.035, '#33363a'); C.caja(m, 7.18, 7.28, g + 1.0, g + 1.12, 0.035, 0.07, '#8f9294'); }); m.con(MAT.hormigon, () => C.caja(m, 6.95, 8.25, g - 0.3, g + 0.1, 0, 0.35, '#a19c92')); }
  // Entre el 3 y el 5: cobertizo de losa, dos árboles con su parterre y las ventanas del costado del 3.
  { cobertizo(m, d, cara([-11.5, 64.4], [-8.9, 72.1]), segs); costado3(m, cara([-11.5, 64.4], [-6.5, 63.1]), suelo(-12.4, 64.8));
    const u: P2 = [0.32, 0.947], h = 0.24; for (const [x, z, k] of [[-12.17, 65.85, 0], [-10.63, 70.4, 1]] as const) { const y = suelo(x - 1.2, z + 0.4) + h; if (k) ciruelo(m, x, y, z); else podadoBarrio(m, x, y, z); parterre(m, x, y, z, u, k ? 0.62 : 0.6, k ? 0.42 : 0.42, 7 + k * 60); segs.push([x - 0.12, z - 0.12, x + 0.12, z + 0.12]); }
    jardinera(m, -11.75, suelo(-13.2, 65) + h, 64.75, u, 0.8, 0.34); }
  casaBalaustrada(m, d, cara([-17, -8], [-11.7, -8.7]), segs); cocheraChapa(m, d, cara([-35.3, -20.1], [-32.1, -21.3]));
  // Calle Barrio 1: solana abierta sobre el tejado del número 3.
  { const C = cara([-15.5, 55.5], [-9.9, 54.4]), y = suelo(-17.9, 50.4) + 6.55; m.con(MAT.enfoscado, () => { for (const [a, b] of [[0.7, 2.8], [3.2, 5.1]]) { C.caja(m, a, b, y + 0.55, y + 1.45, 0, 0.012, '#2c2622'); C.caja(m, a - 0.05, b + 0.05, y + 0.45, y + 0.55, 0, 0.06, '#d9cba0'); } }); }

  // La Iglesia 2 (3093304): balcón corrido de losa que vuela sobre el garaje y dobla la esquina.
  { const C = cara([-21.4, 110.7], [-14.6, 108.9]), y = C.g(3.8) + 2.62, a = 2.3, b = C.L + 0.95, v = 1.25; m.con(MAT.enfoscado, () => { C.caja(m, a, b, y - 0.18, y, 0, v, '#e9e0bd'); C.caja(m, C.L, b, y - 0.18, y, -3, 0, '#e9e0bd'); }); baranda([C.en(a + 0.05, y, 0.05), C.en(a + 0.05, y, v - 0.05), C.en(b - 0.05, y, v - 0.05), C.en(b - 0.05, y, -2.95), C.en(C.L, y, -2.95)]);
    const u: P2 = [C.P.ux, C.P.uz], q = C.en(3.4, 0, v - 0.25), w = C.en(6.9, 0, v - 0.25); maceta(m, d, [q[0], q[2]], u, 0.8, suelo, 3, '#b3402f', y + 0.02); maceta(m, d, [w[0], w[2]], u, 0.5, suelo, 5, '#b3402f', y + 0.02);
    // Toldos recogidos sobre los huecos.
    m.con(MAT.plastico, () => { for (const [s0, s1] of [[0.6, 2.4], [2.9, 4.9]]) { C.caja(m, s0, s1, y + 2.12, y + 2.24, 0.02, 0.2, '#8b8d8c'); C.caja(m, s0, s1, y + 1.98, y + 2.12, 0.14, 0.18, '#a9a49a'); } });
    // Arbusto dorado recortado en bola junto al garaje.
    const c = C.en(1.55, 0, 1.15), g = suelo(c[0], c[2]); m.con(MAT.hoja, () => { torno(m, [c[0], g - 0.1, c[2]], [[0.55, 0], [0.95, 0.45], [1.0, 0.9], [0.8, 1.4], [0.4, 1.75], [0.02, 1.85]], 14, '#6d7a2c'); hojas(d, 900, 41, 0.09, ['#8f9a35', '#a3a83c', '#77852f'], (a, b) => { const f = a * 6.283, e = b * 1.5 - 0.35, R = Math.cos(e); return { p: [c[0] + Math.cos(f) * R, g + 0.88 + Math.sin(e) * 0.98, c[2] + Math.sin(f) * R], n: [Math.cos(f) * R, Math.sin(e), Math.sin(f) * R] }; }); }); }
  // Muro de bloque que sujeta el patio de la casa blanca sobre la calle La Iglesia, con murete y hiedra.
  { const l: P2[] = [[-31.6, 100], [-28.5, 106], [-25.7, 113], [-24.5, 118], [-23.15, 123.6]], al = [1.0, 1.7, 2.6, 3.0, 3.1];
    for (let i = 0; i < 4; i++) { const [a, b] = [l[i], l[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n: V3 = [(b[1] - a[1]) / L, 0, -(b[0] - a[0]) / L], q = (p: P2, k: number): P2 => [p[0] + n[0] * k, p[1] + n[2] * k], ga = suelo(...q(a, 0.7)), gb = suelo(...q(b, 0.7)), v = (p: P2, k: number, y: number): V3 => { const [x, z] = q(p, k); return [x, y, z]; };
      const lienzo = (k: number, e: number, ha: number, hb: number, tipo: number, c: string) => { m.marco = { ox: a[0], oz: a[1], ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L, tipo, L, g: Math.min(ga, gb) }; m.quad(v(a, k, ga - 0.5), v(b, k, gb - 0.5), v(b, k, gb + hb), v(a, k, ga + ha), c, n); m.marco = null; m.con(MAT.hormigon, () => m.quad(v(a, k, ga + ha), v(b, k, gb + hb), v(b, k - e, gb + hb), v(a, k - e, ga + ha), '#8b8a84', ARRIBA)); m.quad(v(a, k - e, ga - 0.5), v(b, k - e, gb - 0.5), v(b, k - e, gb + hb), v(a, k - e, ga + ha), c, [-n[0], 0, -n[2]]); };
      lienzo(0, 0.22, al[i], al[i + 1], 9, '#a7a59f'); lienzo(0.5, 0.18, 0.6, 0.6, 3, '#9d9a92'); m.con(MAT.tierra, () => m.quad(v(a, 0, ga + 0.5), v(b, 0, gb + 0.5), v(b, 0.33, gb + 0.5), v(a, 0.33, ga + 0.5), '#6c6248', ARRIBA));
      trepadora(i > 2 ? 500 : 1300, 60 + i, (r, t) => { const f = r, h = al[i] + (al[i + 1] - al[i]) * f, g = ga + (gb - ga) * f, [x, z] = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], y = h - t * t * h * (0.35 + 0.5 * azar(Math.floor(f * 6) + i * 9)); return { p: [x + n[0] * 0.05, g + y + 0.04, z + n[2] * 0.05], n: [n[0], 0.3, n[2]] }; }, VERDES, 0.062); segs.push([...q(a, 0.5), ...q(b, 0.5)]); } }
  // La Iglesia 2 (3093303): puerta de arco con dovelas y la gran cubierta que tapa el balcón alto.
  { const C = cara([-41.9, 73.5], [-31.9, 69.2]); portada(C, 3.25, 1.35, 2.35, '#a08b6c', '#4a2f22');
    const y = C.g(7) + 7.0; m.con(MAT.teja, () => m.quad(C.en(4.75, y, 1.6), C.en(10.5, y, 1.6), C.en(10.5, y + 0.55, 0), C.en(4.75, y + 0.55, 0), '#a5866a', ARRIBA)); m.con(MAT.enfoscado, () => { m.quad(C.en(4.75, y - 0.1, 1.6), C.en(10.5, y - 0.1, 1.6), C.en(10.5, y + 0.45, 0), C.en(4.75, y + 0.45, 0), '#ddd2ba', [0, -1, 0]); m.quad(C.en(4.75, y - 0.1, 1.6), C.en(10.5, y - 0.1, 1.6), C.en(10.5, y, 1.6), C.en(4.75, y, 1.6), '#cfc4ad', [C.P.nx, 0, C.P.nz]); }); }
  // La Iglesia 2 (3093303): cuerpo bajo con terraza y barandilla.
  { const r: P2[] = [[-35.7, 70.9], [-34.7, 73.8], [-29.9, 72.9], [-30.7, 68.8]], y = suelo(-36, 74) + 2.75, c = '#efeade';
    r.forEach((a, i) => { const b = r[(i + 1) % 4]; if (i === 3) return; const C = cara(a, b), g = Math.min(suelo(...a), suelo(...b)); m.marco = { ox: a[0], oz: a[1], ux: -C.P.ux, uz: -C.P.uz, tipo: 2, L: C.L, g }; C.P.plano(m, 0, C.L, g - 0.8, g + 0.75, 0.02, '#a2947b'); m.marco = { ...m.marco, tipo: 3 }; C.P.plano(m, 0, C.L, g + 0.75, y, 0, c); m.marco = null; segs.push([...a, ...b]); });
    m.con(MAT.baldosa, () => m.quad(...(r.map(([x, z]): V3 => [x, y, z]) as [V3, V3, V3, V3]), '#b8aa95', ARRIBA)); baranda([r[0], r[1], r[2], r[3]].map(([x, z]): V3 => [x + (x < -33 ? 0.05 : -0.05), y, z - 0.05])); }

  // Casa de la ladera (0008002): escalera a la planta principal, rellano con barandilla y terraza cubierta al este.
  {
    const C = cara([-24.6, 124.9], [-34.8, 127.1]), Y = C.g(3), H = 3.55, N = 19, a0 = 7.4, a1 = 9.0, bl = 1.35, hu = 0.27, blanco = '#dedbd2';
    m.con(MAT.enfoscado, () => { C.caja(m, 5.2, a1, Y - 0.6, Y + H, 0, bl, blanco); for (let i = 0; i < N; i++) C.caja(m, a0, a1, Y - 0.6, Y + H - (H * (i + 1)) / (N + 1), bl + hu * i, bl + hu * (i + 1), i % 2 ? '#9b958a' : '#938d82'); });
    m.con(MAT.enfoscado, () => { const p = (b: number, y: number) => C.en(a0 - 0.12, y, b); m.quad(p(bl, Y - 0.6), p(bl + hu * N, Y - 0.6), p(bl + hu * N, Y + 0.2), p(bl, Y + H), blanco, [-C.P.ux * -1, 0, C.P.uz]); m.quad(C.en(a0, Y - 0.6, bl), C.en(a0, Y - 0.6, bl + hu * N), C.en(a0, Y + 0.2, bl + hu * N), C.en(a0, Y + H, bl), blanco, [C.P.ux, 0, C.P.uz]); });
    baranda([C.en(5.25, Y + H, 0.05), C.en(5.25, Y + H, bl - 0.05), C.en(a0 - 0.06, Y + H, bl - 0.05), C.en(a0 - 0.06, Y + 0.25, bl + hu * N)]);
    portada(C, 6.15, 0.9, 1.95, '#e6e2d8', '#2f5a44', Y + H, 0.09);
    // Muro de piedra que sujeta el talud a la derecha de la escalera.
    const A = C.en(a1 + 0.05, 0, 0), B = C.en(a1 + 0.05, 0, 9.5); m.marco = { ox: A[0], oz: A[2], ux: (B[0] - A[0]) / 9.5, uz: (B[2] - A[2]) / 9.5, tipo: 2, L: 9.5, g: Y }; const n: V3 = [C.P.ux, 0, C.P.uz]; m.quad([A[0], Y - 0.7, A[2]], [B[0], Y - 0.7, B[2]], [B[0], Y + 2.1, B[2]], [A[0], Y + 4.1, A[2]], '#a29474', n); m.marco = null;
    const e = C.P.ux * 0.4, f = C.P.uz * 0.4; m.con(MAT.piedra, () => m.quad([A[0], Y + 4.1, A[2]], [B[0], Y + 2.1, B[2]], [B[0] - e, Y + 2.1, B[2] - f], [A[0] - e, Y + 4.1, A[2] - f], '#8f836a', ARRIBA)); segs.push([A[0], A[2], B[0], B[2]]);
    // Terraza del este: cuerpo macizo, barandilla y cubierta plana sobre dos tubos.
    const T: P2[] = [[-24.6, 124.9], [-22.5, 124.4], [-20.4, 132.4], [-22.8, 133]], t = Y + 3.5, v3 = ([x, z]: P2, y: number): V3 => [x, y, z];
    m.con(MAT.enfoscado, () => { [2, 1, 0].forEach((i) => { const a = T[i], b = T[i + 1], k = b[1] - a[1], h = -(b[0] - a[0]); m.quad(v3(a, Math.min(suelo(...a), suelo(...b)) - 0.6), v3(b, Math.min(suelo(...a), suelo(...b)) - 0.6), v3(b, t), v3(a, t), '#e9e6de', [k, 0, h]); segs.push([...a, ...b]); }); { const a = T[2], b = T[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = Math.min(suelo(...a), suelo(...b)), n: V3 = [0.967, 0, -0.254], o = 0.03; m.marco = { ox: a[0], oz: a[1], ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L, tipo: 2, L, g }; m.quad([a[0] + o, g - 0.6, a[1]], [b[0] + o, g - 0.6, b[1]], [b[0] + o, t - 1.6, b[1]], [a[0] + o, t - 1.6, a[1]], '#a59c8a', n); m.marco = null; }
      m.quad(v3(T[0], t), v3(T[1], t), v3(T[2], t), v3(T[3], t), '#b3ab9c', ARRIBA);
      const q = [[-24.6, 124.7], [-22.1, 124.1], [-19.9, 132.7], [-22.8, 133.3]] as P2[]; m.quad(v3(q[0], t + 2.45), v3(q[1], t + 2.35), v3(q[2], t + 2.35), v3(q[3], t + 2.45), '#dcd9d0', ARRIBA); m.quad(v3(q[0], t + 2.33), v3(q[1], t + 2.23), v3(q[2], t + 2.23), v3(q[3], t + 2.33), '#e6e0cc', [0, -1, 0]); q.forEach((a, i) => { const b = q[(i + 1) % 4]; m.quad(v3(a, t + 2.23), v3(b, t + 2.23), v3(b, t + 2.42), v3(a, t + 2.42), '#8d8f90', [b[1] - a[1], 0, a[0] - b[0]]); }); });
    m.con(MAT.metal, () => { for (const p of [[-22.6, 124.55], [-20.6, 132.3]] as P2[]) tubo(m, [v3(p, t), v3(p, t + 2.3)], 0.045, '#8d8f90', 6); }); baranda([v3([-24.5, 124.95], t), v3([-22.55, 124.5], t), v3([-20.5, 132.3], t), v3([-22.7, 132.9], t)]);
  }
  // Calle Barrio 11: mirador de madera sobre la puerta, con tejadillo.
  { const C = cara([19.1, 147], [9.7, 150.8]), g = C.g(5.9), y0 = g + 2.35, y1 = g + 4.55, a = 4.75, b = 6.95, v = 1.05, k = '#8a4f2c';
    m.con(MAT.madera, () => { C.caja(m, a, b, y0, y0 + 0.12, 0, v, '#6b3c22'); C.caja(m, a, b, y0 + 0.12, y0 + 1.0, 0, v, k); C.caja(m, a, b, y1 - 0.12, y1, 0, v, '#6b3c22'); for (const s of [a, a + 0.73, a + 1.47, b - 0.1]) C.caja(m, s, s + 0.1, y0 + 1.0, y1 - 0.12, v - 0.1, v, '#6b3c22'); });
    m.con(MAT.vidrio, () => { C.caja(m, a + 0.03, b - 0.03, y0 + 1.0, y1 - 0.12, 0, v - 0.05, '#2b3238'); });
    d.con(MAT.madera, () => { for (let i = 1; i < 14; i++) C.caja(d, a + (i * (b - a)) / 14 - 0.006, a + (i * (b - a)) / 14 + 0.006, y0 + 0.14, y0 + 0.98, v, v + 0.006, '#54301c'); });
    const p = [C.en(a - 0.2, y1, v + 0.3), C.en(b + 0.2, y1, v + 0.3), C.en(b + 0.2, y1 + 0.5, 0), C.en(a - 0.2, y1 + 0.5, 0)] as [V3, V3, V3, V3]; m.con(MAT.teja, () => m.quad(...p, '#a5745a', ARRIBA)); m.con(MAT.madera, () => { m.quad(...(p.map(([x, y, z]) => [x, y - 0.08, z]) as [V3, V3, V3, V3]), '#6b3c22', [0, -1, 0]); m.quad([p[0][0], p[0][1] - 0.08, p[0][2]], [p[1][0], p[1][1] - 0.08, p[1][2]], p[1], p[0], '#6b3c22', [C.P.nx, 0, C.P.nz]); }); }
  // Vestuario de la piscina: hiedra sobre la esquina y la cumbre.
  { const C = cara([-7.3, 164.6], [-13.1, 166.4]), g = C.g(1.5); trepadora(2300, 31, (a, b) => { const alta = a > 0.62, s = alta ? 0.1 + (a - 0.62) * 8.4 : (a / 0.62) ** 1.5 * 1.25, techo = Math.min(3.4, 2.6 + s * 0.35), y = alta ? g + techo - b * 0.65 : g + b * techo; return { p: C.en(s, y + 0.1, 0.06 + 0.1 * azar(a * 77 + b)), n: [C.P.nx, 0.2, C.P.nz] }; }, VERDES, 0.11); }

  parque(m, d, suelo, segs, baranda);
  return segs;
}

/** Parque infantil sobre su plataforma y, al lado, la maquinaria de la almazara. */
function parque(m: Malla, d: Malla, suelo: Suelo, segs: Segmento[], baranda: (l: V3[], alto?: number, c?: string, paso?: number) => void) {
  const Y = -1.28, R: P2[] = [[12.0, 115.4], [21.9, 115.9], [21.3, 133.2], [11.6, 132.4]], v = ([x, z]: P2, y = Y): V3 => [x, y, z];
  const pz = (x: number, z: number, l: number, a: number, y0: number, y1: number, c: string, g = 0, M = m) => prisma(M, x, z, Math.cos(g), Math.sin(g), l, a, Y + y0, Y + y1, c);
  m.con(MAT.hormigon, () => m.quad(v(R[0]), v(R[1]), v(R[2]), v(R[3]), '#b7b1a5', ARRIBA));
  R.forEach((a, i) => { const b = R[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]); m.marco = { ox: a[0], oz: a[1], ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L, tipo: 2, L }; m.quad(v(a, Math.min(suelo(...a), suelo(...b), Y) - 1), v(b, Math.min(suelo(...a), suelo(...b), Y) - 1), v(b), v(a), '#a3967e', [b[1] - a[1], 0, a[0] - b[0]]); m.marco = null; });
  m.con(MAT.tierra, () => m.quad(v([12.7, 118.3], Y + 0.03), v([20.2, 118.7], Y + 0.03), v([19.8, 129], Y + 0.03), v([12.3, 128.6], Y + 0.03), '#a4483b', ARRIBA));
  // Valla de tablas hacia la calle.
  m.con(MAT.madera, () => { const a: P2 = [12.1, 115.6], b: P2 = [11.75, 127.6], n = 80, L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let k = 0; k <= n; k++) { const t = k / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, c = matiz('#8d6238', azar(k * 3.7), 0.14); prisma(k % 10 ? d : m, x, z, 0, 1, k % 10 ? 0.075 : 0.1, k % 10 ? 0.022 : 0.1, Y + (k % 10 ? 0.1 : -0.1), Y + (k % 10 ? 0.86 : 0.95), c); } for (const h of [0.25, 0.68]) prisma(m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / L, (b[1] - a[1]) / L, L, 0.045, Y + h, Y + h + 0.08, '#855b33'); segs.push([...a, ...b]); });
  // Torre con tejadillo rojo y tobogán.
  { const x = 14.5, z = 119.6; m.con(MAT.madera, () => { for (const [i, j] of [[-0.55, -0.55], [0.55, -0.55], [0.55, 0.55], [-0.55, 0.55]]) pz(x + i, z + j, 0.1, 0.1, 0, 2.55, '#7d3a2c'); pz(x, z, 1.2, 1.2, 1.1, 1.18, '#8d6238'); pz(x - 0.55, z, 0.05, 1.05, 1.25, 1.85, '#9b3a2e'); pz(x, z - 0.55, 1.05, 0.05, 1.25, 1.85, '#9b3a2e'); });
    m.con(MAT.plastico, () => { const c: V3 = [x, Y + 3.2, z], q = [[-0.75, -0.75], [0.75, -0.75], [0.75, 0.75], [-0.75, 0.75]].map(([i, j]): V3 => [x + i, Y + 2.5, z + j]); q.forEach((p, i) => { m.tri(p, q[(i + 1) % 4], c, '#8f2f2a', ARRIBA); m.tri(p, q[(i + 1) % 4], c, '#6d2420', [0, -1, 0]); }); });
    m.con(MAT.metal, () => { const p = (t: number, w: number, h = 0): V3 => [x + 0.6 + t * 2.3, Y + 1.15 - t * 0.95 + h, z + w]; m.quad(p(0, -0.25), p(1, -0.25), p(1, 0.25), p(0, 0.25), '#c9b07c', ARRIBA); m.quad(p(0, -0.25), p(1, -0.25), p(1, 0.25), p(0, 0.25), '#9d8a60', [0, -1, 0]); for (const w of [-0.27, 0.27]) tubo(m, [p(0, w, 0.12), p(1, w, 0.12)], 0.05, '#c69a4c', 5); }); segs.push([x - 0.6, z - 0.6, x + 0.6, z + 0.6]); }
  // Columpio de dos asientos, rojo y azul.
  { const x = 17.9, z = 121; m.con(MAT.madera, () => { for (const s of [-1.5, 1.5]) for (const j of [-0.75, 0.75]) tubo(m, [[x + s, Y, z + j], [x + s, Y + 2.2, z]], 0.055, '#9b5a30', 6); tubo(m, [[x - 1.65, Y + 2.2, z], [x + 1.65, Y + 2.2, z]], 0.055, '#9b5a30', 6); });
    for (const [s, c] of [[-0.7, '#b8322c'], [0.7, '#2f63b5']] as [number, string][]) { m.con(MAT.plastico, () => { pz(x + s, z, 0.42, 0.3, 0.45, 0.52, c); pz(x + s, z - 0.15, 0.42, 0.04, 0.52, 0.78, c); }); m.con(MAT.metal, () => { for (const j of [-0.2, 0.2]) tubo(m, [[x + s + j, Y + 0.52, z], [x + s + j, Y + 2.2, z]], 0.008, '#a7aaac', 4); }); } }
  // Casita de paneles de colores.
  { const x = 17.3, z = 126.8; m.con(MAT.plastico, () => { pz(x - 0.75, z, 0.05, 1.3, 0, 1.05, '#2e58a8'); pz(x + 0.75, z, 0.05, 1.3, 0, 1.05, '#3f8f4a'); pz(x, z - 0.65, 1.5, 0.05, 0, 1.05, '#c4382f'); for (const s of [-0.5, 0.5]) pz(x + s, z + 0.65, 0.5, 0.05, 0, 1.05, '#3f8f4a'); for (const s of [-1, 1]) { const q: [V3, V3, V3, V3] = [[x - 0.9, Y + 1.0, z + s * 0.8], [x + 0.9, Y + 1.0, z + s * 0.8], [x + 0.9, Y + 1.55, z], [x - 0.9, Y + 1.55, z]]; m.quad(...q, s < 0 ? '#c4382f' : '#d9b23a', ARRIBA); m.quad(...q, '#8f2f2a', [0, -1, 0]); } }); segs.push([x - 0.75, z - 0.65, x + 0.75, z + 0.65]); }
  // Almazara: dos prensas de columnas, piedras de moler y fuente de piedra.
  const prensa = (x: number, z: number, k: number) => { m.con(MAT.metal, () => { pz(x, z, 0.95 * k, 0.8 * k, 0, 0.35 * k, '#7f8789'); for (const [i, j] of [[-0.35, -0.28], [0.35, -0.28], [0.35, 0.28], [-0.35, 0.28]]) tubo(m, [[x + i * k, Y + 0.35 * k, z + j * k], [x + i * k, Y + 2.45 * k, z + j * k]], 0.05 * k, '#8d9496', 7); pz(x, z, 1.0 * k, 0.85 * k, 2.35 * k, 2.62 * k, '#858d8f'); torno(m, [x, Y + 0.35 * k, z], [[0.26 * k, 0], [0.26 * k, 0.12 * k], [0.12 * k, 0.16 * k], [0.12 * k, 0.75 * k], [0.32 * k, 0.8 * k], [0.32 * k, 0.9 * k], [0.02, 0.92 * k]], 12, '#767e80'); }); segs.push([x - 0.45, z, x + 0.45, z]); };
  prensa(16.6, 130.6, 1); prensa(18.9, 131.2, 0.72);
  m.con(MAT.piedra, () => { for (const [x, z, r, h] of [[13.4, 130.2, 0.78, 0.3], [14.9, 131.4, 0.72, 0.28], [13.0, 131.5, 0.55, 0.26]]) torno(m, [x, Y, z], [[r * 0.98, 0], [r, 0.04], [r, h - 0.04], [r * 0.96, h], [0.13, h], [0.12, h - 0.12], [0.01, h - 0.12]], 20, '#a39a8b'); });
  { const x = 10.9, z = 128.2, g = suelo(x, z); m.con(MAT.piedra, () => { prisma(m, x, z, 0.8, -0.6, 0.62, 0.55, g - 0.3, g + 1.35, '#8f836c'); prisma(m, x, z, 0.8, -0.6, 0.78, 0.7, g + 1.35, g + 1.45, '#7d725e'); prisma(m, x - 0.35, z + 0.45, 0.8, -0.6, 0.6, 0.45, g - 0.2, g + 0.35, '#938873'); }); m.con(MAT.metal, () => tubo(m, [[x - 0.17, g + 0.85, z + 0.22], [x - 0.27, g + 0.84, z + 0.35], [x - 0.28, g + 0.76, z + 0.37]], 0.016, '#a58a4c', 5)); segs.push([x - 0.3, z, x + 0.3, z]); }
  // Malla galvanizada del recinto de la almazara y del borde del talud.
  baranda([v([11.75, 128.6]), v([11.6, 132.35]), v([16.4, 132.75]), v([21.25, 133.1]), v([21.55, 124.5]), v([21.85, 116])], 1.2, '#9aa0a3', 0.11); segs.push([11.75, 128.6, 11.6, 132.35], [11.6, 132.35, 21.25, 133.1], [21.25, 133.1, 21.85, 116]);
}

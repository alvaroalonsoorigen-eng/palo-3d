/** Explanada, camino alto y cementerio de San Martín (parcela 22236A00100004).
 *  Referencias: foto del Catastro del cementerio, foto libre de Commons de 2010 tomada desde el camino y vuelos PNOA de 2018, 2021, 2023 y 2024.
 *  SIN FOTO de calle: el nicho largo del sur, la caseta y la parte de atrás. Se dejan como volúmenes ciegos, con la planta y la cubierta de la foto aérea.
 *  Sepulturas y lápidas, sin nombres. */
import { alturaSuelo, registrarSuelo, dentro, type Datos } from '../../datos';
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { hojas, prisma } from '../piezas';
import { al, ARRIBA, cuadro, obra, type P2, Plano, tono, tubo } from '../obra';
import { ShapeUtils, Vector2 } from 'three';
import { faldon, lima, tapia, Y0 } from './iglesia';

export const LOSA = '#b3a99a', HORMIGON = '#b5b0a6', BLOQUE = '#a89d8f', PIEDRA = '#b3a183', NEGRO = '#23252a', NICHO = '#a9adbf', MARMOL = '#c9c4b8', GRANITO = '#1f2023';
/** Contorno pavimentado de la explanada. */
export const EXPLANADA: P2[] = [[-107.3, 13.4], [-101.5, 13.6], [-97, 16], [-94.2, 20], [-93, 27], [-92, 33], [-90.6, 37], [-94.6, 37.4], [-96.6, 34.8], [-98.6, 30.4], [-103.7, 30.6], [-107.3, 29.6]];
/** Patio de hormigón de los nichos y su cota. */
const YP = 30.5, PATIO: P2[] = [[-151.3, 27.6], [-145.2, 23.3], [-140.3, 26.2], [-139.55, 28.05], [-137.7, 27.0], [-137.2, 27.4], [-134.7, 29.5], [-135.9, 34.2], [-147, 38]];
/** Escalera: pie, sentido de subida, ancho y fondo. */
const ESC = { pie: [-139.52, 25.97] as P2, u: [0.49, 0.872] as P2, w: 2, l: 1.8 };
const plano = (p: P2[]) => p.flat();
let hecho = false;
export function sueloIglesia(d: Datos) {
  for (const [p, y] of [[EXPLANADA, Y0], [PATIO, YP]] as [P2[], number][]) { const q = plano(p), X = p.map((v) => v[0]), Z = p.map((v) => v[1]); registrarSuelo(d, { x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z), dentro: (x, z) => dentro(x, z, q), y: () => y }, true); }
  { const { pie: [x, z], u, w, l } = ESC, y0 = alturaSuelo(d, x, z) + 0.05, s = (a: number, b: number) => (a - x) * u[0] + (b - z) * u[1], v = (a: number, b: number) => (a - x) * u[1] - (b - z) * u[0]; registrarSuelo(d, { x0: x - 2, x1: x + 3, z0: z - 2, z1: z + 3, dentro: (a, b) => s(a, b) >= 0 && s(a, b) <= l && Math.abs(v(a, b)) <= w / 2, y: (a, b) => y0 + ((YP - y0) * s(a, b)) / l }); }
  hecho = true;
}

/** Losas y caminos de la iglesia y del cementerio. */
export function suelos(m: Malla, suelo: (x: number, z: number) => number) {
  /** Losa plana con su canto. */
  const losa = (p: P2[], y: number, c: string, mat: number, canto = 1.2, grano = 2) => {
    // En trozos pequeños, para que el tono cambie y las luces repartan.
    m.con(mat, () => { for (const [i, j, k] of ShapeUtils.triangulateShape(p.map(([a, b]) => new Vector2(a, b)), [])) { const parte = (a: P2, b: P2, e: P2, n: number) => { if (!n) { m.tri([a[0], y, a[1]], [b[0], y, b[1]], [e[0], y, e[1]], tono(c, al(a[0] * 3.1 + b[1] * 1.7), 0.05), ARRIBA); return; } const q = (u: P2, v: P2): P2 => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], ab = q(a, b), be = q(b, e), ea = q(e, a); parte(a, ab, ea, n - 1); parte(ab, b, be, n - 1); parte(ea, be, e, n - 1); parte(ab, be, ea, n - 1); }; parte(p[i], p[j], p[k], grano); } });
    const s = p.reduce((t, a, k) => { const b = p[(k + 1) % p.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1;
    m.con(MAT.piedra, () => p.forEach((a, k) => { const b = p[(k + 1) % p.length]; m.quad([a[0], y - canto, a[1]], [b[0], y - canto, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], c, [(b[1] - a[1]) * s, 0, -(b[0] - a[0]) * s]); }));
  };
  /** Camino que sigue el terreno a peldaños largos. */
  const camino = (p: P2[], w: number, paso: number, c: string, mat: number, alza = 0.07) => {
    const q: { p: P2; n: P2 }[] = []; let resto = 0;
    for (let k = 0; k + 1 < p.length; k++) { const [a, b] = [p[k], p[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = resto; s < L; s += paso) q.push({ p: [a[0] + ((b[0] - a[0]) * s) / L, a[1] + ((b[1] - a[1]) * s) / L], n: [0, 0] }); resto = (Math.ceil((L - resto) / paso) * paso + resto) - L; }
    q.forEach((v, k) => { const a = q[Math.max(0, k - 1)].p, b = q[Math.min(q.length - 1, k + 1)].p, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; v.n = [(-(b[1] - a[1]) / L) * w / 2, ((b[0] - a[0]) / L) * w / 2]; });
    // Cada orilla lleva su propia cota: el camino se ladea con la cuesta y no deja cantos al aire.
    const cota = (v: { p: P2; n: P2 }, s: number) => Math.max(suelo(v.p[0] + v.n[0] * s, v.p[1] + v.n[1] * s), suelo(...v.p) - 0.04) + alza;
    m.con(mat, () => { let ya: [number, number] | null = null; for (let k = 0; k + 1 < q.length; k++) {
      const A = q[k], B = q[k + 1], y = [1, -1].map((s) => (cota(A, s) + cota(B, s)) / 2) as [number, number], e = (v: typeof A, i: number, h: number): V3 => [v.p[0] + v.n[0] * (i ? -1 : 1), h, v.p[1] + v.n[1] * (i ? -1 : 1)], col = tono(c, al(k * 3.3 + p[0][0]), 0.08), u: V3 = [B.p[0] - A.p[0], 0, B.p[1] - A.p[1]];
      m.quad(e(A, 0, y[0]), e(B, 0, y[0]), e(B, 1, y[1]), e(A, 1, y[1]), col, ARRIBA); for (const i of [0, 1]) m.quad(e(A, i, y[i] - 0.4), e(B, i, y[i] - 0.4), e(B, i, y[i]), e(A, i, y[i]), col, [A.n[0] * (i ? -1 : 1), 0, A.n[1] * (i ? -1 : 1)]);
      if (ya) m.quad(e(A, 0, ya[0]), e(A, 1, ya[1]), e(A, 1, y[1]), e(A, 0, y[0]), tono(c, 0.2, 0.2), y[0] + y[1] > ya[0] + ya[1] ? [-u[0], 0, -u[2]] : u); ya = y;
    } });
  };
  return { losa, camino };
}

export function mallaEntornoIglesia(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  if (!hecho) console.log('iglesia: falta registrar el suelo');
  const seg: Segmento[] = [], O = obra(m, d), pl = (a: P2, b: P2, y = 0) => new Plano(a, b, 0, y);
  const { losa } = suelos(m, suelo);

  // ==================== cementerio ====================
  // Tapia de bloque con coronación redonda, escalonada con la cuesta, verja negra y puerta con tejadillo.
  {
    const A: P2 = [-151.5, 27.7], B: P2 = [-130.9, 13.2], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u: P2 = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n: P2 = [u[1], -u[0]], en = (s: number, v = 0): P2 => [A[0] + u[0] * s + n[0] * v, A[1] + u[1] * s + n[1] * v];
    const P0 = 8.75, P1 = 11.35, tr = [...Array.from({ length: 4 }, (_, k) => [(k * P0) / 4, ((k + 1) * P0) / 4]), ...Array.from({ length: 5 }, (_, k) => [P1 + ((L - P1) * k) / 5, P1 + ((L - P1) * (k + 1)) / 5])];
    for (const [a, b] of tr) {
      const p = en(a), q = en(b), g0 = suelo(...en(a, 0.4)), g1 = suelo(...en(b, 0.4)), h0 = g0 + 1.75, h1 = g1 + 1.95;
      tapia(m, seg, p, q, [g0 - 0.8, g1 - 0.8], [h0, h1], 0.2, 50, BLOQUE);
      m.con(MAT.hormigon, () => { const N = 5; for (let k = 0; k < N; k++) { const t0 = (Math.PI * k) / N, t1 = (Math.PI * (k + 1)) / N, e = (w: P2, h: number, t: number): V3 => [w[0] + n[0] * Math.cos(t) * 0.14, h + Math.sin(t) * 0.09, w[1] + n[1] * Math.cos(t) * 0.14]; m.quad(e(p, h0, t0), e(q, h1, t0), e(q, h1, t1), e(p, h0, t1), '#bdb3a6', [n[0] * Math.cos((t0 + t1) / 2), Math.sin((t0 + t1) / 2), n[1] * Math.cos((t0 + t1) / 2)]); } });
      const y = (t: number) => h0 + (h1 - h0) * t + 0.08, R = (t: number, h: number): V3 => { const w = en(a + (b - a) * t); return [w[0], y(t) + h, w[1]]; };
      m.con(MAT.metal, () => { for (const t of [0.03, 0.97]) { const w = R(t, 0); prisma(m, w[0], w[2], u[0], u[1], 0.07, 0.07, w[1] - 0.05, w[1] + 0.8, NEGRO); } for (const h of [0.07, 0.68]) tubo(m, [R(0.03, h), R(0.97, h)], 0.018, NEGRO, 4); });
      d.con(MAT.metal, () => { const N = Math.round((b - a) / 0.13); for (let k = 1; k < N; k++) { const t = 0.03 + (0.94 * k) / N; tubo(d, [R(t, 0.07), R(t, 0.68)], 0.008, NEGRO, 4); } });
    }
    // Quiebro hasta la esquina de la iglesia.
    { const p = B, q: P2 = [-127.9, 13.2], g0 = suelo(p[0], p[1] - 0.4), g1 = suelo(q[0], q[1] - 0.4); tapia(m, seg, p, q, [g0 - 0.8, g1 - 0.8], [g0 + 1.75, g1 + 1.75], 0.2, 50, BLOQUE); }
    // Puerta: dos pilares de piedra oscura, dintel de madera, tejadillo a dos aguas y dos hojas de forja.
    const g = Math.min(suelo(...en(P0, 0.3)), suelo(...en(P1, 0.3))), top = Math.max(suelo(...en(P0)), suelo(...en(P1))) + 2.6;
    for (const s of [P0 + 0.22, P1 - 0.22]) tapia(m, seg, en(s, -0.24), en(s, 0.24), [g - 0.5, g - 0.5], [top, top], 0.44, 49, '#77726a');
    m.con(MAT.madera, () => { const c = en((P0 + P1) / 2); prisma(m, c[0], c[1], u[0], u[1], P1 - P0 + 0.3, 0.3, top, top + 0.14, '#a2673f'); });
    { const y = top + 0.12, e = (s: number, v: number, h: number): V3 => { const w = en(s, v); return [w[0], h, w[1]]; }, s0 = P0 - 0.25, s1 = P1 + 0.25, cs = ['#c98d63', '#d7a77c', '#c47f58', '#d9b58d']; for (const v of [1, -1]) { const a = e(v > 0 ? s0 : s1, 0.55 * v, y), b = e(v > 0 ? s1 : s0, 0.55 * v, y); faldon(m, d, a, b, e(v > 0 ? s1 : s0, 0, y + 0.32), e(v > 0 ? s0 : s1, 0, y + 0.32), cs, '#b9805c', 3); m.con(MAT.barro, () => m.quad(a, b, e(v > 0 ? s1 : s0, 0, y), e(v > 0 ? s0 : s1, 0, y), '#8a5a3c', [0, -1, 0])); } for (const s of [s0, s1]) m.con(MAT.barro, () => m.tri(e(s, 0.55, y), e(s, -0.55, y), e(s, 0, y + 0.32), '#c08a66', [u[0] * (s > P1 ? 1 : -1), 0, u[1] * (s > P1 ? 1 : -1)])); lima(m, e(s0, 0, y + 0.32), e(s1, 0, y + 0.32), 0.12); }
    m.con(MAT.metal, () => { const a = P0 + 0.46, b = P1 - 0.46, c = (a + b) / 2, e = (s: number, h: number): V3 => { const w = en(s); return [w[0], g + h, w[1]]; }, H = top - g - 0.35;
      for (const [s0, s1] of [[a, c - 0.02], [c + 0.02, b]]) { for (const s of [s0, s1]) tubo(m, [e(s, 0.06), e(s, H)], 0.024, NEGRO, 4); for (const h of [0.1, 0.95, H - 0.4, H]) tubo(m, [e(s0, h), e(s1, h)], 0.018, NEGRO, 4); const N = 6; for (let k = 1; k < N; k++) tubo(m, [e(s0 + ((s1 - s0) * k) / N, 0.1), e(s0 + ((s1 - s0) * k) / N, H)], 0.009, NEGRO, 4); for (const y of [0.35, 0.7]) tubo(d, Array.from({ length: 13 }, (_, k) => { const t = (k / 12) * 6.283; return e((s0 + s1) / 2 + Math.cos(t) * 0.16, y + Math.sin(t) * 0.15); }), 0.008, NEGRO, 4); } });
    const c0 = en(P0 + 0.46), c1 = en(P1 - 0.46); seg.push([...c0, ...c1] as unknown as Segmento);
  }
  // La rampa mide el terreno natural: el suelo pisable de la escalera la levantaba.
  const pie = suelo(ESC.pie[0] - ESC.u[0] * 0.3, ESC.pie[1] - ESC.u[1] * 0.3), { camino: rampa } = suelos(m, (x, z) => { const a = x - ESC.pie[0], b = z - ESC.pie[1], s = a * ESC.u[0] + b * ESC.u[1]; return s > -0.05 && s < ESC.l + 0.05 && Math.abs(a * ESC.u[1] - b * ESC.u[0]) < ESC.w / 2 + 0.05 ? pie : suelo(x, z); });
  // Rampa de entrada y patio de los nichos, con muro de bloque rugoso, escalones y barandilla.
  rampa([[-143.1, 22.2], [-137.6, 25.4], [-131.8, 29.2]], 2.3, 0.7, HORMIGON, MAT.hormigon, 0.1);
  losa(PATIO, YP, HORMIGON, MAT.hormigon, 0.1, 3);
  {
    const a: P2 = [-145.2, 23.3], b: P2 = [-140.3, 26.2], e: P2 = [-134.7, 29.5], f: P2 = [-135.9, 34.2], g = (p: P2) => suelo(p[0] + 0.7, p[1] - 0.7) - 0.8;
    const E0: P2 = [-139.55, 28.05], E1: P2 = [-137.7, 27.0], bl = (p: P2, q: P2, ba = true) => {
      tapia(m, seg, p, q, [g(p), g(q)], [YP + 0.1, YP + 0.1], 0.3, 50, BLOQUE);
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]), P = pl(p, q); m.con(MAT.hormigon, () => { const N = Math.round(L / 0.42); for (let k = 0; k < N; k++) P.caja(m, (L * k) / N + 0.006, (L * (k + 1)) / N - 0.006, YP + 0.08, YP + 0.18, -0.2, 0.2, tono('#96897a', al(k * 3.1 + p[0]), 0.12), 0.03); });
      if (!ba) return; m.con(MAT.metal, () => { const N = Math.max(1, Math.round(L / 1.9)); for (let k = 0; k <= N; k++) { const s = 0.08 + ((L - 0.16) * k) / N; tubo(m, [P.en(s, YP + 0.1, 0), P.en(s, YP + 1.1, 0)], 0.02, NEGRO, 5); } for (const h of [0.62, 1.1]) tubo(m, [P.en(0.08, YP + h, 0), P.en(L - 0.08, YP + h, 0)], 0.02, NEGRO, 5); });
    };
    bl(a, b); bl(b, E0); bl(E1, [-137.2, 27.4], false); bl([-137.2, 27.4], e); bl(e, f);
    // Seis escalones entre los dos muros.
    const u = ESC.u, n: P2 = [u[1], -u[0]], ba = ESC.pie, y0 = suelo(...ba) + 0.05, N = 6, dy = (YP - y0) / N;
    m.con(MAT.hormigon, () => { for (let k = 0; k < N; k++) prisma(m, ba[0] + u[0] * (k * 0.3 + 0.9), ba[1] + u[1] * (k * 0.3 + 0.9), n[0], n[1], 2, 1.8, y0 - 0.6, y0 + dy * (k + 1) - 0.005 * k, tono('#a29a8d', al(k), 0.06)); });
  }
  // Nichos: dos alas en ele, pared azul grisácea, cuatro filas y tejado a un agua hacia fuera.
  {
    const ALTO = 3.55, FON = 2.6, x = YP;
    const ala = (a: P2, b: P2, cols: number, m0: number, lapidas: Record<string, 'oro' | 'negra' | 'blanca' | 'alta' | 'no'>, flores: string[], fin: [boolean, boolean]) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), P = pl(a, b, x), pw = (L - m0 * 2) / cols, ph = 0.8, hu: P2[][] = [], cu = (c: number, r: number): [number, number, number, number] => [m0 + c * pw + 0.07, m0 + (c + 1) * pw - 0.07, x + 0.12 + (3 - r) * ph, x + 0.12 + (4 - r) * ph - 0.12];
      for (let c = 0; c < cols; c++) for (let r = 0; r < 4; r++) if (lapidas[`${c},${r}`] !== 'no') hu.push(cuadro(...cu(c, r)));
      O.comun(P, 3, cuadro(0, L, x - 0.3, x + ALTO), hu, NICHO, 0.07);
      for (let c = 0; c < cols; c++) for (let r = 0; r < 4; r++) {
        const k = lapidas[`${c},${r}`]; if (k === 'no') continue; const [s0, s1, h0, h1] = cu(c, r), neg = k === 'oro' || k === 'negra' || k === 'alta';
        m.con(neg ? MAT.liso : MAT.piedra, () => P.rect(m, s0, s1, h0, h1, -0.065, neg ? GRANITO : k === 'blanca' ? '#ddd8cc' : tono(MARMOL, al(c * 3.7 + r * 1.9 + L), 0.1)));
        // Cerco del nicho, cruz sencilla en las lápidas puestas y ramos.
        d.con(MAT.metal, () => { const w = 0.03, q = k === 'oro' ? '#b8964a' : neg ? '#3b3d42' : '#9a9a9c'; for (const [p, r2, t, v] of [[s0, s1, h0, h0 + w], [s0, s1, h1 - w, h1], [s0, s0 + w, h0, h1], [s1 - w, s1, h0, h1]]) P.caja(d, p, r2, t, v, -0.06, -0.03, q, 0.004); if (neg || k === 'blanca') { const cs = s0 + (s1 - s0) * 0.24, q2 = neg ? '#c9c6bd' : '#8d8a84'; P.caja(d, cs - 0.012, cs + 0.012, h0 + 0.2, h1 - 0.12, -0.06, -0.045, q2); P.caja(d, cs - 0.08, cs + 0.08, h1 - 0.27, h1 - 0.245, -0.06, -0.045, q2); } });
        if (flores.includes(`${c},${r}`)) { const tn = [['#f0ece2', '#e9dfc8', '#6f8f4a'], ['#d77ba0', '#e7a3ba', '#6f8f4a'], ['#c94f57', '#e6b04c', '#5f8136']][Math.floor(al(c * 5.1 + r) * 3)], o = P.en(s0 + (s1 - s0) * (al(c + r * 3) > 0.5 ? 0.78 : 0.3), h0 + 0.16, 0.05); d.con(MAT.hoja, () => hojas(d, 34, c * 3.3 + r, 0.07, tn, (p, q) => { const t = p * 6.283, z = q * 2 - 1, k2 = Math.sqrt(1 - z * z), nn: V3 = [Math.cos(t) * k2, z, Math.sin(t) * k2]; return { p: [o[0] + nn[0] * 0.13, o[1] + nn[1] * 0.12, o[2] + nn[2] * 0.13], n: nn }; })); }
      }
      // Rejillas de ventilación bajo el alero.
      for (let c = 0; c < cols; c++) m.con(MAT.metal, () => P.rect(m, m0 + (c + 0.5) * pw - 0.05, m0 + (c + 0.5) * pw + 0.05, x + ALTO - 0.22, x + ALTO - 0.15, 0.006, '#6f6a66'));
      m.con(MAT.enfoscado, () => P.caja(m, 0, L, x + ALTO, x + ALTO + 0.08, -0.3, 0.12, '#cfc6ba', 0.01));
      // Espalda, testeros y tejado.
      const Z = (s: number, v: number, h: number): V3 => P.en(s, h, v), hb = x + ALTO - 1.25;
      m.con(MAT.enfoscado, () => { m.quad(Z(0, -FON, x - 1), Z(L, -FON, x - 1), Z(L, -FON, hb), Z(0, -FON, hb), '#d5d1ca', P.dir(0, 0, -1)); for (const [s, on, g] of [[0, fin[0], -1], [L, fin[1], 1]] as [number, boolean, number][]) if (on) m.quad(Z(s, 0, x - 1.2), Z(s, -FON, x - 1.2), Z(s, -FON, hb), Z(s, 0, x + ALTO), '#d9d5ce', P.dir(g, 0, 0)); });
      const p0 = Z(L + (fin[1] ? 0.15 : 0), -FON - 0.2, hb + 0.02), p1 = Z(fin[0] ? -0.15 : 0, -FON - 0.2, hb + 0.02), q1 = Z(fin[0] ? -0.15 : 0, 0.18, x + ALTO + 0.13), q0 = Z(L + (fin[1] ? 0.15 : 0), 0.18, x + ALTO + 0.13); faldon(m, d, p0, p1, q1, q0, ['#c9825a', '#d39468', '#c0764f', '#cf9a72'], '#b8764f', a[0]);
      m.con(MAT.barro, () => m.quad(q0, q1, [q1[0], q1[1] - 0.06, q1[2]], [q0[0], q0[1] - 0.06, q0[2]], '#b5785a', P.n));
      
      const e = (s: number, v: number): P2 => { const w = P.en(s, 0, v); return [w[0], w[2]]; }; for (const [p, q] of [[e(0, 0), e(L, 0)], [e(0, -FON), e(L, -FON)], [e(0, 0), e(0, -FON)], [e(L, 0), e(L, -FON)]]) seg.push([p[0], p[1], q[0], q[1]]);
    };
    // Ala del sur (mira al patio, siete columnas) y ala de poniente, con la puerta azul en el rincón.
    const R: P2 = [-144.6, 34.6]; // rincón
    ala([-136.4, 30.4], R, 9, 0.18, { '1,0': 'no', '1,1': 'no', '0,0': 'no', '0,1': 'no', '0,2': 'no', '0,3': 'no', '1,2': 'no', '1,3': 'no', '2,1': 'oro', '2,2': 'negra', '3,1': 'negra', '6,1': 'negra' }, ['2,2', '6,1'], [true, false]);
    ala(R, [-149, 27.1], 8, 0.55, { '1,2': 'negra', '1,3': 'negra', '2,2': 'negra', '3,0': 'alta', '3,1': 'alta', '3,2': 'blanca', '3,3': 'negra', '7,0': 'no', '7,1': 'no', '7,2': 'no', '7,3': 'no' }, ['2,2', '3,1', '3,2', '3,3', '3,0'], [false, true]);
    const P = pl(R, [-149, 27.1], x); m.con(MAT.metal, () => { P.caja(m, 0.06, 0.5, x + 0.02, x + 2.1, 0, 0.03, '#7f98b8', 0.006); });
  }
  // Cubierta gris a espaldas del ala sur (2994201_part1), nicho largo del sur y caseta: volúmenes ciegos según la foto aérea.
  const caseta = (p: [P2, P2, P2, P2], y0: number, ha: number, hb: number, c: string, teja: boolean) => {
    // p0-p1 lado alto, p2-p3 lado bajo.
    const h = [ha, ha, hb, hb], cs = p.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]);
    p.forEach((a, k) => { const b = p[(k + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n: V3 = [(a[0] + b[0]) / 2 - cs[0], 0, (a[1] + b[1]) / 2 - cs[1]]; m.marco = { ox: a[0], oz: a[1], ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L, tipo: 3, L, g: suelo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; m.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], h[(k + 1) % 4], b[1]], [a[0], h[k], a[1]], c, n); m.marco = null; seg.push([a[0], a[1], b[0], b[1]]); });
    const v = (q: P2, y: number): V3 => { const l = Math.hypot(q[0] - cs[0], q[1] - cs[1]); return [q[0] + ((q[0] - cs[0]) / l) * 0.25, y, q[1] + ((q[1] - cs[1]) / l) * 0.25]; };
    const T = [v(p[0], ha + 0.12), v(p[1], ha + 0.12), v(p[2], hb + 0.04), v(p[3], hb + 0.04)] as [V3, V3, V3, V3];
    if (teja) faldon(m, d, T[2], T[3], T[0], T[1], ['#c9a07c', '#d2ae8a', '#bf906b'], '#b98f6d', p[0][0]);
    else m.con(MAT.hormigon, () => { m.quad(T[0], T[1], T[2], T[3], '#a3a29d', ARRIBA); const N = 26; for (let k = 0; k < N; k++) { const t = (k + 0.5) / N, q = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.012, a[2] + (b[2] - a[2]) * t]; tubo(d, [q(T[0], T[1]), q(T[3], T[2])], 0.03, '#aaa9a4', 4); } });
    m.con(MAT.hormigon, () => { for (let k = 0; k < 4; k++) { const a = T[k], b = T[(k + 1) % 4]; m.quad([a[0], a[1] - 0.12, a[2]], [b[0], b[1] - 0.12, b[2]], b, a, teja ? '#b5785a' : '#97968f', [(a[0] + b[0]) / 2 - cs[0], 0, (a[2] + b[2]) / 2 - cs[1]]); } m.quad(...(T.map((q): V3 => [q[0], q[1] - 0.12, q[2]]) as [V3, V3, V3, V3]), '#8d8b85', [0, -1, 0]); });
  };
  caseta([[-143.6, 37.2], [-135.1, 33], [-133.6, 36.6], [-141.9, 40.9]], 29.6, 33.0, 32.4, '#cfc9be', false);
  caseta([[-145.3, 41], [-138.4, 54], [-135.3, 52.6], [-142.1, 39.7]], 31, 35.4, 34.7, '#d8d3c9', true);
  caseta([[-125.7, 44.7], [-132.9, 48.3], [-131.6, 50.8], [-124.4, 47.2]], 28.5, 33.4, 32.9, '#cbc3b4', true);
  return seg;
}

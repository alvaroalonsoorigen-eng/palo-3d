/** Mobiliario de las calles de Palo: faroles de villa, farolas altas, placas azules, bancos, mesas, papeleras, contenedores, postes, cables, señales y guardarraíl.
 *  Todo se vio en Street View (abril de 2025) y se situó cruzando la foto con la planta del Catastro: error de 0,5 a 1,5 m. Lo de pared se clava en la fachada más próxima.
 *  Lo del Ayuntamiento, la fila de bancos de la barandilla de la plaza y el banco de la prensa los dibujan sus zonas.
 *  SIN CONFIRMAR: los textos que no se leen (rótulos rosas, panel de senderos, placa de calle Nueva y placa de San Victorián 3) van en blanco, y las alturas de farolas altas y postes. */
import type { Datos } from '../../datos';
import type { Piezas, P2 } from '../detalles';
import type { Segmento } from '../edificios';
import { MAT, type Malla, type V3 } from '../malla';
import { Pared } from '../pared';
import { sitioDe } from '../asiento';

type Suelo = (x: number, z: number) => number;
const FORJA = '#1d1e20', VIDRIO = '#e6e2d3', GRIS = '#9aa0a4', AZUL = '#1b2f7e', BLANCO = '#f2f1ec', ROJO = '#c2262d', NEGRO = '#22252a', DORSO = '#a5a9ab', MADERA = '#5b4636';

/** Faroles de brazo: x, z leídos, hacia dónde mira la pared y alto del brazo. */
const FAROLES: [number, number, number, number, number][] = [
  [-26.7, -9.3, -1, 0.2, 3.7], [-15.5, 3.1, 1, 0.2, 3.7], [-13.75, 15.8, -1, 0, 3.3], [-0.6, 9.6, -0.5, -0.8, 3.5], [7.9, 1.8, -0.3, -1, 3.4],
  [-38.6, -17.4, 1, 0, 3.5], [-33.6, 28.3, -0.4, -0.9, 3.4], [-41, 13, 1, -0.2, 3.6], [-35, -45, 0.9, -0.5, 3.9], [-20.6, -54.4, -0.9, 0.5, 3.6],
  [-8.6, -64.9, 0.6, 0.8, 3.4], [-12.1, -59, 0.8, -0.6, 3.4], [-37.2, -57.6, -0.9, 0.4, 3.7], [33.7, -37.2, 0.8, 0.6, 3.9], [46.3, -59.7, 0.7, 0.7, 3.2],
  [19.5, -3.5, -0.2, -1, 4], [18, -19.6, 1, 0, 3.5],
];
/** Farolas de villa de pie. */
const DE_PIE: P2[] = [[5.5, 134.3], [14.5, 132.1], [-4.8, 153.8], [-19, 122.7], [-14.9, 135.8], [64.8, -68.1], [69.8, 159.4], [87.3, 164.2]];
/** Farolas altas de columna gris: luminaria arriba hacia (dx, dz) y campana más baja al lado contrario. */
const ALTAS: [number, number, number, number][] = [[2.2, 143.4, -1, 0.1], [6, 163.5, -1, 0.3], [18.7, 247.2, -1, 0], [20.6, 284.1, -1, 0]];
/** Placas azules: x, z, cara de la pared, alto y nombre. */
const PLACAS: [number, number, number, number, number, string, string][] = [
  [-13.2, 15.2, -0.2, -1, 3.0, 'calle', 'Mayor'], [-12.5, 23.5, 0, 1, 3.0, 'calle', 'El Saco'], [-38.6, -17.9, 1, 0, 2.95, 'calle', 'La Virgen'], [-33.7, -7.9, 0.8, 0.5, 2.6, 'calle', 'S. Victorián'],
  [-43.7, 22.2, 1, 0.1, 2.9, 'calle', 'La Iglesia'], [-31.9, -50.5, 0.5, 0.9, 3.0, 'calle', 'Meca'], [-13.3, -58.8, -0.5, -0.9, 2.6, 'calle', 'Meca'], [19.5, -26.4, -0.9, 0.4, 2.9, 'calle', 'Meca'], [-25, -28.3, -0.9, 0.4, 2.7, '', ''],
];

export function mallaMobiliarioPalo(d: Datos, suelo: Suelo, m: Malla, segs: Segmento[], K: Piezas) {
  const T = sitioDe(d), { hacia, texto, disco, poli, caja, palo, cable } = K;
  const mira = (x: number, z: number, nx: number, nz: number) => hacia(x, z, [x + nx, z + nz]);
  const tope = (x: number, z: number, r = 0.16) => segs.push([x - r, z, x + r, z], [x, z - r, x, z + r]);
  /** Fachada más próxima que mira hacia donde se vio; si no la hay a 2,5 m, la pieza se queda donde se leyó. */
  const pared = (x: number, z: number, nx: number, nz: number, h: number) => {
    const l = Math.hypot(nx, nz), u: P2 = [nx / l, nz / l]; let w = T.fachada(x + u[0] * 0.3, z + u[1] * 0.3);
    if (w && (w.D > 2.5 || w.n[0] * u[0] + w.n[1] * u[1] < 0.5)) w = null;
    const p: P2 = w ? w.p : [x, z], n: P2 = w ? w.n : u, g = suelo(p[0] + n[0] * 0.5, p[1] + n[1] * 0.5), y = Math.min(g + h, w ? w.ale - 0.4 : Infinity);
    if (!w) console.warn('pieza de pared sin fachada', x, z);
    return { P: mira(p[0], p[1], n[0], n[1]), y };
  };
  /** Barra de sección cuadrada entre dos puntos. */
  const barra = (a: V3, b: V3, r: number, c: string) => { const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...v), t = v.map((q) => q / l), e: V3 = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const s: V3 = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]], k = Math.hypot(...s), S = s.map((q) => q / k), U = [t[1] * S[2] - t[2] * S[1], t[2] * S[0] - t[0] * S[2], t[0] * S[1] - t[1] * S[0]];
    const p = (o: V3, i: number, j: number): V3 => [o[0] + (S[0] * i + U[0] * j) * r, o[1] + (S[1] * i + U[1] * j) * r, o[2] + (S[2] * i + U[2] * j) * r];
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const [i0, j0, i1, j1] = i ? [i, -1, i, 1] : [-1, j, 1, j]; m.quad(p(a, i0, j0), p(a, i1, j1), p(b, i1, j1), p(b, i0, j0), c, [S[0] * i + U[0] * j, S[1] * i + U[1] * j, S[2] * i + U[2] * j]); } };
  const tubo = (l: V3[], r: number, c: string) => { for (let k = 0; k + 1 < l.length; k++) barra(l[k], l[k + 1], r, c); };
  /** Tramo de revolución de `n` lados entre dos radios. */
  const torno = (x: number, y: number, z: number, perf: P2[], c: string, n = 8) => { for (let k = 0; k + 1 < perf.length; k++) { const [r0, y0] = perf[k], [r1, y1] = perf[k + 1]; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, q = (a + b) / 2, v = (t: number, r: number, h: number): V3 => [x + Math.cos(t) * r, y + h, z + Math.sin(t) * r]; m.quad(v(a, r0, y0), v(b, r0, y0), v(b, r1, y1), v(a, r1, y1), c, [Math.cos(q), (r0 - r1) / (Math.abs(y1 - y0) + 0.01), Math.sin(q)]); } } };
  /** Linterna de villa: vidrio que se abre hacia arriba, tejadillo y remate. (x, y, z) es el pie; `g`, el giro. */
  const linterna = (x: number, y: number, z: number, g: number, e = 1) => {
    const v = (k: number, r: number, h: number): V3 => { const a = g + Math.PI / 4 + (k * Math.PI) / 2; return [x + Math.cos(a) * r * e, y + h * e, z + Math.sin(a) * r * e]; }, piso = (r0: number, y0: number, r1: number, y1: number, c: string) => { for (let k = 0; k < 4; k++) { const a = g + ((k + 1) * Math.PI) / 2; m.quad(v(k, r0, y0), v(k + 1, r0, y0), v(k + 1, r1, y1), v(k, r1, y1), c, [Math.cos(a), y1 > y0 ? (r0 - r1) / (y1 - y0) : -1, Math.sin(a)]); } };
    m.con(MAT.plastico, () => piso(0.12, 0.07, 0.235, 0.5, VIDRIO));
    m.con(MAT.metal, () => { piso(0.04, 0, 0.14, 0.07, FORJA); piso(0.02, 0.5, 0.29, 0.5, FORJA); piso(0.29, 0.5, 0.29, 0.54, FORJA); piso(0.29, 0.54, 0.12, 0.7, FORJA); piso(0.12, 0.7, 0.13, 0.76, FORJA); piso(0.13, 0.76, 0.02, 0.84, FORJA); piso(0.025, 0.84, 0.01, 0.94, FORJA);
      for (let k = 0; k < 4; k++) barra(v(k, 0.125, 0.06), v(k, 0.24, 0.51), 0.013 * e, FORJA); for (let k = 0; k < 4; k++) barra(v(k, 0.18, 0.28), v(k + 1, 0.18, 0.28), 0.007 * e, FORJA); });
  };

  // ---- faroles de pared ----
  for (const [x, z, nx, nz, h] of FAROLES) { const { P, y } = pared(x, z, nx, nz, h), e = (h0: number, v: number, s = 0): V3 => P.en(s, y + h0, v);
    m.con(MAT.metal, () => { P.caja(m, -0.045, 0.045, y - 0.24, y + 0.24, 0, 0.03, FORJA); barra(e(0.12, 0.02), e(0.12, 0.74), 0.016, FORJA); tubo([e(-0.2, 0.03), e(-0.13, 0.2), e(0, 0.33), e(0.1, 0.4)], 0.012, FORJA);
      const voluta = (cx: number, cy: number, r: number, gira: number) => tubo(Array.from({ length: 9 }, (_, k) => { const a = gira + k * 0.75, q = r * (1 - k * 0.09); return e(cy + Math.sin(a) * q, cx + Math.cos(a) * q); }), 0.008, FORJA); voluta(0.14, 0, 0.085, -1.57); voluta(0.46, 0.05, 0.06, 1.57); });
    const [lx, ly, lz] = e(0.13, 0.68); linterna(lx, ly, lz, Math.atan2(P.nz, P.nx), 0.86); }
  // ---- farolas de pie ----
  const columna = (x: number, z: number, y: number, alto: number) => { m.con(MAT.metal, () => torno(x, y, z, [[0.17, -0.3], [0.17, 0.12], [0.12, 0.2], [0.1, 0.72], [0.13, 0.76], [0.13, 0.82], [0.065, 0.95], [0.05, alto - 0.35], [0.08, alto - 0.3], [0.08, alto - 0.25], [0.045, alto - 0.18], [0.045, alto]], FORJA)); linterna(x, y + alto, z, 0.3, 1.05); tope(x, z, 0.12); };
  for (const [x, z] of DE_PIE) columna(x, z, suelo(x, z), 2.9);
  for (const [x, z, dx, dz] of ALTAS) { const y = suelo(x, z), P = mira(x, z, dx, dz), H = 6;
    m.con(MAT.metal, () => { torno(x, y, z, [[0.14, -0.3], [0.14, 0.05], [0.1, 0.1], [0.095, 1.9], [0.06, 2.0], [0.055, H]], '#a9adad'); barra(P.en(0, y + H - 0.03, 0), P.en(0, y + H + 0.06, 1), 0.03, '#a9adad'); P.caja(m, -0.13, 0.13, y + H + 0.02, y + H + 0.12, 0.85, 1.45, '#b9bcbb'); P.caja(m, -0.1, 0.1, y + H, y + H + 0.02, 0.92, 1.38, '#f0ead4');
      tubo([P.en(0, y + 3.75, -0.05), P.en(0, y + 3.8, -0.5), P.en(0, y + 3.7, -0.85), P.en(0, y + 3.5, -0.95)], 0.022, '#6d7173'); const [bx, by, bz] = P.en(0, y + 3.15, -0.95); torno(bx, by, bz, [[0.27, 0], [0.25, 0.06], [0.12, 0.16], [0.08, 0.3], [0.03, 0.36]], '#55595b', 12); }); tope(x, z, 0.12); }
  { // Torre de focos de la pista.
    const x = -41.8, z = -75.9, y = suelo(x, z), P = mira(x, z, 0.35, 0.94), H = 10; m.con(MAT.metal, () => { torno(x, y, z, [[0.16, -0.3], [0.13, 3], [0.1, H]], '#b4b8b8'); P.caja(m, -1, 1, y + H - 0.05, y + H + 0.03, -0.04, 0.04, GRIS); P.caja(m, -0.6, 0.6, y + H - 0.85, y + H - 0.77, -0.04, 0.04, GRIS);
      for (const [s, h] of [[-0.9, 0.05], [-0.32, 0.05], [0.32, 0.05], [0.9, 0.05], [-0.5, -0.75], [0.5, -0.75]]) { P.caja(m, s - 0.2, s + 0.2, y + H + h, y + H + h + 0.34, 0.02, 0.2, '#7e8486'); P.plano(m, s - 0.17, s + 0.17, y + H + h + 0.03, y + H + h + 0.31, 0.205, '#dfe5e6'); } }); tope(x, z); }

  // ---- placas de calle ----
  const placa = (P: Pared, y: number, a: string, b: string) => { const w = b.length > 7 ? 0.29 : 0.24, h = 0.15; caja(P, -w, w, y - h, y + h, 0, 0.022, BLANCO, MAT.plastico); m.con(MAT.plastico, () => P.plano(m, -w + 0.014, w - 0.014, y - h + 0.014, y + h - 0.014, 0.025, AZUL)); if (a) texto(P, a, 0, y + 0.045, 0.05, 0.028, BLANCO, true, w); if (b) texto(P, b, 0, y - 0.085, 0.085, 0.028, BLANCO, true, w * 1.72); };
  for (const [x, z, nx, nz, h, a, b] of PLACAS) { const { P, y } = pared(x, z, nx, nz, h); placa(P, y, a, b); }
  // Sobre muros: la calle Barrio, el pie de la calle La Iglesia y la calle Baja. Solo si el muro está puesto.
  const muro = (d.terreno.casco as { muro?: { p: number[] } }).muro?.p;
  if (muro) {
    const en = (z: number) => { for (let k = 0; k + 3 < muro.length; k += 2) if (z >= muro[k + 1] && z <= muro[k + 3]) { const [a, b, c, e] = muro.slice(k, k + 4), t = (z - b) / (e - b), l = Math.hypot(c - a, e - b); return { x: a + (c - a) * t, z, n: [(e - b) / l, -(c - a) / l] as P2 }; } return null; };
    const sobre = (z: number, h: number, sal: number) => { const q = en(z)!, arriba = suelo(q.x - q.n[0] * 0.7, q.z - q.n[1] * 0.7), y = Math.min(suelo(q.x + q.n[0] * 0.8, q.z + q.n[1] * 0.8) + h, arriba - 0.12); return { P: mira(q.x + q.n[0] * sal, q.z + q.n[1] * sal, ...q.n), y }; };
    for (const z of [55.2, 89.7]) { const { P, y } = sobre(z, 3.2, 0.1), e = (h0: number, v: number): V3 => P.en(0, y + h0, v); m.con(MAT.metal, () => { P.caja(m, -0.045, 0.045, y - 0.24, y + 0.2, -0.1, 0.07, FORJA); barra(e(0.1, 0.02), e(0.1, 0.74), 0.016, FORJA); tubo([e(-0.18, 0.05), e(-0.1, 0.22), e(0, 0.34), e(0.1, 0.42)], 0.012, FORJA); }); const [lx, ly, lz] = e(0.11, 0.68); linterna(lx, ly, lz, Math.atan2(P.nz, P.nx), 0.86); }
    for (const [z, h, b] of [[51.6, 2.6, 'Barrio'], [114.6, 2.2, 'Barrio'], [124.4, 1.3, 'La Iglesia']] as const) { const { P, y } = sobre(z, h, 0.19); m.con(MAT.hormigon, () => P.caja(m, -0.2, 0.2, y - 0.12, y + 0.12, -0.2, 0, '#8d8678')); placa(P, y, 'calle', b); }
  }
  if ((d.tapias ?? []).some((p) => Math.abs(p[0] - 16.6) < 0.2 && Math.abs(p[1] + 13.6) < 0.2)) { const P = mira(16.2, -11.6, 0.98, -0.19); placa(P, suelo(17.2, -11.8) + 2.3, 'calle', 'Baja'); for (const s of [1]) void s; }

  // ---- bancos y mesas ----
  /** Banco: `t` tronco sin respaldo, madera con respaldo o rojizo de listones. (nx, nz) es hacia dónde se mira sentado. */
  const banco = (x: number, z: number, nx: number, nz: number, L: number, t: 'tronco' | 'madera' | 'rojo') => { const P = mira(x, z, nx, nz), g = (s: number) => { const q = P.en(s, 0, 0); return suelo(q[0], q[2]); }, y = Math.max(g(-L / 2), g(0), g(L / 2)) + 0.43, a = L / 2, c = t === 'rojo' ? '#6e3b2b' : t === 'tronco' ? '#75604c' : MADERA;
    m.con(MAT.madera, () => { if (t === 'tronco') { P.caja(m, -a, a, y - 0.13, y, -0.19, 0.19, c); for (const s of [-a * 0.66, a * 0.66]) P.caja(m, s - 0.16, s + 0.16, g(s) - 0.1, y - 0.13, -0.16, 0.16, '#5f4e3f'); }
      else { for (const v of [-0.14, 0.0, 0.14]) P.caja(m, -a, a, y - 0.035, y, v - 0.06, v + 0.06, c); for (const h of [0.16, 0.31]) P.caja(m, -a, a, y + h, y + h + 0.11, -0.27, -0.235, c); } });
    if (t !== 'tronco') m.con(MAT.metal, () => { for (const s of [-a + 0.2, a - 0.2]) { P.caja(m, s - 0.02, s + 0.02, g(s) - 0.08, y - 0.035, 0.12, 0.16, FORJA); P.caja(m, s - 0.02, s + 0.02, g(s) - 0.08, y + 0.42, -0.31, -0.27, FORJA); P.caja(m, s - 0.02, s + 0.02, y - 0.07, y - 0.035, -0.28, 0.16, FORJA); } });
    const p = P.en(-a, 0, 0), q = P.en(a, 0, 0); segs.push([p[0], p[2], q[0], q[2]]); };
  /** Arrimado a la fachada más próxima. */
  const arrimado = (x: number, z: number, nx: number, nz: number, L: number, t: 'tronco' | 'madera' | 'rojo', sep: number) => { const { P } = pared(x, z, nx, nz, 1); banco(P.x + P.nx * sep, P.z + P.nz * sep, P.nx, P.nz, L, t); };
  arrimado(-13.6, 17.6, -1, 0, 1.9, 'tronco', 0.32); arrimado(-13.3, 21.9, -1, 0, 1.9, 'tronco', 0.32); arrimado(-24.9, -1.5, -1, 0.2, 1.8, 'madera', 0.45); arrimado(-26.4, -36.4, -1, -0.1, 1.5, 'rojo', 0.45);
  banco(-27.7, 29.3, 0.93, -0.37, 1.7, 'madera'); banco(-10.3, 69.4, -0.92, 0.38, 1.6, 'rojo'); banco(-20.75, 59.5, 0.95, -0.29, 1.5, 'madera');
  for (const [x, z, nx, nz] of [[-39.4, 15.6, 0.2, 1], [-34.6, 18.4, 0.85, -0.5]] as const) { const P = mira(x, z, nx, nz), y = Math.max(suelo(x, z), ...[-0.9, 0.9].flatMap((s) => [-0.7, 0.7].map((v) => { const q = P.en(s, 0, v); return suelo(q[0], q[2]); }))), c = '#4c3b30';
    m.con(MAT.madera, () => { for (const v of [-0.27, -0.09, 0.09, 0.27]) P.caja(m, -0.9, 0.9, y + 0.7, y + 0.745, v - 0.08, v + 0.08, c); for (const v of [-0.68, 0.68]) P.caja(m, -0.9, 0.9, y + 0.41, y + 0.455, v - 0.13, v + 0.13, c); for (const s of [-0.62, 0.62]) { P.caja(m, s - 0.04, s + 0.04, y + 0.34, y + 0.41, -0.78, 0.78, c); P.caja(m, s - 0.04, s + 0.04, y + 0.63, y + 0.7, -0.35, 0.35, c); for (const v of [-1, 1]) barra(P.en(s, y - 0.12, 0.55 * v), P.en(s, y + 0.66, 0.2 * v), 0.045, c); } });
    const r = [[-0.9, -0.75], [0.9, -0.75], [0.9, 0.75], [-0.9, 0.75]].map(([s, v]) => P.en(s, 0, v)); r.forEach((p, k) => { const q = r[(k + 1) % 4]; segs.push([p[0], p[2], q[0], q[2]]); }); }

  // ---- papeleras, tótem azul y tablero ----
  const papelera = (x: number, z: number, nx: number, nz: number, c: string) => { const P = mira(x, z, nx, nz), y = suelo(x, z); m.con(MAT.metal, () => { P.caja(m, -0.025, 0.025, y - 0.1, y + 0.95, -0.2, -0.16, FORJA); }); m.con(MAT.plastico, () => { P.caja(m, -0.2, 0.2, y + 0.35, y + 0.85, -0.15, 0.15, c); P.caja(m, -0.215, 0.215, y + 0.85, y + 0.93, -0.16, 0.165, NEGRO); }); tope(x, z, 0.18); };
  papelera(-22.85, 8.5, -0.95, -0.25, '#b3262b'); papelera(-28.6, 27.2, 0.93, -0.37, '#33373a');
  { const P = mira(-26.3, -13.7, -0.95, -0.3), y = suelo(-26.3, -13.7); m.con(MAT.metal, () => { P.caja(m, -0.2, 0.2, y - 0.1, y + 1.95, -0.05, 0.05, '#1f4fb5'); }); m.con(MAT.plastico, () => { for (const h of [1.68, 1.44, 1.2]) P.plano(m, -0.15, 0.15, y + h, y + h + 0.18, 0.054, '#e9e6dc'); P.plano(m, -0.12, 0.12, y + 1.49, y + 1.58, 0.057, '#d9a32b'); }); tope(-26.3, -13.7, 0.2); }
  { const P = mira(-26.3, -23, -0.98, 0.2), y = suelo(-26.3, -23); m.con(MAT.metal, () => { for (const s of [-0.3, 0.3]) P.caja(m, s - 0.02, s + 0.02, y - 0.1, y + 1.9, -0.02, 0.02, GRIS); P.caja(m, -0.32, 0.32, y + 0.85, y + 1.85, 0.02, 0.04, '#2f9db3'); }); tope(-26.3, -23, 0.3); }

  // ---- contenedores ----
  /** De cuatro ruedas, con tapa abatible. (nx, nz) es el frente. */
  const cubo = (x: number, z: number, nx: number, nz: number, c: string, tapa = c, e = 1) => { const P = mira(x, z, nx, nz), W = 0.66 * e, F = 0.5 * e, H = 1.12 * e, y = Math.max(...[[-W, -F], [W, -F], [W, F], [-W, F]].map(([s, v]) => { const q = P.en(s, 0, v); return suelo(q[0], q[2]); })), p = (s: number, h: number, v: number) => P.en(s, y + h, v), B = 0.84;
    m.con(MAT.plastico, () => { for (const v of [-1, 1]) { m.quad(p(-W * B, 0.2, F * B * v), p(W * B, 0.2, F * B * v), p(W, H, F * v), p(-W, H, F * v), c, [P.nx * v, -0.1, P.nz * v]); m.quad(p(W * B * v, 0.2, -F * B), p(W * B * v, 0.2, F * B), p(W * v, H, F), p(W * v, H, -F), c, [P.ux * v, -0.1, P.uz * v]); }
      P.caja(m, -W - 0.04, W + 0.04, y + H - 0.03, y + H + 0.05, -F - 0.04, F + 0.06, c); m.quad(p(-W, H + 0.05, F + 0.05), p(W, H + 0.05, F + 0.05), p(W, H + 0.22, -F), p(-W, H + 0.22, -F), tapa, [P.nx * 0.16, 1, P.nz * 0.16]); m.quad(p(-W, H + 0.05, -F), p(W, H + 0.05, -F), p(W, H + 0.22, -F), p(-W, H + 0.22, -F), tapa, [-P.nx, 0, -P.nz]); for (const s of [-1, 1]) m.tri(p(W * s, H + 0.05, F + 0.05), p(W * s, H + 0.05, -F), p(W * s, H + 0.22, -F), tapa, [P.ux * s, 0, P.uz * s]);
      for (const s of [-0.75, -0.25, 0.25, 0.75]) P.caja(m, s * W - 0.02, s * W + 0.02, y + H - 0.55, y + H - 0.05, F * 0.94, F + 0.015, c); P.caja(m, -0.18, 0.18, y + H - 0.3, y + H - 0.22, F * 0.96, F + 0.05, NEGRO); P.caja(m, -W * B, W * B, y + 0.18, y + 0.21, -F * B, F * B, NEGRO);
      for (const s of [-W * 0.76, W * 0.76]) for (const v of [-F * 0.7, F * 0.7]) { const q = P.en(s, 0, v), g = suelo(q[0], q[2]); P.caja(m, s - 0.03, s + 0.03, g - 0.02, y + 0.2, v - 0.09, v + 0.09, NEGRO); } });
    const r = [[-W, -F], [W, -F], [W, F], [-W, F]].map(([s, v]) => P.en(s, 0, v)); r.forEach((a, k) => { const q = r[(k + 1) % 4]; segs.push([a[0], a[2], q[0], q[2]]); }); };
  { // Calle Barrio: iglú del vidrio, contenedor gris del papel y amarillo de ruedas, al pie del muro.
    const [x, z] = [-7.5, 101.6], y = suelo(x, z), P = mira(x, z, 0.35, -0.94); m.con(MAT.plastico, () => { torno(x, y, z, [[0.74, 0], [0.76, 0.08], [0.7, 0.1], [0.72, 0.8], [0.66, 1.15], [0.45, 1.5], [0.2, 1.63], [0, 1.65]], '#3f9a55', 16); disco(P, 0, y + 1.2, 0.14, 0.66, '#16211a', 16); P.plano(m, -0.13, 0.13, y + 0.62, y + 0.88, 0.73, '#c9a46a'); }); K.choca(x, z, 0.62);
    const Q = mira(-6.7, 103.5, 0.95, -0.28), h = suelo(-6.7, 103.5); m.con(MAT.metal, () => { Q.caja(m, -0.75, 0.75, h - 0.1, h + 1.45, -0.55, 0.55, '#a4a9ab'); Q.caja(m, -0.78, 0.78, h + 1.45, h + 1.55, -0.58, 0.58, '#8f9598'); }); m.con(MAT.plastico, () => { Q.plano(m, -0.72, 0.72, h + 1.12, h + 1.36, 0.555, '#2c4c96'); Q.plano(m, -0.45, 0.45, h + 1.19, h + 1.29, 0.56, '#17191c'); }); K.choca(-6.7, 103.5, 0.62);
    cubo(-5.95, 105.5, 0.95, -0.28, '#e2a916'); }
  { // Junto a la casa del extremo norte de San Victorián: cuatro verdes, uno amarillo y uno naranja. Reparto ESTIMADO (1,5 m).
    const Q: P2 = [-39.9, -63.3], u: P2 = [0.916, -0.402], n: P2 = [-0.402, -0.916], en = (s: number, v: number): P2 => [Q[0] + u[0] * s + n[0] * v, Q[1] + u[1] * s + n[1] * v], V = '#3e6b35';
    for (const [s, v, c] of [[0.6, 1.0, V], [0.5, 2.6, V], [2.0, 1.0, '#dc5a2a'], [1.9, 2.6, V], [1.7, 4.2, '#e8b71c'], [3.4, 1.0, V]] as const) cubo(...en(s, v), -u[0], -u[1], c); }
  cubo(-1.9, 164.6, 0.95, -0.3, '#3b5a40', '#3b5a40', 0.9);

  // ---- bolas de piedra ----
  for (const [x, z] of [[-16.5, 38.6], [-16.3, 37.3], [-16.1, 36.0], [1.1, 129.6], [0.8, 128.5]]) { const y = suelo(x, z), r = 0.24; m.con(MAT.piedra, () => torno(x, y + r * 0.8, z, Array.from({ length: 7 }, (_, k): P2 => { const a = -1.57 + (k * 3.1416) / 6; return [Math.max(0.001, Math.cos(a) * r), Math.sin(a) * r]; }), '#8f8b82', 10)); tope(x, z, 0.2); }

  // ---- postes y tendidos ----
  const posteDe = (x: number, z: number, alto: number, mat: number, c: string, r: number) => { m.con(mat, () => torno(x, suelo(x, z), z, [[r, -0.5], [r * 0.62, alto], [0.001, alto + 0.01]], c, mat === MAT.hormigon ? 4 : 8)); tope(x, z, r); };
  posteDe(54.7, -66.8, 7.2, MAT.hormigon, '#aaa498', 0.19); { const y = suelo(54.7, -66.8), P = mira(54.7, -66.8, -0.2, 0.98); caja(P, -0.15, 0.15, y + 5.1, y + 5.6, 0.1, 0.28, '#c9ccca', MAT.metal); caja(P, 0.15, 0.36, y + 4.95, y + 5.05, 0.1, 0.2, '#e6e6e2', MAT.metal); }
  posteDe(-71.7, -81.4, 8, MAT.madera, '#6d5643', 0.13);
  /** Punto de agarre en una fachada, por debajo del alero. */
  const garra = (x: number, z: number, h: number): V3 | null => { const w = T.fachada(x, z); if (!w || w.D > 1.5) return null; const g = suelo(w.p[0] + w.n[0] * 0.5, w.p[1] + w.n[1] * 0.5), y = Math.min(g + h, w.ale - 0.25), P = mira(w.p[0], w.p[1], ...w.n); m.con(MAT.metal, () => P.caja(m, -0.025, 0.025, y - 0.22, y + 0.04, -0.02, 0.1, '#55585a')); return P.en(0, y, 0.1); };
  const alto = (x: number, z: number, h: number): V3 => [x, suelo(x, z) + h, z];
  const VANOS: [V3 | null, V3 | null, number][] = [
    [garra(-15.4, 3.3, 5.6), garra(-13.75, 15.7, 5.2), 2], [garra(-41.4, 10.5, 7.5), garra(-34.2, 28.2, 6.5), 2], [garra(-33.6, -8.2, 5.8), garra(-26.6, -8.6, 5.2), 2], [garra(-27.2, -12, 5.2), garra(-25, -28.2, 5.4), 2], [garra(-38.6, -17.2, 5.6), garra(-25.4, -29, 6), 1],
    [garra(-34.6, -44.4, 5.6), garra(-33.6, -50.3, 5.4), 1], [garra(3, 115, 7.5), garra(8.4, 143, 5), 2], [garra(18, -15.8, 4.8), garra(19.4, -3.1, 5.4), 2], [garra(19.6, -25.9, 5), garra(18, -19.8, 4.7), 2],
    [garra(39.5, -48.6, 6.5), alto(54.7, -66.8, 7), 1], [alto(54.7, -66.8, 6.9), garra(79.2, -74, 5.2), 1],
  ];
  for (const [a, b, n] of VANOS) { if (!a || !b) { console.warn('vano sin agarre', a, b); continue; } const l = Math.hypot(a[0] - b[0], a[2] - b[2]); for (let k = 0; k < n; k++) cable([a[0], a[1] - k * 0.16, a[2]], [b[0], b[1] - k * 0.16, b[2]], Math.min(0.5, l * (0.02 + k * 0.006)), 0.012); }

  // ---- señales ----
  const reves = (P: Pared) => mira(P.x, P.z, -P.nx, -P.nz);
  const chapa = (P: Pared, q: P2[], c: string, v = 0.05) => { m.con(MAT.plastico, () => poli(P, q, v, c)); m.con(MAT.metal, () => poli(reves(P), q.map(([s, y]): P2 => [-s, y]).reverse(), -v + 0.012, DORSO)); };
  const oct = (y: number, r: number): P2[] => Array.from({ length: 8 }, (_, k) => { const a = (k + 0.5) * (Math.PI / 4); return [Math.cos(a) * r, y + Math.sin(a) * r]; });
  const stop = (x: number, z: number, nx: number, nz: number) => { palo(x, z, 2.3); const P = mira(x, z, nx, nz), y = suelo(x, z) + 1.95; chapa(P, oct(y, 0.49), BLANCO); m.con(MAT.plastico, () => poli(P, oct(y, 0.455), 0.055, ROJO)); texto(P, 'STOP', 0, y - 0.13, 0.26, 0.06, BLANCO, true, 0.72); };
  stop(92.9, 174.3, -0.55, -0.83); stop(103.3, 166.5, 0.75, 0.66); stop(285.4, -156.4, 0.8, 0.6);
  { const x = 86.3, z = 181.4, P = mira(x, z, 0.05, -1), y = suelo(x, z) + 1.95, tri = (r: number): P2[] => [[0, y - r], [r * 0.866, y + r / 2], [-r * 0.866, y + r / 2]]; palo(x, z, 2.2); chapa(P, tri(0.52), ROJO); m.con(MAT.plastico, () => poli(P, tri(0.34), 0.055, BLANCO)); }
  { const x = 132.3, z = 57.8, P = mira(x, z, 0.62, -0.78), y = suelo(x, z) + 1.75, tri = (r: number): P2[] => [[r * 0.866, y - r / 2], [0, y + r], [-r * 0.866, y - r / 2]]; palo(x, z, 2.1); chapa(P, tri(0.58), ROJO); m.con(MAT.plastico, () => { poli(P, tri(0.4), 0.055, BLANCO); P.plano(m, -0.028, 0.028, y - 0.16, y + 0.12, 0.06, NEGRO); poli(P, [[-0.065, y + 0.1], [0.065, y + 0.1], [0, y + 0.22]], 0.06, NEGRO); P.plano(m, -0.12, 0.12, y - 0.045, y - 0.01, 0.061, NEGRO); }); }
  { const x = 126.5, z = 67.3, P = mira(x, z, 0.62, -0.78), y = suelo(x, z) + 1.35; palo(x, z, 1.9); m.con(MAT.plastico, () => { P.caja(m, -0.24, 0.24, y, y + 0.36, 0.035, 0.05, BLANCO); P.caja(m, -0.22, 0.22, y + 0.37, y + 0.56, 0.035, 0.05, '#e39a1f'); }); texto(P, '12', 0, y + 0.07, 0.22, 0.055, NEGRO); texto(P, 'A-2206', 0, y + 0.425, 0.08, 0.055, NEGRO, true, 0.38); }
  /** Flecha de dirección sobre dos postes. `der`: apunta a la derecha de quien la lee. */
  const flecha = (x: number, z: number, nx: number, nz: number, h: number, w: number, a: number, der: boolean, c: string, borde: string, t: string) => { const P = mira(x, z, nx, nz), k = der ? 1 : -1, y = suelo(x, z) + h, f = (e: number): P2[] => { const q: P2[] = [[-w + e, y - a + e], [w - a * 0.9 - e * 0.4, y - a + e], [w - e * 1.4, y], [w - a * 0.9 - e * 0.4, y + a - e], [-w + e, y + a - e]]; return der ? q : q.map(([s, v]): P2 => [-s, v]).reverse(); }; for (const s of [-w * 0.6, w * 0.6]) { const [px, , pz] = P.en(s, 0, 0); palo(px, pz, y + a * 0.8 - suelo(px, pz)); } chapa(P, f(0), borde); m.con(MAT.plastico, () => poli(P, f(0.025), 0.055, c)); if (t) texto(P, t, -0.08 * k, y - 0.09, 0.18, 0.06, NEGRO); };
  flecha(94.8, 154.6, 0.35, -0.94, 1.1, 0.72, 0.2, true, BLANCO, NEGRO, 'PALO'); flecha(110.6, 93, 0.62, -0.78, 1.1, 0.72, 0.2, true, BLANCO, NEGRO, 'PALO');
  flecha(-64, -82.6, 0.86, 0.5, 1.5, 0.62, 0.17, true, '#b98a95', BLANCO, ''); flecha(283.8, -159.4, -0.55, 0.83, 1.5, 0.75, 0.2, true, '#b98a95', BLANCO, '');
  { // Poste de senderos: tablón con mapa y tablilla naranja.
    const x = -65.2, z = -80.6, P = mira(x, z, 0.95, 0.32), y = suelo(x, z); m.con(MAT.madera, () => P.caja(m, -0.06, 0.06, y - 0.3, y + 2.35, -0.06, 0.06, '#7a4a30')); m.con(MAT.plastico, () => { P.caja(m, -0.24, 0.24, y + 1.15, y + 1.85, 0.06, 0.09, '#8a6a3a'); P.plano(m, -0.21, 0.21, y + 1.18, y + 1.82, 0.094, '#cdbf6a'); P.caja(m, -0.08, 0.5, y + 2.05, y + 2.23, 0.06, 0.08, '#e29a35'); P.caja(m, -0.1, 0.1, y + 0.9, y + 1.08, 0.06, 0.07, '#e9dfd6'); }); tope(x, z); }
  { // Poste con las dos placas del cruce de calle Nueva.
    const x = 5.1, z = 165.3, y = suelo(x, z), P = mira(x, z, -0.6, -0.8); palo(x, z, 2.55); for (const s of [-1, 1]) caja(P, s > 0 ? 0.04 : -0.6, s > 0 ? 0.6 : -0.04, y + 2.2, y + 2.45, -0.015, 0.015, AZUL, MAT.plastico); }
  { // Panel de obra pública: fondo claro con la franja de banderas; el texto no se lee en las fotos.
    const x = 82.6, z = 184.6, P = mira(x, z, 0.28, -0.96), y = suelo(x, z) + 1.6; for (const s of [-0.75, 0.75]) { const [a, , b] = P.en(s, 0, 0); palo(a, b, y + 1.2 - suelo(a, b), 0.08); } m.con(MAT.metal, () => P.caja(m, -1, 1, y, y + 1.4, 0.04, 0.07, '#dcdfdc')); m.con(MAT.plastico, () => { P.plano(m, -0.5, 0.05, y + 1.02, y + 1.36, 0.075, '#23408f'); for (let k = 0; k < 9; k++) P.plano(m, 0.2, 0.75, y + 1.02 + k * 0.038, y + 1.02 + (k + 1) * 0.038, 0.075, k % 2 ? '#c2262d' : '#e8b52e'); for (const h of [0.8, 0.62, 0.44]) P.plano(m, -0.85, 0.6, y + h, y + h + 0.05, 0.075, '#8b918f'); }); }
  { const [x, z] = [82.7, 164], y = suelo(x, z); m.con(MAT.metal, () => torno(x, y, z, [[0.14, -0.1], [0.14, 0.08], [0.09, 0.12], [0.09, 0.62], [0.13, 0.66], [0.11, 0.78], [0.001, 0.84]], '#b5573c', 10)); tope(x, z, 0.12); } // boca de riego

  // ---- guardarraíl del lado este de la A-2206 ----
  { const C = d.calles.find((c) => c.id === 211968005); if (C) { const l: P2[] = []; for (let k = 0; k < C.p.length; k += 3) if (C.p[k + 2] < 200 && C.p[k + 2] > -95) l.push([C.p[k], C.p[k + 2]]); if (l.length > 1 && l[0][1] < l[l.length - 1][1]) l.reverse();
    const q: { p: P2; n: P2 }[] = []; for (let k = 0; k + 1 < l.length; k++) { const [a, b] = [l[k], l[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 4)), u: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; for (let i = 0; i < n; i++) { const x = a[0] + (u[0] * L * i) / n, z = a[1] + (u[1] * L * i) / n, o = C.ancho / 2 + 0.9; if (z < 160 && z > -52) q.push({ p: [x - u[1] * o, z + u[0] * o], n: [u[1], -u[0]] }); } }
    const y = q.map(({ p }) => suelo(...p)); m.con(MAT.metal, () => { for (let k = 0; k < q.length; k++) { const { p, n } = q[k], e = (j: number, v: number, h: number): V3 => [q[j].p[0] + q[j].n[0] * v, y[j] + h, q[j].p[1] + q[j].n[1] * v], P = mira(p[0], p[1], ...n); P.caja(m, -0.05, 0.05, y[k] - 0.4, y[k] + 0.68, -0.12, -0.02, '#8f9598', false);
      if (k + 1 < q.length) { const S: [number, number][] = [[0.42, 0], [0.5, 0.08], [0.57, 0], [0.64, 0.08], [0.73, 0]]; for (let i = 0; i < 4; i++) { const [h0, v0] = S[i], [h1, v1] = S[i + 1]; m.quad(e(k, v0, h0), e(k + 1, v0, h0), e(k + 1, v1, h1), e(k, v1, h1), '#b3b8ba', [n[0], (v0 - v1) * 6, n[1]]); } m.quad(e(k, -0.01, 0.42), e(k + 1, -0.01, 0.42), e(k + 1, -0.01, 0.73), e(k, -0.01, 0.73), '#a3a8aa', [-n[0], 0, -n[1]]); segs.push([...p, ...q[k + 1].p]); } } }); } }
}

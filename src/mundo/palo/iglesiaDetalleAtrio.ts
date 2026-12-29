/** Atrio de San Martín de Palo: enlosado irregular, umbral de la torre, muros y camino alto.
 *  Referencias: foto libre de 2010, foto del Catastro de 2015 y vuelos PNOA. */
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { hojas } from '../piezas';
import { al, ARRIBA, type P2, tono } from '../obra';
import { alturaTerreno, dentro, registrarSuelo, type Datos } from '../../datos';
import { tapia, Y0 } from './iglesia';
import { EXPLANADA, suelos } from './iglesiaEntorno';

/** Losas de forma libre (celdas de Voronoi) recortadas al contorno, con la junta clara a la vista. */
function enlosado(d: Malla, borde: P2[], y: number, tam: number, cs: string[], fuera: (x: number, z: number) => boolean) {
  const X = borde.map((p) => p[0]), Z = borde.map((p) => p[1]), q = borde.flat(), i0 = Math.floor(Math.min(...X) / tam), i1 = Math.ceil(Math.max(...X) / tam), j0 = Math.floor(Math.min(...Z) / tam), j1 = Math.ceil(Math.max(...Z) / tam);
  const sit = (i: number, j: number): P2 => [(i + 0.1 + 0.8 * al(i * 7.1 + j * 13.3)) * tam, (j + 0.1 + 0.8 * al(i * 3.7 + j * 17.9)) * tam];
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const c = sit(i, j); if (!dentro(c[0], c[1], q) || fuera(c[0], c[1])) continue;
    let r: P2[] = [[c[0] - 1, c[1] - 1], [c[0] + 1, c[1] - 1], [c[0] + 1, c[1] + 1], [c[0] - 1, c[1] + 1]];
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { if (!a && !b) continue; const o = sit(i + a, j + b), dx = o[0] - c[0], dz = o[1] - c[1], l = Math.hypot(dx, dz), k = l / 2 - 0.012 - 0.012 * al(i * 3 + a + j * 5 + b), f = (p: P2) => ((p[0] - c[0]) * dx + (p[1] - c[1]) * dz) / l - k, s: P2[] = []; r.forEach((p, t) => { const w = r[(t + 1) % r.length], u = f(p), v = f(w); if (u <= 0) s.push(p); if (u < 0 !== v < 0) { const e = u / (u - v); s.push([p[0] + (w[0] - p[0]) * e, p[1] + (w[1] - p[1]) * e]); } }); r = s; if (r.length < 3) break; }
    if (r.length < 3 || r.some((p) => !dentro(p[0], p[1], q) || fuera(p[0], p[1]))) continue;
    const col = tono(cs[Math.floor(al(i * 5.9 + j * 11.1) * cs.length)], al(i * 2.3 + j), 0.09), h = y + 0.01 + 0.006 * al(i * 4.7 + j * 9.3), C: V3 = [c[0], h, c[1]];
    r.forEach((p, t) => { const w = r[(t + 1) % r.length]; d.tri(C, [p[0], h - 0.004, p[1]], [w[0], h - 0.004, w[1]], col, ARRIBA); });
  }
}

/** Camino alto entre el atrio y la entrada del cementerio, por fuera del jardín: peldaños anchos y bajos de hormigón, en abanico en las curvas, y rampa al final.
 *  Trazado: vuelo PNOA. Peldaños: foto del blog «Historias de Palo» tomada desde el cementerio. DEDUCIDO: el enlace con el atrio (en el vuelo hay hierba) y el número de peldaños. */
const EJE: P2[] = [[-93.6, 35.2], [-97.2, 36.9], [-99.4, 38], [-100.3, 40], [-101.4, 42], [-104, 42.9], [-108, 43], [-113, 42.7], [-117.5, 42.8], [-120.3, 42.6], [-121.1, 40.6], [-122, 37], [-124, 33.9], [-127.4, 31.7], [-131.8, 29.2], [-133.5, 28.09]];
const ANCHO = 2.3, HUELLA = 0.16, PASO = 0.1;
type Corte = { p: P2; n: P2; h: number; t: number; k: number; b: number };
let CORTES: Corte[] = [];
/** Cota del camino en el corte `c`, a `v` metros del eje: peldaño a nivel, o rampa que se ladea con la cuesta (t = 1). */
const cotaCamino = (terreno: (x: number, z: number) => number, c: Corte, v: number) => c.h * (1 - c.t) + (c.t ? (Math.max(terreno(c.p[0] + c.n[0] * v, c.p[1] + c.n[1] * v), terreno(...c.p) - 0.04) + (c.p[0] < -131.4 ? 0.06 : 0.1)) * c.t : 0);
/** Se registra antes que nada: el camino se pisa tal como se ve. */
export function sueloCaminoAlto(d: Datos) {
  const T = (x: number, z: number) => alturaTerreno(d, x, z); let e = EJE;
  for (let r = 0; r < 3; r++) e = [e[0], ...e.slice(0, -1).flatMap((a, k): P2[] => { const b = e[k + 1]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; }), e[e.length - 1]];
  const q: P2[] = []; let resto = 0;
  for (let k = 0; k + 1 < e.length; k++) { const [a, b] = [e[k], e[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = resto; for (; s < L; s += PASO) q.push([a[0] + ((b[0] - a[0]) * s) / L, a[1] + ((b[1] - a[1]) * s) / L]); resto = s - L; }
  const borde = EXPLANADA.flat(), i0 = Math.max(0, q.findIndex((p) => !dentro(p[0], p[1], borde))), c = q.map((p, k, l): Corte => { const a = l[Math.max(0, k - 4)], b = l[Math.min(l.length - 1, k + 4)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { p, n: [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], h: 0, t: 0, k: 0, b: 0 }; });
  // El terreno más alto de cada corte, alisado: ningún peldaño queda por debajo de la hierba.
  const alto = c.map(({ p, n }) => Math.max(...[-1, -0.5, 0, 0.5, 1].map((v) => T(p[0] + (n[0] * v * ANCHO) / 2, p[1] + (n[1] * v * ANCHO) / 2)))), liso = alto.map((_, k) => { let s = 0, w = 0; for (let j = Math.max(0, k - 8); j <= Math.min(alto.length - 1, k + 8); j++) { s += alto[j]; w++; } return Math.max(s / w, alto[k] - 0.02) + 0.04; });
  let h = Y0 - 0.012, k = 0, u = 0; const fin = c.findIndex((v) => v.p[0] < -124.6);
  c.forEach((v, i) => { if (i > i0 - 7 && i - u >= 3 && liso[Math.min(i + 3, liso.length - 1)] > h) { h += HUELLA; k++; u = i; } else if (i > i0 + 2 && i - u >= 4 && liso[i] < h - HUELLA) { h -= HUELLA; k++; u = i; } v.h = h; v.k = k; v.b = Math.min(h, liso[i]) - 0.2; const s = (i - fin) * PASO + 2.4; v.t = i > fin ? 1 : s > 0 ? s / 2.4 : 0; });
  CORTES = c;
  const X = c.map((v) => v.p[0]), Z = c.map((v) => v.p[1]), cerca = (x: number, z: number): [Corte, number] | null => { let m = 9, r: Corte | null = null; for (const v of c) { const l = Math.hypot(x - v.p[0], z - v.p[1]); if (l < m) { m = l; r = v; } } if (!r || m > ANCHO / 2 + 0.02) return null; const w = (x - r.p[0]) * r.n[0] + (z - r.p[1]) * r.n[1]; return Math.hypot(m, 0) - Math.abs(w) > 0.12 ? null : [r, w]; };
  registrarSuelo(d, { x0: Math.min(...X) - 1.4, x1: Math.max(...X) + 1.4, z0: Math.min(...Z) - 1.4, z1: Math.max(...Z) + 1.4, dentro: (x, z) => !!cerca(x, z), y: (x, z) => { const r = cerca(x, z)!; return cotaCamino(T, ...r); } }, true);
  terreno = T;
  // El tronco que caía en medio del paso (centro de la copa en el vuelo) se aparta al borde, por su mismo lado.
  for (const a of d.arboles ?? []) for (const v of c) { const x = a[0] - v.p[0], z = a[1] - v.p[1]; if (Math.hypot(x, z) < 1.75) { const l = Math.sign(x * v.n[0] + z * v.n[1]) || 1; a[0] = +(v.p[0] + v.n[0] * l * 3.1).toFixed(1); a[1] = +(v.p[1] + v.n[1] * l * 3.1).toFixed(1); } }
}
let terreno: (x: number, z: number) => number = () => 0;
function caminoAlto(m: Malla) {
  const GRIS = '#8f8c84', CANTO = '#5d5a54', c = CORTES, w = ANCHO / 2, e = (v: Corte, s: number, dy = 0): V3 => { const x = v.p[0] + v.n[0] * s, z = v.p[1] + v.n[1] * s; return [x, cotaCamino(terreno, v, s) + dy, z]; };
  // Los peldaños se parten donde cambia la cota y, los largos, cada metro y medio.
  const tr: [number, number][] = []; let a = 0;
  for (let i = 1; i < c.length; i++) if (c[i].k !== c[a].k || i - a >= (c[i].t ? 4 : 5) || i === c.length - 1) { tr.push([a, i]); a = i; }
  tr.forEach(([i, j]) => {
    const A = c[i], B: Corte = { ...c[j], h: A.h }, col = tono(GRIS, al(A.k * 3.3 + 1), 0.12), av: V3 = [B.p[0] - A.p[0], 0, B.p[1] - A.p[1]];
    m.con(MAT.hormigon, () => {
      m.quad(e(A, w), e(B, w), e(B, -w), e(A, -w), col, ARRIBA);
      for (const s of [w, -w]) m.quad(e(A, s, -0.4), e(B, s, -0.4), e(B, s), e(A, s), tono(CANTO, al(A.k + s), 0.1), [A.n[0] * s, 0, A.n[1] * s]);
      // Tabica oscura y filo del peldaño, en el lado que da a la bajada.
      const N = c[j]; if (N.k !== A.k && Math.abs(N.h - A.h) > 0.01 && N.t < 1) {
        const sube = N.h > A.h, D: Corte = { ...N, h: Math.max(N.h, A.h) }, F: Corte = { ...N, h: Math.min(N.h, A.h) }, g = sube ? -1 : 1, dir: V3 = [av[0] * g, 0, av[2] * g];
        m.quad(e(F, w, -0.05), e(F, -w, -0.05), e(D, -w), e(D, w), CANTO, dir);
        const l = Math.hypot(av[0], av[2]), f = (s: number): V3 => { const q = e(D, s, 0.004); return [q[0] - (av[0] / l) * 0.05 * g, q[1], q[2] - (av[2] / l) * 0.05 * g]; }; m.quad(e(D, w, 0.004), e(D, -w, 0.004), f(-w), f(w), '#74716a', ARRIBA);
      }
    });
  });
  // Ribazo de tierra: del canto del peldaño a la cuesta, para que ningún lado quede al aire.
  m.con(MAT.tierra, () => { for (const s of [1, -1]) { let ant: V3[] | null = null; for (let i = 0; i < c.length; i += 4) {
    const v = c[i], y = v.b * (1 - v.t) + (cotaCamino(terreno, v, s * w) - 0.1) * v.t; let r = 0.12; const en = (q: number): P2 => [v.p[0] + v.n[0] * s * (w + q), v.p[1] + v.n[1] * s * (w + q)]; while (r < 2.2 && y - r * 0.75 > terreno(...en(r)) - 0.03) r += 0.08;
    const [x, z] = en(r), [x0, z0] = en(-0.05), f: V3[] = [[x0, y, z0], [x, Math.min(y, terreno(x, z) - 0.04), z]]; if (ant) m.quad(ant[0], f[0], f[1], ant[1], tono('#86844f', al(i * 1.7 + s), 0.1), ARRIBA); ant = f;
  } } });
}

export function mallaAtrioIglesia(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [], { losa } = suelos(m, suelo), PIEDRA = '#aca08a';
  losa(EXPLANADA, Y0, '#b6ad9d', MAT.hormigon, 1.4, 3);
  d.con(MAT.piedra, () => enlosado(d, EXPLANADA, Y0, 0.4, ['#a49a8c', '#9c9386', '#a99e8e', '#99948a', '#a69a8a', '#968f84'], (x) => x < -106.98));
  // Escalón de piedra al pie de la torre, junto al pórtico (se ve en las dos fotos).
  m.con(MAT.piedra, () => { for (let k = 0; k < 8; k++) { const z0 = 24.05 + k * 0.72, z1 = z0 + 0.7, x = -106.66 + 0.03 * al(k * 3.1), c = tono('#9c9588', al(k * 2.3), 0.12), h = Y0 + 0.13 + 0.015 * al(k * 7); m.quad([-107.05, h, z0], [x, h, z0], [x, h, z1], [-107.05, h, z1], c, ARRIBA); m.quad([x, Y0 - 0.1, z0], [x, Y0 - 0.1, z1], [x, h, z1], [x, h, z0], c, [1, 0, 0]); for (const [z, s] of [[z0, -1], [z1, 1]]) m.quad([-107.05, Y0, z], [x, Y0, z], [x, h, z], [-107.05, h, z], c, [0, 0, s]); } });
  // Hierba al pie del machón de la esquina, como en 2010.
  d.con(MAT.hoja, () => { for (const [x, z, r] of [[-104.0, 24.1, 0.15], [-103.72, 24.24, 0.12], [-103.28, 24.24, 0.09]]) hojas(d, 60, x, 0.028, ['#8f9a5a', '#a9a56e', '#75894a'], (p, q) => { const t = p * 6.283, k = Math.sqrt(q); return { p: [x + Math.cos(t) * r * k * 1.4, Y0 + 0.02 + r * (1 - k) * 1.3, z + Math.sin(t) * r * k * 0.7], n: [Math.cos(t), 0.6, Math.sin(t)] }; }); });
  // Muro de contención que sale de la esquina de la torre y sujeta el jardín, y muretes de los bordes.
  tapia(m, seg, [-107.05, 29.9], [-103.7, 31], [Y0 - 0.6, Y0 - 0.6], [23.25, 23.1], 0.45, 2, PIEDRA);
  tapia(m, seg, [-103.7, 31], [-98.7, 30.7], [Y0 - 0.6, Y0 - 0.6], [Y0 + 0.35, Y0 + 0.3], 0.4, 2, PIEDRA);
  tapia(m, seg, [-107.6, 13.1], [-101.4, 13.3], [Y0 - 1, Y0 - 1], [Y0 + 0.5, Y0 + 0.5], 0.4, 2, PIEDRA);
  caminoAlto(m);
  return seg;
}

/** Atrio de San Martín de Palo: enlosado irregular, umbral de la torre, muros y camino alto.
 *  Referencias: foto libre de 2010, foto del Catastro de 2015 y vuelos PNOA. */
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { hojas } from '../piezas';
import { al, ARRIBA, type P2, tono } from '../obra';
import { dentro } from '../../datos';
import { tapia, Y0 } from './iglesia';
import { EXPLANADA, LOSA, suelos } from './iglesiaEntorno';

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

export function mallaAtrioIglesia(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [], { losa, camino } = suelos(m, suelo), PIEDRA = '#aca08a';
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
  // Camino alto: rodea el jardín y sube por escalones largos hasta el cementerio viejo (foto aérea).
  camino([[-121.2, 28.7], [-113, 31.4], [-107.6, 32.2], [-103.4, 34.6], [-101.4, 37.6], [-102.8, 40.2], [-106.5, 41.2], [-113, 41.4], [-118.4, 40.8]], 2.1, 0.75, LOSA, MAT.losa);
  camino([[-117.9, 40.9], [-121.4, 39.4], [-122, 35.2]], 2.2, 0.7, LOSA, MAT.losa);
  return seg;
}

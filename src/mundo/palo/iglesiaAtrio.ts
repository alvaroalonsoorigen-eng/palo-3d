/** Atrio de San Martín de Palo: explanada, muros y camino alto. Lo lleva palo-iglesia-2. */
import { MAT, type Malla } from '../malla';
import type { Segmento } from '../edificios';
import { tapia, Y0 } from './iglesia';
import { EXPLANADA, LOSA, suelos } from './iglesiaEntorno';

export function mallaAtrioIglesia(m: Malla, _d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [], { losa, camino } = suelos(m, suelo), PIEDRA = '#b3a183';
  // ==================== explanada ====================
  losa(EXPLANADA, Y0, LOSA, MAT.losa, 1.4, 3);
  // Muro de contención que sale de la esquina de la torre y sujeta el jardín, y murete de piedra del borde norte.
  tapia(m, seg, [-107.05, 29.9], [-103.7, 31], [Y0 - 0.6, Y0 - 0.6], [23.25, 23.1], 0.45, 2, PIEDRA);
  tapia(m, seg, [-103.7, 31], [-98.7, 30.7], [Y0 - 0.6, Y0 - 0.6], [Y0 + 0.35, Y0 + 0.3], 0.4, 2, PIEDRA);
  tapia(m, seg, [-107.6, 13.1], [-101.4, 13.3], [Y0 - 1, Y0 - 1], [Y0 + 0.5, Y0 + 0.5], 0.4, 2, PIEDRA);
  // Camino alto: rodea el jardín y sube por escalones largos hasta el cementerio viejo (foto aérea).
  camino([[-121.2, 28.7], [-113, 31.4], [-107.6, 32.2], [-103.4, 34.6], [-101.4, 37.6], [-102.8, 40.2], [-106.5, 41.2], [-113, 41.4], [-118.4, 40.8]], 2.1, 0.75, LOSA, MAT.losa);
  camino([[-117.9, 40.9], [-121.4, 39.4], [-122, 35.2]], 2.2, 0.7, LOSA, MAT.losa);

  return seg;
}

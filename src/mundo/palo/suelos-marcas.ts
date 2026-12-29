/** Marcas viales del cruce de la A-2206 con el acceso a Palo: isleta, STOP pintado, líneas de detención y carril de espera.
 *  Leídas en la ortofoto del IGN y vistas en Street View (abril de 2025). */
import { MAT } from '../malla';
import type { Piezas, P2 } from '../detalles';

const LETRAS: Record<string, P2[][]> = { S: [[[1, 0.85], [0.8, 1], [0.2, 1], [0, 0.85], [0, 0.65], [0.2, 0.52], [0.8, 0.48], [1, 0.35], [1, 0.15], [0.8, 0], [0.2, 0], [0, 0.15]]], T: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]], O: [[[0.25, 0], [0.75, 0], [1, 0.2], [1, 0.8], [0.75, 1], [0.25, 1], [0, 0.8], [0, 0.2], [0.25, 0]]], P: [[[0, 0], [0, 1], [0.75, 1], [1, 0.88], [1, 0.6], [0.75, 0.48], [0, 0.48]]] };
export function mallaMarcas(K: Piezas) {
  const linea = (l: P2[], w: number) => K.cinta(l, w, 0.2, MAT.enfoscado, '#d9d6cc', 0.8, 0.03);
  /** STOP centrado en (x, z), leído por quien circula hacia (ux, uz). */
  const stop = (x: number, z: number, ux: number, uz: number, ancho = 2.6, alto = 2.4) => [...'STOP'].forEach((c, i) => { const w = ancho / 4; for (const t of LETRAS[c]) linea(t.map(([a, b]): P2 => { const r = -ancho / 2 + (i + a * 0.74) * w, h = (b - 0.5) * alto; return [x - uz * r + ux * h, z + ux * r + uz * h]; }), 0.14); });
  linea([[84.6, 173.2], [93, 173.4], [92, 179], [84.6, 173.2]], 0.3); for (let k = 1; k < 5; k++) linea([[85.6 + k * 1.5, 173.5], [86.2 + k * 1.35, 174.2 + k * 0.85]], 0.35); // isleta rayada
  linea([[92, 179.2], [89, 183.4]], 0.4); stop(88.9, 179.3, 0.6, 0.8);
  linea([[101.9, 171.8], [99, 175.8]], 0.4); stop(101.6, 176.6, -0.25, -0.97);
  linea([[99, 176], [98.2, 184], [97.2, 194], [95.8, 204]], 0.25); linea([[99.2, 176.5], [100.2, 184], [99.4, 192], [97.4, 201]], 0.25); // cuña del carril de espera
  for (let z = 180; z < 197; z += 2.2) linea([[98.7 - (z - 180) * 0.09, z], [99.9 - Math.max(0, z - 184) * 0.12, z + 0.9]], 0.4);
}

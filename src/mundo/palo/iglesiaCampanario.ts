/** Campanario de San Martín de Palo por dentro: cámara, dovelas, campana, yugo y barra. Lo lleva palo-iglesia-2.
 *  Los huecos (ho) repiten los de la torre en iglesia.ts: si cambian, cambian en los dos. */
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { al, ARRIBA, arco, cuadro, HIERRO, LABRADA, type P2, Plano, tono, torno, tubo, vano } from '../obra';

import { PIEDRA_B, PIEDRA_O, BRONCE } from './iglesia';

export function mallaCampanarioIglesia(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [], piedra = (P: Plano, borde: P2[], huecos: P2[][], c: string, fondo = 0) => P.con(m, 49, () => P.pano(m, borde, huecos, 0, c, fondo)), v3 = (p: P2, y: number): V3 => [p[0], y, p[1]];
  const pl = (a: P2, b: P2) => new Plano(a, b, 0, Math.min(suelo(...a), suelo(...b)));
  const X0 = -112.8, X1 = -107.05, Z0 = 24, Z1 = 30, C2 = 36.2, C3 = 40.7;
  const lado = (g: number): [P2, P2, P2, P2] => [[X0 + g, Z0 + g], [X0 + g, Z1 - g], [X1 - g, Z1 - g], [X1 - g, Z0 + g]];
  type Cara = 'W' | 'S' | 'E' | 'N';
  const CARAS: Cara[] = ['W', 'S', 'E', 'N'], [NO, SO, SE, NE] = lado(0.06), K = { W: pl(NO, SO), S: pl(SO, SE), E: pl(SE, NE), N: pl(NE, NO) };
  {
    const G = 0.95, ho: Partial<Record<Cara, P2[][]>> = { E: [vano(1.72, 1.35, 36.78, 40.42), vano(4.15, 1.35, 36.78, 40.42)], S: [vano(1.82, 1.15, 36.78, 40.3), vano(3.9, 1.15, 36.78, 40.3)], W: [vano(3.04, 1.03, 36.72, 39.5)] };
    {
      const [no, so, se, ne] = lado(0.06 + G), I = { W: pl(so, no), S: pl(se, so), E: pl(ne, se), N: pl(no, ne) };
      for (const k of CARAS) piedra(I[k], cuadro(0, I[k].L, C2, C3), (ho[k] ?? []).map((q) => q.map(([s, h]): P2 => [I[k].L + G - s, h])), '#8f8069');
      m.con(MAT.piedra, () => { m.quad(v3(no, 36.4), v3(so, 36.4), v3(se, 36.4), v3(ne, 36.4), '#7d705c', ARRIBA); m.quad(v3(no, C3 - 0.1), v3(so, C3 - 0.1), v3(se, C3 - 0.1), v3(ne, C3 - 0.1), '#7d705c', [0, -1, 0]); });
    }
    // Dovelas de los arcos, una a una.
    const dovelas = (P: Plano, s: number, w: number, clave: number, c: string) => P.con(m, LABRADA, () => { const n = 13; for (let k = 0; k < n; k++) P.moldura(m, arco(s, clave - w / 2, w / 2, (Math.PI * (k + 1)) / n - 0.018, (Math.PI * k) / n + 0.018, 2), [[0, 0], [0.012, 0], [0.012, 0.27 + 0.05 * al(k + s)], [0, 0.3]], tono(c, al(k * 4.7 + s), 0.18)); });
    for (const s of [1.72, 4.15]) dovelas(K.E, s, 1.35, 40.42, PIEDRA_B);
    for (const s of [1.82, 3.9]) dovelas(K.S, s, 1.15, 40.3, PIEDRA_B);
    dovelas(K.W, 3.04, 1.03, 39.5, PIEDRA_O);
    // Campana del hueco sur de la cara este, con su yugo y sus tirantes; barra de hierro en el otro hueco.
    {
      const Q = K.E, c = Q.en(1.72, 0, -0.42);
      m.con(MAT.metal, () => { torno(m, [c[0], 37.3, c[2]], [[0.44, 0], [0.45, 0.04], [0.37, 0.16], [0.31, 0.36], [0.28, 0.6], [0.26, 0.76], [0.18, 0.85], [0.03, 0.89]], 20, BRONCE); torno(m, [c[0], 37.3, c[2]], [[0.44, 0], [0.42, 0.01]], 20, BRONCE); });
      d.con(MAT.metal, () => { torno(d, [c[0], 37.18, c[2]], [[0.005, 0], [0.05, 0.05], [0.02, 0.14], [0.012, 0.8]], 8, HIERRO); for (const [y, r] of [[37.42, 0.4], [37.98, 0.292]]) torno(d, [c[0], y, c[2]], [[r - 0.01, 0], [r + 0.004, 0.012], [r - 0.012, 0.025]], 20, '#5b6957'); });
      m.con(MAT.piedra, () => { const y = (a: number, h0: number, h1: number, g: number) => Q.caja(m, 1.72 - a, 1.72 + a, h0, h1, -0.42 - g, -0.42 + g, '#a39a8b', 0.03); y(0.6, 38.2, 38.5, 0.17); y(0.36, 38.5, 39.0, 0.15); y(0.28, 39.0, 39.5, 0.14); });
      d.con(MAT.metal, () => { for (const s of [-0.2, -0.1, 0, 0.1, 0.2]) tubo(d, [Q.en(1.72 + s * 0.5, 38.1, -0.24), Q.en(1.72 + s, 39.52, -0.25)], 0.013, '#4a2f25', 5); tubo(d, [Q.en(1.44, 39.53, -0.25), Q.en(2, 39.53, -0.25)], 0.016, '#4a2f25', 5); });
      m.con(MAT.metal, () => tubo(m, [Q.en(3.47, 38.02, -0.35), Q.en(4.83, 38.02, -0.35)], 0.028, '#8d8a84', 6));
    }
  }
  return seg;
}

/** Calle La Iglesia, número 10 (2994401BG7829S): muro del jardín y entrada cubierta.
 *  Referencias: foto del Catastro y vuelos PNOA de 2018 y 2024. La entrada va 1 m más adentro que en el vuelo para no pisar la calzada. */
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { al, ARRIBA, obra, type P2, Plano, tono, tubo } from '../obra';
import { tapia } from './iglesia';

const PIEDRA = '#8f8a80', FORJA = '#4a4d50', CHAPA = '#a9adaf', URALITA = '#a7a8a4';
export function mallaCalleIglesia(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [], O = obra(m, d), A: P2 = [-75.8, 4.7], B: P2 = [-72.4, 2.6];
  // Muro de mampostería del jardín, con la coronación más o menos a nivel.
  const w: P2[] = [[-84.3, 3.2], [-81, 3.8], [-78, 4.3], A], alto = [1.5, 1.9, 2.1, 2.2];
  for (let k = 0; k + 1 < w.length; k++) { const y = [suelo(...w[k]), suelo(...w[k + 1])] as [number, number]; tapia(m, seg, w[k], w[k + 1], [y[0] - 0.8, y[1] - 0.8], [y[0] + alto[k], y[1] + alto[k + 1]], 0.45, 2, PIEDRA); }
  // Entrada: machón ancho con el buzón, machón estrecho, dos hojas de forja sobre chapa y cubierta de placa ondulada.
  const g = Math.min(suelo(...A), suelo(...B)), P = new Plano(A, B, g, g), L = P.L, H = 2.25, e = (s: number, v = 0): P2 => { const q = P.en(s, 0, v); return [q[0], q[2]]; }, a = 1.0, b = L - 0.35;
  tapia(m, seg, e(0), e(a), [g - 0.8, g - 0.8], [g + H, g + H], 0.45, 2, PIEDRA); tapia(m, seg, e(b), e(L), [g - 0.8, g - 0.8], [g + H, g + H], 0.45, 2, PIEDRA);
  m.con(MAT.metal, () => P.caja(m, 0.3, 0.58, 1.45, 1.75, 0.2, 0.25, '#8a8f8c', 0.01));
  for (const s of [a - 0.12, b + 0.14]) O.farolPared(P, s, 1.75, 0.55);
  m.con(MAT.metal, () => { const c = (a + b) / 2; for (const [s0, s1] of [[a + 0.02, c - 0.01], [c + 0.01, b - 0.02]]) { P.caja(m, s0, s1, 0.06, 0.6, -0.02, 0.02, CHAPA, 0.01); for (const s of [s0 + 0.02, s1 - 0.02]) tubo(m, [P.en(s, 0.06, 0), P.en(s, 1.6, 0)], 0.022, FORJA, 4); for (const h of [0.62, 1.05, 1.5]) tubo(m, [P.en(s0, h, 0), P.en(s1, h, 0)], 0.014, FORJA, 4); const N = 7; for (let k = 1; k < N; k++) { const s = s0 + ((s1 - s0) * k) / N; tubo(m, [P.en(s, 0.6, 0), P.en(s, 1.5 + 0.12 * Math.sin((k / N) * Math.PI), 0)], 0.008, FORJA, 4); } } });
  // Cubierta: vigueta y placa con su onda.
  m.con(MAT.madera, () => { for (const v of [0.35, -1.3]) P.caja(m, -0.1, L + 0.1, H - 0.02 - (v < 0 ? 0 : 0.0), H + 0.1, v - 0.06, v + 0.06, '#6d543d', 0.01); });
  m.con(MAT.hormigon, () => { const N = Math.round((L + 0.5) / 0.09), y = (v: number, o: number) => H + 0.13 + o + (0.55 - v) * 0.1, on = (k: number) => (k % 2 ? 0.035 : 0); for (let k = 0; k < N; k++) { const s0 = -0.25 + ((L + 0.5) * k) / N, s1 = -0.25 + ((L + 0.5) * (k + 1)) / N, c = tono(URALITA, al(Math.floor(k / 8) * 2.3), 0.1), q = (s: number, v: number, o: number): V3 => P.en(s, y(v, o), v); m.quad(q(s0, 0.55, on(k)), q(s1, 0.55, on(k + 1)), q(s1, -1.5, on(k + 1)), q(s0, -1.5, on(k)), c, ARRIBA); m.quad(q(s0, 0.55, on(k) - 0.012), q(s1, 0.55, on(k + 1) - 0.012), q(s1, -1.5, on(k + 1) - 0.012), q(s0, -1.5, on(k) - 0.012), '#8b8c88', [0, -1, 0]); m.quad(q(s0, 0.55, on(k) - 0.012), q(s1, 0.55, on(k + 1) - 0.012), q(s1, 0.55, on(k + 1)), q(s0, 0.55, on(k)), c, P.n); } });
  for (const s of [0.1, L - 0.1]) tapia(m, seg, e(s, -1.2), e(s, -1.45), [g - 0.5, g - 0.5], [g + H, g + H], 0.25, 2, PIEDRA);
  const p = e(a), q = e(b); seg.push([p[0], p[1], q[0], q[1]]);
  return seg;
}

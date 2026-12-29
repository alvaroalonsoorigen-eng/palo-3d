/** Cantería de la torre de San Martín de Palo: esquinas de sillar grande, impostas de laja rota y losas del antepecho (foto libre de 2010 y foto del Catastro de 2015). */
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { hojas } from '../piezas';
import { al, LABRADA, type P2, Plano, tono } from '../obra';

const LIQUEN = '#4a463f', LAJA = '#4f4a42';
export function mallaPiedraIglesia(m: Malla, d: Malla): Segmento[] {
  const X0 = -112.8, X1 = -107.05, Z0 = 24, Z1 = 30, C1 = 32.35, C2 = 36.2, C3 = 40.7, TOP = 43.05;
  const caras = (g: number) => { const no: P2 = [X0 + g, Z0 + g], so: P2 = [X0 + g, Z1 - g], se: P2 = [X1 - g, Z1 - g], ne: P2 = [X1 - g, Z0 + g]; return ([[no, so], [so, se], [se, ne], [ne, no]] as [P2, P2][]).map(([a, b]) => new Plano(a, b, 0, 21)); };
  // Sillares de esquina a soga y tizón: la cara larga alterna de un lado al otro.
  for (const [y0, y1, g, cs] of [[22, C1 - 0.12, 0, ['#917d5c', '#857253', '#99845f', '#8a7c66']], [C1 + 0.16, C2 - 0.12, 0.03, ['#8b7755', '#806e51', '#937d58', '#857861']], [C2 + 0.16, C3 - 0.12, 0.06, ['#8a7653', '#816e4f', '#927c56', '#82755f']], [C3 + 0.16, TOP - 0.05, 0.09, ['#625b4f', '#575147', '#6b6458']]] as [number, number, number, string[]][]) {
    caras(g).forEach((P, i) => { for (const fin of [0, 1]) { let y = y0, k = 0; const e = (i + fin) % 4; while (y < y1 - 0.1) {
      const h = Math.min(y1 - y, 0.24 + 0.16 * al(k * 3.7 + e * 11 + g * 50)), larga = (k + fin) % 2 === 0, w = (larga ? 0.56 : 0.3) + 0.16 * al(k * 5.9 + e * 7 + fin), a = fin ? P.L - w : 0, b = fin ? P.L : w, c = tono(cs[Math.floor(al(k * 2.9 + e * 5) * cs.length)], al(k * 7.7 + e), 0.2), Y = y;
      P.con(m, LABRADA, () => P.rect(m, a + (fin ? 0.006 : 0), b - (fin ? 0 : 0.006), Y + 0.006, Y + h - 0.006, 0.008, c)); y += h; k++;
    } } });
  }
  // Impostas: lajas sueltas de vuelo desigual, negras de liquen, con algún mordisco.
  for (const [y, g] of [[C1, 0], [C2, 0.03], [C3, 0.06]]) caras(g).forEach((P, i) => P.con(m, LABRADA, () => {
    let s = -0.17, k = 0; while (s < P.L + 0.16) { const w = Math.min(P.L + 0.17 - s, 0.35 + 0.5 * al(k * 4.3 + i * 9 + y)), punta = k === 0 || s + w > P.L + 0.1, r = al(k * 6.1 + i * 3 + y), v = punta ? 0.17 : 0.17 - (r > 0.82 ? 0.09 : 0.035 * r), h = 0.06 + 0.025 * al(k * 2.7 + i), z = y + 0.012 * (al(k * 8.3 + i) - 0.5);
      P.caja(m, s + 0.003, s + w - 0.003, z - 0.03, z + h, -0.02, v, tono(LIQUEN, al(k * 3.9 + i), 0.2), 0.014); s += w; k++; }
    P.moldura(m, [[0, y - 0.1], [P.L, y - 0.1]], [[0, 0], [0.05, 0.02], [0.07, 0.07], [0.07, 0.1]], '#8e8371', { esq0: 1, esq1: 1 });
    P.moldura(m, [[0, y + 0.05], [P.L, y + 0.05]], [[0.13, 0], [0, 0.09]], '#5b554b', { esq0: 1, esq1: 1 });
  }));
  // Losas del borde del antepecho.
  caras(0.09).forEach((P, i) => P.con(m, LABRADA, () => { let s = -0.05, k = 0; while (s < P.L + 0.04) { const w = Math.min(P.L + 0.05 - s, 0.3 + 0.5 * al(k * 3.1 + i * 5)); P.caja(m, s + 0.004, s + w - 0.004, TOP - 0.05, TOP + 0.07 + 0.04 * al(k * 7.3 + i), -0.34, 0.04 + 0.05 * al(k * 5.7 + i), tono(LAJA, al(k * 2.1 + i), 0.22), 0.012); s += w; k++; } }));
  // Matojos secos del antepecho, por el este.
  const E = caras(0.09)[2]; d.con(MAT.hoja, () => { for (const [s, h, r] of [[2.55, 42.05, 0.24], [3.0, 40.95, 0.14], [5.0, 42.6, 0.12]]) { const o = E.en(s, h, 0.12); hojas(d, 90, s, 0.04, ['#a99c74', '#8f8a5c', '#b8ab84'], (p, q) => { const t = p * 6.283, z = q * 2 - 1, k = Math.sqrt(1 - z * z), n: V3 = [Math.cos(t) * k, z, Math.sin(t) * k]; return { p: [o[0] + n[0] * r * 0.6, o[1] + n[1] * r * 0.5, o[2] + n[2] * r * 1.5], n }; }); } });
  return [];
}

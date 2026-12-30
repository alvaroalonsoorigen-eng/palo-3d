/** Piscina del santuario de Bruis: vaso en L, vaso pequeño, playa clara y valla de tela metálica.
 *  Contornos: ortofoto del IGN (1 px = 10 cm). ESTIMADO, sin foto a pie: cota, talud, escalerilla y altura de la valla. */
import { ShapeUtils, Vector2 } from 'three';
import { dentro, registrarSuelo, type Datos } from '../../datos';
import type { Segmento } from '../edificios';
import { MAT, type Malla, type V3 } from '../malla';
import { prisma } from '../piezas';
import { tubo } from '../taller';

type P2 = [number, number];
const ARRIBA: V3 = [0, 1, 0];
const L: P2[] = [[926.9, -296.6], [933.1, -298.4], [935.2, -292.4], [943.3, -295], [943.5, -289], [937.4, -286.7], [937, -285.8], [931, -283.4]], CHICO: P2[] = [[944, -295.6], [949.8, -297.7], [950.9, -295.4], [944.4, -292.6]];
const PLAYA: P2[] = [[925.6, -298.6], [934.6, -301.2], [937, -296.6], [951.2, -299.6], [952.4, -294.6], [945, -290.6], [944.4, -287.6], [929.6, -281.2]];
/** Cota de la playa: media del terreno del IGN en su contorno. */
const Y = -42.86;
/** Recinto nivelado: el relieve lejano es de 50 m y tapaba medio vaso. Se une a la ladera en siete metros. */
export const CAJA_BRUIS = { x0: 915, x1: 963, z0: -311, z1: -272 };
export function conPiscinaBruis(x: number, z: number, y: number): number {
  const B = CAJA_BRUIS; if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) return y;
  let q = 1e9; if (dentro(x, z, PLAYA.flat())) q = 0; else PLAYA.forEach((a, k) => { const b = PLAYA[(k + 1) % PLAYA.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); q = Math.min(q, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); });
  const t = Math.max(0, Math.min(1, (q - 2.8) / 6)), s = t * t * (3 - 2 * t); return (Y - 0.3) * (1 - s) + y * s;
}
export function suelosPiscinaBruis(d: Datos) {
  const q = PLAYA.flat(); registrarSuelo(d, { x0: 925, x1: 953, z0: -302, z1: -281, dentro: (x, z) => dentro(x, z, q), y: () => Y });
}
export function mallaPiscinaBruis(m: Malla, suelo: (x: number, z: number) => number, segs: Segmento[]) {
  const v = (l: P2[]) => l.map((q) => new Vector2(...q)), e = (p: P2, h: number): V3 => [p[0], Y + h, p[1]];
  const todo = [PLAYA, L, CHICO].flat(); m.con(MAT.losa, () => { for (const t of ShapeUtils.triangulateShape(v(PLAYA), [v(L), v(CHICO)])) { const [a, b, c] = t.map((i) => e(todo[i], 0)); m.tri(a, b, c, '#c4b5a4', ARRIBA); } });
  // Canto de la playa hasta el terreno.
  m.con(MAT.hormigon, () => PLAYA.forEach((a, k) => { const b = PLAYA[(k + 1) % PLAYA.length], n: V3 = [(b[1] - a[1]) * -1, 0, b[0] - a[0]], c: V3 = [938 - (a[0] + b[0]) / 2, 0, -292 - (a[1] + b[1]) / 2], s = n[0] * c[0] + n[2] * c[2] > 0 ? -1 : 1; m.quad(e(a, -1.6), e(b, -1.6), e(b, 0), e(a, 0), '#a39d90', [n[0] * s, 0, n[2] * s]); }));
  for (const p of [L, CHICO]) {
    m.con(MAT.agua, () => { for (const t of ShapeUtils.triangulateShape(v(p), [])) { const [a, b, c] = t.map((i) => e(p[i], -0.14)); m.tri(a, b, c, '#5fb9d2', ARRIBA); } });
    const area = p.reduce((s, a, k) => { const b = p[(k + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1;
    p.forEach((a, k) => { const b = p[(k + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: P2 = [u[1] * area, -u[0] * area], o = (q: P2, h: number, f: number, g = 0): V3 => [q[0] + n[0] * f + u[0] * g, Y + h, q[1] + n[1] * f + u[1] * g];
      // Borde blanco por fuera del agua y pared con franja azul claro.
      m.con(MAT.hormigon, () => { m.quad(o(a, 0.05, 0, -0.35), o(b, 0.05, 0, 0.35), o(b, 0.05, 0.42, 0.35), o(a, 0.05, 0.42, -0.35), '#efeee9', ARRIBA); m.quad(o(a, -0.02, 0.42, -0.35), o(b, -0.02, 0.42, 0.35), o(b, 0.05, 0.42, 0.35), o(a, 0.05, 0.42, -0.35), '#dddcd6', [n[0], 0, n[1]]); });
      m.con(MAT.enfoscado, () => m.quad(e(a, -0.22), e(b, -0.22), e(b, 0.05), e(a, 0.05), '#bfe0e6', [-n[0], 0, -n[1]])); segs.push([...a, ...b]); });
  }
  // Escalerilla en el brazo corto de la L.
  m.con(MAT.metal, () => { for (const s of [0, 0.5]) { const x = 933.9 + s * 0.34, z = -296.2 + s * 0.94; tubo(m, [[x - 0.55, Y - 0.5, z - 0.19], [x - 0.55, Y + 0.6, z - 0.19], [x - 0.2, Y + 0.8, z - 0.07], [x + 0.35, Y + 0.6, z + 0.12], [x + 0.35, Y + 0.03, z + 0.12]], 0.022, '#c9cdce', 6); } });
  // Valla ligera entre el recinto y el camino.
  const V: P2[] = [[953.4, -300.6], [937.4, -303.6], [924.2, -300.2], [929.4, -280]];
  m.con(MAT.metal, () => { for (let k = 0; k + 1 < V.length; k++) { const a = V[k], b = V[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 2.2), p = (i: number): P2 => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]; for (let i = 0; i <= n; i++) { const q = p(i), g = suelo(...q); prisma(m, q[0], q[1], 1, 0, 0.045, 0.045, g - 0.2, g + 1.5, '#5f7a68'); if (i < n) { const r = p(i + 1), w = suelo(...r); for (const h of [0.08, 0.35, 0.62, 0.9, 1.18, 1.46]) tubo(m, [[q[0], g + h, q[1]], [r[0], w + h, r[1]]], h > 1.4 || h < 0.1 ? 0.012 : 0.005, '#6d8776', 3); } } segs.push([...a, ...b]); } });
}

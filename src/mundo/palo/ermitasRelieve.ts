/** Relieve real de los cerros de Santa Brígida y Santa Bárbara: MDT05 del IGN (lo escribe scripts/relieve_ermitas.py), con el rellano de cada ermita. Fuera se funde con el relieve lejano, de 50 m. */
import R from './ermitasRelieve.json';

type G = { x0: number; z0: number; px: number; pz: number; nx: number; nz: number; v: number[] };
const RADIO = 98, LLENO = 45;
export const COTA_BRI = 66.6, COTA_BAR = 463;
const SITIOS: { x: number; z: number; ex: number; ez: number; g: G; p: number[][] }[] = [
  { x: -78.3, z: 1105.4, ex: 0.945, ez: 0.327, g: R.bri, p: [[-1.5, 8.2, -2.6, 2.6, COTA_BRI - 0.04, 2.5]] },
  { x: -1023.7, z: 485.1, ex: 0.9, ez: 0.436, g: R.bar, p: [[-6.2, -2.6, -0.9, 4.6, COTA_BAR - 1.08, 3], [-1.7, 0.2, 4.4, 6.3, COTA_BAR - 0.15, 1.6], [-0.2, 5.3, -0.5, 4.8, COTA_BAR - 0.1, 1.8]] },
].map((s) => { const l = Math.hypot(s.ex, s.ez); return { ...s, ex: s.ex / l, ez: s.ez / l }; });
const liso = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
const mide = (g: G, x: number, z: number) => { const u = Math.max(0, Math.min(g.nx - 1.001, (x - g.x0) / g.px)), w = Math.max(0, Math.min(g.nz - 1.001, (z - g.z0) / g.pz)), i = Math.floor(u), j = Math.floor(w), f = u - i, h = w - j, q = (a: number, b: number) => g.v[b * g.nx + a] / 10; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - h) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * h; };

export const enErmitas = (x0: number, x1: number, z0: number, z1: number) => SITIOS.some((s) => x0 < s.x + RADIO && x1 > s.x - RADIO && z0 < s.z + RADIO && z1 > s.z - RADIO);
export function conErmitas(x: number, z: number, y: number): number {
  for (const s of SITIOS) {
    const dx = x - s.x, dz = z - s.z; if (Math.abs(dx) > RADIO || Math.abs(dz) > RADIO) continue;
    const r = Math.hypot(dx, dz); if (r >= RADIO) return y;
    // Media de cinco puntos: el dato va cada 5 m y a pelo salía a facetas.
    let h = (mide(s.g, x, z) * 2 + mide(s.g, x + 2, z) + mide(s.g, x - 2, z) + mide(s.g, x, z + 2) + mide(s.g, x, z - 2)) / 6;
    const a = dx * s.ex + dz * s.ez, b = dz * s.ex - dx * s.ez;
    for (const [a0, a1, b0, b1, c, w] of s.p) { const q = Math.hypot(Math.max(0, a0 - a, a - a1), Math.max(0, b0 - b, b - b1)); h = c + (h - c) * liso((q - 0.3) / w); }
    const t = liso((r - LLENO) / (RADIO - LLENO)); return h * (1 - t) + y * t;
  }
  return y;
}

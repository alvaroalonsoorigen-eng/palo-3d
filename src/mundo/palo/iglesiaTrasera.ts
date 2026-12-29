/** Trasera de San Martín: callejón de metro y medio entre la cabecera y el talud natural que sostiene la parte alta del cementerio.
 *  Fuente: Chema Vías, autor de «Historias de Palo» (correo de diciembre de 2026): la iglesia está exenta, se recorre entera y detrás queda ese callejón.
 *  ESTIMADO, sin foto: altura del talud (de 1 a 1,8 m, la que da el terreno del IGN) y aspecto de la tierra, las piedras y las matas. */
import { alturaTerreno, registrarSuelo, type Datos } from '../../datos';
import { MAT, type Malla, type V3 } from '../malla';
import { hojas } from '../piezas';
import { al, tono } from '../obra';
import { Color } from 'three';

const TIERRA = new Color('#7b6c52'), MUSGO = new Color('#666b45'), SECO = new Color('#8b8258'), TALUD = new Color('#8f7c5e');

const X0 = -127.25, ANCHO = 1.5, X1 = X0 - ANCHO, FIN = -133.6, Z0 = 13.4, Z1 = 30.2, CARA = 0.95;
const s01 = (v: number) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
/** Línea de la tapia del cementerio: el talud nace por dentro. */
const tapiaZ = (x: number) => (x > -130.9 ? 13.2 : 13.2 + ((-130.9 - x) * 14.5) / 20.6);
let cota: ((x: number, z: number) => number) | null = null, natural: (x: number, z: number) => number = () => 0;
export function sueloTrasera(d: Datos) {
  const T = (x: number, z: number) => alturaTerreno(d, x, z);
  const y = (x: number, z: number) => {
    const t = T(x, z), u = X1 - x, borde = s01((X0 + 0.1 - x) / 1.4), orla = 1 - (1 - borde) * Math.max(s01((z - 25.8) / 1.5), s01((15.8 - z) / 1.2)), piso = t + (T(X1, z) + 0.03 - t) * orla * s01((z - 13.8) / 2.6) * s01((Z1 - z) / 2.6);
    if (u <= 0) return Math.max(t, piso) + 0.015;
    // Cara empinada y, arriba, el terreno de siempre.
    const base = T(X1, z) + 0.03, alto = T(FIN, z) + 0.06, k = s01((z - Math.max(14.2, tapiaZ(x) + 0.35)) / 1.8) * s01((29.2 - z) / 2.4), sube = base + (alto - base) * Math.min(1, s01(u / CARA) * 0.93 + 0.07 * Math.min(1, u / 3));
    return Math.max(t, t + (sube - t) * k) + 0.03;
  };
  cota = y; natural = T;
  registrarSuelo(d, { x0: FIN, x1: X0 + 0.15, z0: Z0, z1: Z1, dentro: (x, z) => z > tapiaZ(x) + 0.15, y }, true);
}

export function mallaTrasera(m: Malla, d: Malla) {
  if (!cota) return;
  const y = cota, P = 0.24, nx = Math.ceil((X0 + 0.15 - FIN) / P), nz = Math.ceil((Z1 - Z0) / P);
  const p = (i: number, j: number): V3 => { const x = X0 + 0.15 - ((X0 + 0.15 - FIN) * i) / nx, z = Z0 + ((Z1 - Z0) * j) / nz, u = X1 - x, r = u > 0.1 && u < CARA + 0.2 ? (al(i * 5.3 + j * 2.9) - 0.5) * 0.09 : (al(i * 3.7 + j * 1.3) - 0.5) * 0.025; return [x, y(x, z) + r, z]; };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = p(i, j), b = p(i + 1, j), c = p(i + 1, j + 1), e = p(i, j + 1), x = (a[0] + c[0]) / 2, z = (a[2] + c[2]) / 2; if (z < tapiaZ(x) + 0.12) continue;
    if ([a, b, c, e].every((v) => y(v[0], v[2]) - natural(v[0], v[2]) < 0.035)) continue; // aquí el terreno ya está a su cota
    const u = X1 - x, k = Math.hypot(b[1] - a[1], e[1] - a[1]) / P, n: V3 = [(b[1] - a[1]) / P, 1, -(e[1] - a[1]) / P], q = al(i * 7.1 + j * 3.3);
    // Tierra húmeda abajo, roca y tierra en la cara, hierba seca arriba.
    const onda = 0.5 + 0.25 * Math.sin(z * 1.7 + u * 2.1) + 0.25 * Math.sin(z * 0.63 - u * 3.3 + 1), mez = Math.max(0, Math.min(1, (k - 0.25) / 0.9));
    const c0 = u < 0 ? TIERRA.clone().lerp(MUSGO, onda * 0.55) : SECO.clone().lerp(TALUD, mez).lerp(TIERRA, onda * 0.3 * mez); c0.multiplyScalar(0.97 + q * 0.06);
    m.con(MAT.tierra, () => m.quad(a, b, c, e, c0, n));
  }
  // Piedras sueltas al pie y asomando en la cara, y matas de hierba arriba y en los rincones húmedos.
  for (let k = 0; k < 46; k++) {
    const z = 15.2 + al(k * 3.1) * 12.6, u = al(k * 5.7) < 0.5 ? -0.05 + al(k * 1.9) * 0.2 : 0.2 + al(k * 2.3) * 0.8, x = X1 - u, r = 0.07 + al(k * 9.1) * 0.13, h = y(x, z), N = 6, c = tono('#978a72', al(k * 4.4), 0.16);
    m.con(MAT.piedra, () => { for (let i = 0; i < N; i++) { const g = (q: number, f: number, v: number): V3 => { const t = (q * 6.283) / N, w = r * f * (0.8 + al(k + (q % N) * 2.7) * 0.45); return [x + Math.cos(t) * w, h + v * r, z + Math.sin(t) * w * 1.25]; }, t = ((i + 0.5) * 6.283) / N; m.quad(g(i, 1.05, -0.4), g(i + 1, 1.05, -0.4), g(i + 1, 0.72, 0.62), g(i, 0.72, 0.62), c, [Math.cos(t), 0.4, Math.sin(t)]); m.tri(g(i, 0.72, 0.62), g(i + 1, 0.72, 0.62), [x, h + r * 0.82, z], c, [0, 1, 0]); } });
  }
  d.con(MAT.hoja, () => {
    for (let k = 0; k < 170; k++) {
      const z = 14.8 + al(k * 2.7) * 13.4, sitio = al(k * 6.1), x = sitio < 0.62 ? X1 - 0.6 - al(k * 4.9) * 1.5 : sitio < 0.85 ? X1 - 0.02 - al(k * 3.3) * 0.12 : X0 - 0.1 - al(k * 1.7) * 0.12; if (z < tapiaZ(x) + 0.6) continue;
      const h = y(x, z), w = 0.1 + al(k * 8.3) * 0.12; hojas(d, 20, k * 3.9, 0.075, ['#7f8a4a', '#98935a', '#66763f', '#a59d68'], (a, b) => { const t = a * 6.283; return { p: [x + Math.cos(t) * w * b, h + 0.02, z + Math.sin(t) * w * b], n: [Math.cos(t) * 0.35, 1, Math.sin(t) * 0.35] }; });
    }
  });
}

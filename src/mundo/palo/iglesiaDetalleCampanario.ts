/** Campanario de San Martín de Palo: cámara de campanas, dovelas, jambas de sillar, campana con su yugo y barra de hierro.
 *  Referencias: foto libre de 2010 y foto del Catastro de 2015. Los huecos (ho) repiten los de la torre en iglesia.ts: si cambian, cambian en los dos.
 *  SIN FOTO: el interior de la cámara se deja liso; la cara norte, ciega. */
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { al, ARRIBA, arco, cuadro, HIERRO, LABRADA, type P2, Plano, tono, torno, tubo, vano } from '../obra';

const BRONCE = '#3f4a42', BRONCE_C = '#56645a', YUGO = '#5f574c', OXIDO = '#4d3029';
type Cara = 'W' | 'S' | 'E' | 'N';
export function mallaCampanarioIglesia(m: Malla, d: Malla): Segmento[] {
  const v3 = (p: P2, y: number): V3 => [p[0], y, p[1]], pl = (a: P2, b: P2) => new Plano(a, b, 0, 21);
  const X0 = -112.8, X1 = -107.05, Z0 = 24, Z1 = 30, C2 = 36.2, C3 = 40.7, G = 0.95;
  const lado = (g: number): [P2, P2, P2, P2] => [[X0 + g, Z0 + g], [X0 + g, Z1 - g], [X1 - g, Z1 - g], [X1 - g, Z0 + g]];
  const [NO, SO, SE, NE] = lado(0.06), K = { W: pl(NO, SO), S: pl(SO, SE), E: pl(SE, NE), N: pl(NE, NO) };
  // Hueco: cara, centro, ancho, base y clave.
  const HU: [Cara, number, number, number, number][] = [['E', 1.72, 1.35, 36.78, 40.42], ['E', 4.15, 1.35, 36.78, 40.42], ['S', 1.82, 1.15, 36.78, 40.3], ['S', 3.9, 1.15, 36.78, 40.3], ['W', 3.04, 1.03, 36.72, 39.5], ['N', 2.94, 1.35, 36.78, 40.42]];
  {
    const [no, so, se, ne] = lado(0.06 + G), I = { W: pl(so, no), S: pl(se, so), E: pl(ne, se), N: pl(no, ne) };
    for (const k of ['W', 'S', 'E', 'N'] as Cara[]) I[k].con(m, 49, () => I[k].pano(m, cuadro(0, I[k].L, C2, C3), HU.filter((h) => h[0] === k).map(([, s, w, a, b]) => vano(s, w, a, b).map(([x, y]): P2 => [I[k].L + G - x, y])), 0, '#6f6557'));
    m.con(MAT.piedra, () => { m.quad(v3(no, 36.4), v3(so, 36.4), v3(se, 36.4), v3(ne, 36.4), '#5f574a', ARRIBA); m.quad(v3(no, C3 - 0.1), v3(so, C3 - 0.1), v3(se, C3 - 0.1), v3(ne, C3 - 0.1), '#4f483d', [0, -1, 0]); });
  }
  const TON = ['#877656', '#7e7055', '#8e7c5b', '#7c7363', '#89785a'], col = (r: number, q: number) => tono(TON[Math.floor(al(r) * TON.length)], al(q), 0.2);
  HU.forEach(([k, s, w, h0, clave], q) => {
    const P = K[k], r = w / 2, y0 = clave - r, n = 13;
    P.con(m, LABRADA, () => {
      // Dovelas estrechas, casi a paño, con el trasdós desigual; por dentro, el cañón de la bóveda en lajas.
      for (let i = 0; i < n; i++) { const a0 = (Math.PI * i) / n, a1 = (Math.PI * (i + 1)) / n, c = col(i * 4.7 + q, i + s), g = 0.25 + 0.09 * al(i * 2.3 + q), e = 0.03 / r / 2;
        P.moldura(m, arco(s, y0, r, a1 - e / 2, a0 + e / 2, 2), [[-0.02, 0], [0.012, 0.004], [0.012, g], [0, g + 0.005]], c);
        const F = 3; for (let j = 0; j < F; j++) { const A = arco(s, y0, r - 0.006, a0 + e / 2, a1 - e / 2, 1), v0 = -(G * j) / F - 0.004, v1 = -(G * (j + 1)) / F + 0.008, c2 = tono(TON[Math.floor(al(i * 3 + j * 7 + q) * TON.length)], al(i + j * 5), 0.12).multiplyScalar(0.8); m.quad(P.en(...A[0], v0), P.en(...A[1], v0), P.en(...A[1], v1), P.en(...A[0], v1), c2, P.dir(s - A[0][0], y0 - A[0][1], 0)); } }
      // Jambas de sillar que engarzan con el muro, en la cara y en el canto.
      for (const g of [-1, 1]) { let y = h0, i = 0; while (y < y0 - 0.06) { const h = Math.min(y0 - y, 0.2 + 0.15 * al(i * 3.1 + q * 7 + g)), l = (i % 2 ? 0.26 : 0.52) + 0.1 * al(i * 5 + q), x = s + g * r, c = col(i * 6.1 + q * 3 + g, i * 2.7), hh = y0 - y - h < 0.1 ? y0 - y : h;
        P.rect(m, Math.min(x, x + g * l), Math.max(x, x + g * l), y + 0.005, y + hh - 0.005, 0.008, c);
        const f = i % 2 ? 0.6 : 0.35, X = x - g * 0.006, D = (v0: number, v1: number, t: number) => m.quad(P.en(X, y + 0.005, v0), P.en(X, y + 0.005, v1), P.en(X, y + hh - 0.005, v1), P.en(X, y + hh - 0.005, v0), tono(TON[Math.floor(al(i * 2.9 + t + q) * TON.length)], al(i + t), 0.16).multiplyScalar(0.88), P.dir(-g, 0, 0)); D(0.008, -G * f + 0.005, 1); D(-G * f - 0.005, -G, 2); y += hh; i++; } }
      // Alféizar de lajas, gastado y desigual.
      let a = s - r - 0.12, i = 0; while (a < s + r + 0.1) { const l = Math.min(s + r + 0.12 - a, 0.22 + 0.28 * al(i * 3.7 + q)); P.caja(m, a + 0.004, a + l - 0.004, h0 - 0.14, h0 + 0.035 * al(i * 7 + q), -0.3, 0.015 + 0.045 * al(i * 5.3 + q), col(i * 3.3 + q, i), 0.015); a += l; i++; }
    });
  });
  // ==================== campana del hueco sur de la cara este ====================
  {
    const Q = K.E, s = 1.62, v = -0.4, c = Q.en(s, 0, v), y = 37.42, u = Q.u, n = Q.n, e = (a: number, h: number, b: number): V3 => [c[0] + u[0] * a + n[0] * b, h, c[2] + u[2] * a + n[2] * b];
    m.con(MAT.metal, () => { torno(m, [c[0], y, c[2]], [[0.415, 0.03], [0.435, 0], [0.47, 0.015], [0.462, 0.05], [0.405, 0.13], [0.35, 0.25], [0.318, 0.42], [0.305, 0.62], [0.3, 0.72], [0.275, 0.8], [0.2, 0.85], [0.06, 0.88], [0.001, 0.885]], 24, BRONCE); torno(m, [c[0], y, c[2]], [[0.001, 0.72], [0.25, 0.68], [0.29, 0.3], [0.41, 0.05], [0.432, 0.004]], 20, '#1f2522'); torno(m, [c[0], y, c[2]], [[0.434, 0.002], [0.412, 0.05], [0.292, 0.3], [0.252, 0.68], [0.001, 0.72]], 20, '#1f2522'); });
    d.con(MAT.metal, () => {
      for (const [h, r] of [[0.22, 0.366], [0.6, 0.31], [0.68, 0.306]]) torno(d, [c[0], y + h, c[2]], [[r - 0.012, 0], [r + 0.005, 0.007], [r + 0.005, 0.014], [r - 0.012, 0.022]], 24, BRONCE_C);
      torno(d, [c[0], y - 0.06, c[2]], [[0.004, 0], [0.045, 0.03], [0.05, 0.07], [0.022, 0.12], [0.012, 0.7]], 10, HIERRO);
      for (const a of [-0.1, 0, 0.1]) tubo(d, [e(a - 0.03, y + 0.86, 0), e(a, y + 1.0, 0), e(a + 0.03, y + 0.86, 0)], 0.022, BRONCE, 6);
    });
    // Brazo de madera vieja, caído hacia las puntas, y contrapeso de sillares en disminución.
    m.con(MAT.madera, () => { const N = 12, z = (t: number): [number, number, number] => { const a = -0.72 + 1.44 * t, b = Math.abs(a) / 0.72; return [a, 38.36 - 0.17 * b * b + 0.015 * Math.sin(t * 19), 0.13 - 0.05 * b * b]; };
      for (let k = 0; k < N; k++) { const [a0, h0, g0] = z(k / N), [a1, h1, g1] = z((k + 1) / N), w = 0.17, cc = tono(YUGO, al(k * 3.3), 0.1); for (const f of [1, -1]) m.quad(e(a0, h0, w * f), e(a1, h1, w * f), e(a1, h1 + g1 * 2, w * f), e(a0, h0 + g0 * 2, w * f), cc, [n[0] * f, 0, n[2] * f]); m.quad(e(a0, h0, -w), e(a1, h1, -w), e(a1, h1, w), e(a0, h0, w), cc, [0, -1, 0]); m.quad(e(a0, h0 + g0 * 2, -w), e(a1, h1 + g1 * 2, -w), e(a1, h1 + g1 * 2, w), e(a0, h0 + g0 * 2, w), cc, ARRIBA); }
      for (const f of [-1, 1]) { const [a, h, g] = z(f < 0 ? 0 : 1); m.quad(e(a, h, -0.17), e(a, h, 0.17), e(a, h + g * 2, 0.17), e(a, h + g * 2, -0.17), YUGO, [u[0] * f, 0, u[2] * f]); } });
    const caja = (a0: number, a1: number, h0: number, h1: number, g: number, cc: string, r: number, bi: number) => Q.caja(m, s + a0, s + a1, h0, h1, v - g, v + g, tono(cc, r, 0.14), bi);
    Q.con(m, LABRADA, () => { [[38.6, 0.42], [38.83, 0.4], [39.05, 0.36], [39.26, 0.31]].forEach(([h, w], i) => { const t = (i % 2 ? 0.12 : -0.1) * w; caja(-w, t - 0.006, h, h + 0.215, 0.15, '#81796b', al(i * 3.7), 0.022); caja(t + 0.006, w, h, h + 0.21, 0.15, '#787063', al(i * 5.1), 0.022); }); });
    m.con(MAT.madera, () => { caja(-0.4, 0.42, 39.48, 39.64, 0.13, '#3f372e', 0.5, 0.05); });
    // Dos haces de tres tirantes oxidados que se abren hacia arriba, por las dos caras.
    d.con(MAT.metal, () => { for (const f of [1, -1]) { for (const g of [-1, 1]) for (let i = 0; i < 3; i++) tubo(d, [e(g * (0.055 + i * 0.022), y + 0.9, 0.12 * f), e(g * (0.06 + i * 0.03), 38.62, 0.185 * f), e(g * (0.08 + i * 0.1), 39.56, 0.165 * f)], 0.011, OXIDO, 5); for (const [h, w] of [[39.12, 0.2], [38.72, 0.13]]) tubo(d, [e(-w, h, 0.18 * f), e(w, h, 0.18 * f)], 0.009, OXIDO, 4); } });
    // Gorrones y barra de hierro del otro hueco.
    m.con(MAT.metal, () => { tubo(m, [e(-0.8, 38.36, 0), e(0.86, 38.36, 0)], 0.03, HIERRO, 6); tubo(m, [Q.en(3.46, 38.02, -0.35), Q.en(4.84, 38.02, -0.35)], 0.026, '#8d8a84', 6); });
  }
  return [];
}

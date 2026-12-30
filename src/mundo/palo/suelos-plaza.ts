/** Plaza Mayor de Palo: tres alturas (calle alta de La Iglesia, plaza y calle baja del pilón), sus dos muros con barandilla y el parque de la fuente.
 *  Visto en Street View (abril de 2025) y en las fotos del Catastro; líneas leídas en la ortofoto del IGN. La malla del terreno (un punto cada 5 m) no distingue
 *  los tres planos: scripts/palo_suelos.py la hunde bajo la plaza y aquí se dibuja el suelo de verdad.
 *  ESTIMADO: cotas entre los puntos medidos (4,35 y 4,85 al pie del Ayuntamiento; 7,7 junto al Ayuntamiento y 7,3 ante la rampa, leídas en Street View) y suelo del parque. */
import { alturaTerreno, azar, dentro, registrarSuelo, type Datos } from '../../datos';
import { MAT, matiz, type Malla, type V3 } from '../malla';
import { manto } from './rincones';
import type { Segmento } from '../edificios';
import { AYTO, MURO_B } from './aytoDatos';
import { anda, ARRIBA, baranda, murete, perfil, type P2 } from './suelos-kit';

type T = [number, number][];
/** Muro alto (B) y muro bajo (A), de norte a sur. Los 4 primeros metros del alto, pegados al Ayuntamiento, van con su terraza (zona plaza). */
export { MURO_B };
export const MURO_A: P2[] = [[-23, 5.4], [-22.3, 8], [-21.3, 13.8], [-20.3, 19.6], [-19.3, 25.3]];
const inv = (l: P2[]): T => l.map(([x, z]) => [z, x]), XB: T = [[9.87, -35.97], [11.93, -35.54], ...inv(MURO_B)], XA = inv(MURO_A), xB = (z: number) => perfil(XB, z), xA = (z: number) => perfil(XA, z);
const N = -6, S = 51, FA = 25.3, FB = 42;
/** Bordes oeste y este del suelo dibujado; donde hay casa se meten 30 cm debajo. */
const OESTE_U: T = [[10.2, -39.6], [14, -41.5], [22, -41.5], [25.5, -40.5], [28.5, -36], [40, -29.9], [46, -27.4]], OESTE_M: T = [[-6, -32.8], [-3.3, -32.1], [8.6, -29.6], [10.2, -35.9]], OESTE_S: T = [[42, -29.1], [45.6, -27.1], [48.3, -25.4], [51, -23.7]];
const ESTE_N: T = [[-6, -26.2], [-3, -25.5], [5.4, -23.4]], ESTE_D: T = [[2, -12.8], [11, -12.6], [14.5, -13.7], [24, -13.2], [26, -14.4], [39.4, -14.5]], ESTE_R: T = [[39.4, -16.7], [42.3, -15.2], [45, -13.8], [46.6, -11.5], [47.4, -11.4], [48.4, -14], [50.2, -17.4], [51, -17.2]];
const COTA_U: T = [[11.5, 7.72], [17, 7.35], [22, 7.3], [28, 6.5], [34, 5.55], [39, 4.6], [43, 3.95]], COTA_M: T = [[-6, 4.9], [-3.3, 4.8], [4.7, 4.42], [8.6, 4.32], [16, 4.2], [25, 4.05], [34, 3.95], [43, 3.75], [51, 3.3]], COTA_D: T = [[4, 2.65], [10, 2.5], [15, 2.45], [20, 2.75], [25.3, 3.2], [31, 3.3], [38, 3.15], [45, 2.95], [51, 2.9]];
const suaviza = (t: number) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q); };
type Zona = 'U' | 'M' | 'D';
const zonaDe = (x: number, z: number): Zona => (z > 10.2 && z < FB && x < xB(z) ? 'U' : z > 5.4 && z < FA && x > xA(z) ? 'D' : z <= 5.4 && x > perfil(ESTE_N, z) + 0.3 ? 'D' : 'M');
/** Cota de lo pisable en la plaza. */
function cota(d: Datos, x: number, z: number, q = zonaDe(x, z)): number {
  const M = perfil(COTA_M, z), D = perfil(COTA_D, z), U = perfil(COTA_U, z);
  let y = q === 'U' ? U : q === 'D' ? D : z >= FA ? M + (D - M) * suaviza((x + 20.5) / 5.5) : M;
  // La calle baja sube hasta encontrarse con la plaza donde acaba el muro bajo.
  if (q === 'D' && z > FA - 5) y += (M + (D - M) * suaviza((x + 20.5) / 5.5) - D) * suaviza((z - FA + 5) / 5);
  if (q === 'M' && z > FB) y += (Math.max(0, -23.6 - x) * 0.1) * suaviza((50 - z) / 6);
  // En los bordes se funde con el terreno de alrededor.
  let w = 0; if (z < -2) w = Math.max(w, suaviza((-2 - z) / 4)); if (z > 46) w = Math.max(w, suaviza((z - 46) / 5)); if (q === 'U') w = Math.max(w, suaviza((-37.5 - x) / 4)); if (q === 'D' && z < 15 && z > 8) w = Math.max(w, suaviza((x + 15.2) / 2.4) * suaviza((z - 10) / 2));
  y = w ? y + (alturaTerreno(d, x, z) + 0.15 - y) * w : y;
  // En la calle alta el firme general del pueblo pasa por debajo: aquí se queda siempre por encima, y al sur se funde.
  if (q === 'U' && z < 23) y = Math.max(y, alturaTerreno(d, x, z) + 0.15 - 0.6 * suaviza((z - 20) / 3));
  // En la esquina noreste del Ayuntamiento la cuesta arranca por encima de la plaza: sin esto asomaba una cuña de tierra.
  return q === 'M' && z < 0 ? Math.max(y, alturaTerreno(d, x, z) + 0.15) : y;
}
/** Parque de la fuente: explanada al nivel de la calle baja, sostenida por el muro de piedra de la calle Baja. */
export const MURO_P: P2[] = [[-12.4, 10.6], [-8, 8.6], [-2.2, 4.8], [1.8, 1.9], [3.3, 0.6], [4, -0.9], [4, -2.6], [3.2, -5.4]];
const PARQUE: P2[] = [[-12.6, 4.2], ...MURO_P, [-3, -7.5], [-9, -7.5], [-12.8, -4]], PLANO = PARQUE.flat(), ALTO_P = 2.45;
/** Paso entre la casa blanca y el parque, hasta la reja de la casa de la balaustrada: hormigón seguido, sin escalón ni tierra (Street View y Catastro). */
const PASO: P2[] = [[-15.6, 2.5], [-16.9, -7.2], [-16.6, -8.2], [-9.2, -9.2], [-8.8, -7.4], [-12.7, -4.05], [-12.55, 2.5]], PASO_P = PASO.flat();
const altoPaso = (d: Datos, x: number, z: number) => Math.max(z > -7.4 || x < -12 ? 2.655 - Math.max(0, -5 - z) * 0.02 : 2.47, alturaTerreno(d, x, z) + 0.06);
const enPlaza = (x: number, z: number) => {
  if (z < N || z > S) return false; const q = zonaDe(x, z);
  if (q === 'U') return x > perfil(OESTE_U, z); if (q === 'D') return z > 2 && x < perfil(ESTE_D, z);
  if (x < (z < 10.2 ? perfil(OESTE_M, z) : z < FB ? xB(z) : perfil(OESTE_S, z))) return false;
  return x < (z < 5.4 ? perfil(ESTE_N, z) : z < FA ? xA(z) : z < 39.4 ? perfil(ESTE_D, z) : perfil(ESTE_R, z));
};
/** Cuesta del costado norte del Ayuntamiento y callejón del oeste, de hormigón: `s` a lo largo de la fachada y `v` hacia fuera. */
const fachada = (a: P2, b: P2) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n: P2 = [-u[1], u[0]]; return { L, en: (s: number, v: number): P2 => [a[0] + u[0] * s + n[0] * v, a[1] + u[1] * s + n[1] * v], sv: (x: number, z: number): P2 => [(x - a[0]) * u[0] + (z - a[1]) * u[1], (x - a[0]) * n[0] + (z - a[1]) * n[1]] }; };
const NORTE = fachada(AYTO[1], AYTO[2]), CALLEJON = fachada(AYTO[2], AYTO[3]), FIN_N = NORTE.L + 1.9, ANCHO_N = 4.8, ANCHO_C = 1.75;
const enCuesta = (x: number, z: number) => { const [s, v] = NORTE.sv(x, z), [t, w] = CALLEJON.sv(x, z); return (v > 0 && v < ANCHO_N && s > -0.5 && s < FIN_N - 0.4) || (w > 0 && w < ANCHO_C && t > -0.5 && t < CALLEJON.L); };
/** Va por encima del firme general de las calles (13 cm sobre el terreno), para que no asome su arcén de tierra. */
const cuesta = (d: Datos, x: number, z: number) => { const y = alturaTerreno(d, x, z) + 0.155; return enPlaza(x, z) ? Math.max(y, cota(d, x, z) + 0.01) : y; };
export function preparaPlaza(d: Datos) {
  registrarSuelo(d, { x0: -42, x1: -11, z0: N, z1: S, dentro: enPlaza, y: (x, z) => cota(d, x, z) - (zonaDe(x, z) === 'U' ? 0.08 : 0.02) });
  registrarSuelo(d, { x0: -46, x1: -31, z0: -9, z1: 13, dentro: (x, z) => !enPlaza(x, z) && enCuesta(x, z), y: (x, z) => cuesta(d, x, z) - 0.02 });
  registrarSuelo(d, { x0: -17, x1: -8.7, z0: -9.3, z1: 2.5, dentro: (x, z) => dentro(x, z, PASO_P), y: (x, z) => altoPaso(d, x, z) - 0.02 });
  registrarSuelo(d, { x0: -13, x1: 4.2, z0: -7.6, z1: 10.8, dentro: (x, z) => dentro(x, z, PLANO), y: () => ALTO_P });
}

export function mallaPlaza(d: Datos, m: Malla, segs: Segmento[]) {
  // ---- Suelo: filas de medio metro a un metro entre los dos bordes de cada plano ----
  const paño = (z0: number, z1: number, a: (z: number) => number, b: (z: number) => number, q: Zona) => {
    const n = Math.max(1, Math.round((z1 - z0) / 1)), V = (z: number, t: number): V3 => { const x = a(z) + (b(z) - a(z)) * t; return [x, cota(d, x, z, q), z]; };
    for (let j = 0; j < n; j++) { const za = z0 + ((z1 - z0) * j) / n, zb = z0 + ((z1 - z0) * (j + 1)) / n, k = Math.max(1, Math.round(Math.max(b(za) - a(za), b(zb) - a(zb)) / 1.2));
      for (let i = 0; i < k; i++) {
        const p = V(za, i / k), r = V(za, (i + 1) / k), s = V(zb, (i + 1) / k), t = V(zb, i / k), cx = (p[0] + s[0]) / 2, cz = (za + zb) / 2;
        // Adoquín en la calle alta y hormigón por paños en lo demás; las losas irregulares van aparte, al pie del muro.
        const mat = q === 'U' ? MAT.adoquin : MAT.hormigon;
        const c = q === 'U' ? '#858483' : matiz(cx > -26 && cx < -20.5 && cz > 13 && cz < 24 ? '#a19c91' : '#918c81', azar(Math.floor(cx / 4.5) * 31 + Math.floor((cz + cx * 0.3) / 5) * 7), 0.045);
        m.con(mat, () => { m.giro = 0.3; m.quad(p, r, s, t, c, ARRIBA); m.giro = 0; });
      } }
  };
  paño(N, 5.4, (z) => perfil(OESTE_M, z), (z) => perfil(ESTE_N, z), 'M'); paño(5.4, 10.2, (z) => perfil(OESTE_M, z), xA, 'M'); paño(10.2, FA, xB, xA, 'M'); paño(FA, 39.4, xB, (z) => perfil(ESTE_D, z), 'M'); paño(39.4, FB, xB, (z) => perfil(ESTE_R, z), 'M'); paño(FB, S, (z) => perfil(OESTE_S, z), (z) => perfil(ESTE_R, z), 'M');
  paño(10.2, FB, (z) => perfil(OESTE_U, z), xB, 'U'); paño(2, 5.4, (z) => perfil(ESTE_N, z) + 0.3, (z) => perfil(ESTE_D, z), 'D'); paño(5.4, FA, xA, (z) => perfil(ESTE_D, z), 'D');
  // ---- Cuesta y callejón de hormigón, con la rejilla de desagüe del arranque y su franja clara (Street View) ----
  { const losa = (P: typeof NORTE, s0: number, s1: number, v0: number, v1: number, c: string, a: number, b: number, k: number, mat: number, paso: number) => m.con(mat, () => { const n = Math.max(1, Math.round((s1 - s0) / paso)), w = Math.max(1, Math.round((v1 - v0) / paso)), e = (i: number, j: number): V3 => { const s = s0 + ((s1 - s0) * i) / n, [x, z] = P.en(s, v0 + ((v1 - v0) * j) / w), f = Math.max(0, Math.min(1, (s - a) / 0.5, (b - s) / 0.5)); return [x, cuesta(d, x, z) + k - (s < 3 ? 0.03 : 0.2) * (1 - f), z]; }; for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) m.quad(e(i, j), e(i + 1, j), e(i + 1, j + 1), e(i, j + 1), c, ARRIBA); });
    const a = -0.7; losa(NORTE, a, FIN_N, 0, ANCHO_N, '#918c81', a, FIN_N, 0, MAT.hormigon, 0.5); losa(CALLEJON, 0, CALLEJON.L + 0.4, 0, ANCHO_C, '#847f75', -1, CALLEJON.L + 0.4, 0.004, MAT.hormigon, 0.5);
    losa(NORTE, -0.48, 0.45, 1.36, 4.6, '#aba698', a - 1, FIN_N, 0.008, MAT.hormigon, 0.31); losa(NORTE, 0.45, 0.72, 1.36, 4.6, '#2e2824', a, FIN_N, 0.009, MAT.metal, 0.27);
    m.con(MAT.metal, () => { for (let i = 0; i < 54; i++) { const v = 1.37 + i * 0.06, e = (s: number, w: number): V3 => { const [x, z] = NORTE.en(s, v + w); return [x, cuesta(d, x, z) + 0.014, z]; }; m.quad(e(0.46, 0), e(0.71, 0), e(0.71, 0.03), e(0.46, 0.03), '#5a4c43', ARRIBA); } }); }
  // ---- Franja de losas irregulares al pie del muro alto y de la terraza (Street View); el despiece es al azar ----
  // Rodea por los cuatro lados un paño de hormigón de bordes rectos, situado con las panorámicas P02 y P03.
  { const PA = 0.88, Z0 = 8, Z1 = 25.6, X0 = -35.4, A = Math.ceil((X0 + 19) / -PA), Bn = Math.ceil((Z1 - Z0) / PA), NO: P2 = [-29.7, 12.2], NE: P2 = [-23.9, 11.4], SE: P2 = [-21.6, 23.7], SO: P2 = [-28.5, 24.4];
    const sit = (i: number, j: number): P2 => [X0 + (i + 0.12 + 0.76 * azar(i * 3.7 + j * 17.9)) * PA, Z0 + (j + 0.12 + 0.76 * azar(i * 7.1 + j * 13.3)) * PA];
    // Recorta un polígono convexo por la recta a-b y se queda con el lado `s`.
    const corta = (q: P2[], a: P2, b: P2, s: number): P2[] => { const f = (p: P2) => s * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])), r: P2[] = []; q.forEach((p, t) => { const n = q[(t + 1) % q.length], u = f(p), w = f(n); if (u >= 0) r.push(p); if (u < 0 !== w < 0) { const e = u / (u - w); r.push([p[0] + (n[0] - p[0]) * e, p[1] + (n[1] - p[1]) * e]); } }); return r; };
    m.con(MAT.piedra, () => { for (let i = 0; i < A; i++) for (let j = 0; j < Bn; j++) { const c = sit(i, j); if (c[0] > xA(c[1]) + 0.1 || c[0] < (c[1] < 10.6 ? -29.3 : c[1] < 16.4 ? perfil(XB, c[1]) - 0.1 : xB(c[1]) - 0.1) || (c[1] > 10.6 && c[1] < 11.6 && c[0] < -30)) continue;
      let q: P2[] = [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]].map(([a, b]) => [c[0] + a, c[1] + b]);
      for (let a = -2; a < 3 && q.length > 2; a++) for (let b = -2; b < 3 && q.length > 2; b++) { if (!a && !b) continue; const o = sit(i + a, j + b), dx = o[0] - c[0], dz = o[1] - c[1], l = Math.hypot(dx, dz), k = 0.5 - 0.013 / l, h: P2 = [c[0] + dx * k, c[1] + dz * k]; q = corta(q, h, [h[0] - dz, h[1] + dx], 1); }
      q = q.map(([x, z]) => [Math.min(x, xA(z) - 0.1), z] as P2).map(([x, z]) => [z > 11.9 ? Math.max(x, xB(z) + 0.02) : x, z]); if (q.length < 3) continue;
      const col = matiz(['#6f6a5f', '#7a7263', '#66645d', '#7f7767'][Math.floor(azar(i * 5 + j * 3) * 4)], azar(i + j * 9), 0.12), v = (p: P2): V3 => [p[0], cota(d, p[0], p[1], 'M') + 0.012, p[1]], o = corta(q, NO, SO, 1), e = corta(q, NE, SE, -1), medio = corta(corta(q, NO, SO, -1), NE, SE, 1);
      for (const l of [o, e, corta(medio, NO, NE, -1), corta(medio, SO, SE, 1)]) for (let k = 1; k + 1 < l.length; k++) m.tri(v(l[0]), v(l[k]), v(l[k + 1]), col, ARRIBA); } }); }
  // ---- Muro alto: enfoscado gris liso, corona escalonada y barandilla negra ----
  const alta = (z: number) => perfil(COTA_U, z), media = (z: number) => perfil(COTA_M, z);
  murete(m, segs, MURO_B, (q) => media(q.p[1]), (q) => alta(q.p[1]) + 0.14, 0.26, '#a39c94', 3, '#a8a298', (q) => alta(q.p[1])); baranda(m, segs, MURO_B, (q) => alta(q.p[1]) + 0.18);
  // ---- Muro bajo: hormigón manchado, con barandilla ----
  murete(m, segs, MURO_A, (q) => perfil(COTA_D, q.p[1]), (q) => media(q.p[1]) + 0.04, 0.28, '#9c8f7e', 3, '#a39c90', (q) => media(q.p[1])); baranda(m, segs, MURO_A, (q) => media(q.p[1]) + 0.08);
  // ---- Borde junto a la calle Barrio: barandilla curva sobre el patio hundido de la casa 3094901 ----
  const R: P2[] = [[-16.7, 39.4], [-15.2, 42.3], [-13.8, 45], [-11.6, 46.5]], baja = (x: number, z: number) => alturaTerreno(d, x, z);
  murete(m, segs, R, (q) => cota(d, q.p[0], q.p[1], 'M'), (q) => cota(d, q.p[0], q.p[1], 'M') + 0.1, 0.2, '#9a9184', 3, '#a39c90', (q) => baja(q.p[0] + 0.4, q.p[1] - 0.3)); baranda(m, segs, R, (q) => cota(d, q.p[0], q.p[1], 'M') + 0.14);
  // ---- Aceras estrechas con bordillo: al pie del Ayuntamiento y ante las casas del este ----
  const acera = (l: P2[], ancho: number, lado: number, alto: number) => { for (let k = 0; k + 1 < l.length; k++) { const [a, b] = [l[k], l[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P2 = [((b[1] - a[1]) / L) * lado, (-(b[0] - a[0]) / L) * lado], r = Math.max(1, Math.round(L / 1.2)); m.con(MAT.hormigon, () => { for (let i = 0; i < r; i++) { const e = (t: number, v: number, h: number): V3 => { const x = a[0] + (b[0] - a[0]) * t + n[0] * v, z = a[1] + (b[1] - a[1]) * t + n[1] * v; return [x, (x < -25 ? cota(d, x, z, 'M') : cota(d, x, z)) + h, z]; }, s = i / r, t = (i + 1) / r;
    m.quad(e(s, -0.1, alto), e(t, -0.1, alto), e(t, ancho - 0.12, alto), e(s, ancho - 0.12, alto), '#98928a', ARRIBA); m.quad(e(s, ancho - 0.12, alto + 0.005), e(t, ancho - 0.12, alto + 0.005), e(t, ancho, alto + 0.005), e(s, ancho, alto + 0.005), '#aaa498', ARRIBA); m.quad(e(s, ancho, -0.1), e(t, ancho, -0.1), e(t, ancho, alto + 0.005), e(s, ancho, alto + 0.005), '#aaa498', [n[0], 0, n[1]]);
    if (!i || i === r - 1) { const o = i ? t : s, g = i ? 1 : -1; m.quad(e(o, 0, -0.1), e(o, ancho, -0.1), e(o, ancho, alto), e(o, 0, alto), '#aaa498', [((b[0] - a[0]) / L) * g, 0, ((b[1] - a[1]) / L) * g]); } } }); } };
  acera([[-31.7, -3.1], [-28.92, 10.55]], 0.85, 1, 0.12); acera([[-35.3, 12.5], [-33.7, 16.42], [-32.57, 17.95], [-31.55, 20.65]], 0.6, 1, 0.1); acera([[-14.05, 15.2], [-13.5, 23.6]], 0.95, -1, 0.12);
  // ---- Jardineras naranjas colgadas de las dos barandillas y bancos negros sobre el muro bajo (contados en Street View; reparto a intervalos iguales) ----
  const mueble = (x: number, z: number, u: P2, y: number, l: number, w: number, h: number, c: string, mat: number) => { const v: P2 = [-u[1], u[0]], e = (a: number, b: number, k: number): V3 => [x + u[0] * a + v[0] * b, y + k, z + u[1] * a + v[1] * b], L = l / 2, W = w / 2; m.con(mat, () => { for (const s of [1, -1]) { m.quad(e(-L, W * s, 0), e(L, W * s, 0), e(L, W * s, h), e(-L, W * s, h), c, [v[0] * s, 0, v[1] * s]); m.quad(e(L * s, -W, 0), e(L * s, W, 0), e(L * s, W, h), e(L * s, -W, h), c, [u[0] * s, 0, u[1] * s]); } m.quad(e(-L, -W, h), e(L, -W, h), e(L, W, h), e(-L, W, h), c, ARRIBA); m.quad(e(-L, -W, 0), e(L, -W, 0), e(L, W, 0), e(-L, W, 0), c, [0, -1, 0]); }); };
  const reparte = (l: P2[], n: number, de: number, a: number, f: (p: P2, t: P2, n: P2) => void) => { const q = anda(l, 0.5), L = q[q.length - 1].s; for (let i = 0; i < n; i++) { const k = q.reduce((o, v) => (Math.abs(v.s - (de + ((a - de) * (i + 0.5)) / n) * L) < Math.abs(o.s - (de + ((a - de) * (i + 0.5)) / n) * L) ? v : o)); f(k.p, [-k.n[1], k.n[0]], k.n); } };
  reparte(MURO_A, 5, 0.12, 0.95, (p, t, n) => mueble(p[0] + n[0] * 0.14, p[1] + n[1] * 0.14, t, media(p[1]) + 0.68, 0.8, 0.2, 0.18, '#b5583a', MAT.liso));
  reparte(MURO_B, 3, 0.2, 0.7, (p, t, n) => mueble(p[0] + n[0] * 0.14, p[1] + n[1] * 0.14, t, alta(p[1]) + 0.78, 0.8, 0.2, 0.18, '#b5583a', MAT.liso));
  reparte(MURO_A, 4, 0.1, 0.9, (p, t, n) => { const x = p[0] - n[0] * 0.7, z = p[1] - n[1] * 0.7, y = media(p[1]); for (const w of [-0.125, 0, 0.125]) mueble(x + n[0] * w, z + n[1] * w, t, y + 0.42, 2.1, 0.105, 0.045, matiz('#7a6b5a', azar(x + w * 9), 0.14).getStyle(), MAT.madera); for (const s of [-0.85, 0.85]) { mueble(x + t[0] * s, z + t[1] * s, t, y + 0.385, 0.035, 0.36, 0.035, '#26282a', MAT.metal); for (const w of [-0.155, 0.155]) mueble(x + t[0] * s + n[0] * w, z + t[1] * s + n[1] * w, t, y - 0.02, 0.035, 0.035, 0.41, '#26282a', MAT.metal); } });
  // ---- Umbral de hormigón ante la portada de La Iglesia 1 (2994901), visto en Street View: salva el desnivel del adoquín bajo la puerta ----
  { const top = alturaTerreno(d, -43.8, 15) + 0.17; mueble(-43, 14.66, [0.966, -0.26], top - 0.5, 2.1, 0.55, 0.5, '#98928a', MAT.hormigon); }
  manto(m, PASO, (x, z) => altoPaso(d, x, z), MAT.hormigon, '#928c81', 0.03);
  { const l: P2[] = [[-12.55, 2.5], [-12.7, -4.05], [-8.8, -7.4], [-9.2, -9.2]]; m.con(MAT.hormigon, () => anda(l).forEach((A, k, q) => { const B = q[k + 1]; if (B) m.quad([A.p[0], altoPaso(d, ...A.p), A.p[1]], [B.p[0], altoPaso(d, ...B.p), B.p[1]], [B.p[0], 1.2, B.p[1]], [A.p[0], 1.2, A.p[1]], '#99938a', [-A.n[0], 0, -A.n[1]]); })); }
  m.con(MAT.hormigon, () => { for (let z = 2.4; z < 10.6; z += 0.82) { const b = Math.min(10.6, z + 0.82), xa = perfil(ESTE_D, z) - 0.12, xb = perfil(ESTE_D, b) - 0.12; m.quad([xa, cota(d, xa, z) + 0.012, z], [xb, cota(d, xb, b) + 0.012, b], [-12.2, ALTO_P + 0.012, b], [-12.2, ALTO_P + 0.012, z], '#928c81', ARRIBA); } });
  // ---- Parque de la fuente: suelo y muro de mampostería sobre la calle Baja ----
  m.con(MAT.hormigon, () => { const c = PARQUE.reduce((o, p) => [o[0] + p[0] / PARQUE.length, o[1] + p[1] / PARQUE.length] as P2, [0, 0] as P2); PARQUE.forEach((a, k) => { const b = PARQUE[(k + 1) % PARQUE.length]; m.tri([c[0], ALTO_P, c[1]], [a[0], ALTO_P, a[1]], [b[0], ALTO_P, b[1]], '#8f897c', ARRIBA); }); });
  murete(m, segs, [...MURO_P, [-3, -7.5], [-9, -7.5], [-12.8, -4]], (q) => alturaTerreno(d, q.p[0] + q.n[0] * 0.4, q.p[1] + q.n[1] * 0.4), () => ALTO_P + 0.12, 0.4, '#a8906f', 2, '#8f8674', () => ALTO_P); baranda(m, segs, MURO_P, () => ALTO_P + 0.16, 0.85);
}

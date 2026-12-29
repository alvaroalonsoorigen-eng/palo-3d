/** Plaza Mayor de Palo: tres alturas (calle alta de La Iglesia, plaza y calle baja del pilón), sus dos muros con barandilla y el parque de la fuente.
 *  Visto en Street View (abril de 2025) y en las fotos del Catastro; líneas leídas en la ortofoto del IGN. La malla del terreno (un punto cada 5 m) no distingue
 *  los tres planos: scripts/palo_suelos.py la hunde bajo la plaza y aquí se dibuja el suelo de verdad.
 *  ESTIMADO: cotas entre los puntos medidos (4,35 y 4,85 al pie del Ayuntamiento; 7,9 en la calle alta) y suelo del parque. */
import { alturaTerreno, azar, dentro, registrarSuelo, type Datos } from '../../datos';
import { MAT, matiz, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { anda, ARRIBA, baranda, murete, perfil, type P2 } from './suelos-kit';

type T = [number, number][];
/** Muro alto (B) y muro bajo (A), de norte a sur. Los 4 primeros metros del alto, pegados al Ayuntamiento, van con su terraza (zona plaza). */
export const MURO_B: P2[] = [[-35.2, 13.9], [-32.7, 18], [-31, 22.6], [-28.7, 28.2], [-26.9, 33.3], [-23.6, 42]];
export const MURO_A: P2[] = [[-23, 5.4], [-22.3, 8], [-21.3, 13.8], [-20.3, 19.6], [-19.3, 25.3]];
const inv = (l: P2[]): T => l.map(([x, z]) => [z, x]), XB: T = [[9.87, -35.97], ...inv(MURO_B)], XA = inv(MURO_A), xB = (z: number) => perfil(XB, z), xA = (z: number) => perfil(XA, z);
const N = -6, S = 51, FA = 25.3, FB = 42;
/** Bordes oeste y este del suelo dibujado; donde hay casa se meten 30 cm debajo. */
const OESTE_U: T = [[10.2, -39.6], [14, -41.5], [22, -41.5], [25.5, -40.5], [28.5, -36], [40, -29.9], [46, -27.4]], OESTE_M: T = [[-6, -32.8], [-3.3, -32.1], [8.6, -29.6], [10.2, -35.9]], OESTE_S: T = [[42, -29.1], [45.6, -27.1], [48.3, -25.4], [51, -23.7]];
const ESTE_N: T = [[-6, -26.2], [-3, -25.5], [5.4, -23.4]], ESTE_D: T = [[2, -12.8], [11, -12.6], [14.5, -13.7], [24, -13.2], [26, -14.4], [39.4, -14.5]], ESTE_R: T = [[39.4, -16.7], [42.3, -15.2], [45, -13.8], [46.6, -11.5], [47.4, -11.4], [48.4, -14], [50.2, -17.4], [51, -17.2]];
const COTA_U: T = [[17, 7.9], [22, 7.45], [28, 6.5], [34, 5.55], [39, 4.6], [43, 3.95]], COTA_M: T = [[-6, 4.9], [-3.3, 4.8], [4.7, 4.42], [8.6, 4.32], [16, 4.2], [25, 4.05], [34, 3.95], [43, 3.75], [51, 3.3]], COTA_D: T = [[4, 2.65], [10, 2.5], [15, 2.45], [20, 2.75], [25.3, 3.2], [31, 3.3], [38, 3.15], [45, 2.95], [51, 2.9]];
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
  return w ? y + (alturaTerreno(d, x, z) + 0.15 - y) * w : y;
}
/** Parque de la fuente: explanada al nivel de la calle baja, sostenida por el muro de piedra de la calle Baja. */
export const MURO_P: P2[] = [[-12.4, 10.6], [-8, 8.6], [-2.2, 4.8], [1.8, 1.9], [3.3, 0.6], [4, -0.9], [4, -2.6], [3.2, -5.4]];
const PARQUE: P2[] = [[-12.6, 4.2], ...MURO_P, [-3, -7.5], [-9, -7.5], [-12.8, -4]], PLANO = PARQUE.flat(), ALTO_P = 2.45;
const enPlaza = (x: number, z: number) => {
  if (z < N || z > S) return false; const q = zonaDe(x, z);
  if (q === 'U') return x > perfil(OESTE_U, z); if (q === 'D') return z > 2 && x < perfil(ESTE_D, z);
  if (x < (z < 10.2 ? perfil(OESTE_M, z) : z < FB ? xB(z) : perfil(OESTE_S, z))) return false;
  return x < (z < 5.4 ? perfil(ESTE_N, z) : z < FA ? xA(z) : z < 39.4 ? perfil(ESTE_D, z) : perfil(ESTE_R, z));
};
export function preparaPlaza(d: Datos) {
  registrarSuelo(d, { x0: -42, x1: -11, z0: N, z1: S, dentro: enPlaza, y: (x, z) => cota(d, x, z) - 0.02 });
  registrarSuelo(d, { x0: -13, x1: 4.2, z0: -7.6, z1: 10.8, dentro: (x, z) => dentro(x, z, PLANO), y: () => ALTO_P });
}

export function mallaPlaza(d: Datos, m: Malla, segs: Segmento[]) {
  // ---- Suelo: filas de medio metro a un metro entre los dos bordes de cada plano ----
  const paño = (z0: number, z1: number, a: (z: number) => number, b: (z: number) => number, q: Zona) => {
    const n = Math.max(1, Math.round((z1 - z0) / 1)), V = (z: number, t: number): V3 => { const x = a(z) + (b(z) - a(z)) * t; return [x, cota(d, x, z, q), z]; };
    for (let j = 0; j < n; j++) { const za = z0 + ((z1 - z0) * j) / n, zb = z0 + ((z1 - z0) * (j + 1)) / n, k = Math.max(1, Math.round(Math.max(b(za) - a(za), b(zb) - a(zb)) / 1.2));
      for (let i = 0; i < k; i++) {
        const p = V(za, i / k), r = V(za, (i + 1) / k), s = V(zb, (i + 1) / k), t = V(zb, i / k), cx = (p[0] + s[0]) / 2, cz = (za + zb) / 2;
        // Losas irregulares ante el Ayuntamiento (Street View); adoquín en la calle alta; hormigón por paños en lo demás.
        const losa = q === 'M' && cz > 4.5 && cz < 11 && cx < -24, mat = q === 'U' ? MAT.adoquin : losa ? MAT.losa : MAT.hormigon;
        const c = q === 'U' ? '#87847e' : losa ? '#8b8375' : matiz(cx > -26 && cx < -20.5 && cz > 13 && cz < 24 ? '#a19c91' : '#918c81', azar(Math.floor(cx / 4.5) * 31 + Math.floor((cz + cx * 0.3) / 5) * 7), 0.045);
        m.con(mat, () => { m.giro = 0.3; m.quad(p, r, s, t, c, ARRIBA); m.giro = 0; });
      } }
  };
  paño(N, 5.4, (z) => perfil(OESTE_M, z), (z) => perfil(ESTE_N, z), 'M'); paño(5.4, 10.2, (z) => perfil(OESTE_M, z), xA, 'M'); paño(10.2, FA, xB, xA, 'M'); paño(FA, 39.4, xB, (z) => perfil(ESTE_D, z), 'M'); paño(39.4, FB, xB, (z) => perfil(ESTE_R, z), 'M'); paño(FB, S, (z) => perfil(OESTE_S, z), (z) => perfil(ESTE_R, z), 'M');
  paño(10.2, FB, (z) => perfil(OESTE_U, z), xB, 'U'); paño(2, 5.4, (z) => perfil(ESTE_N, z) + 0.3, (z) => perfil(ESTE_D, z), 'D'); paño(5.4, FA, xA, (z) => perfil(ESTE_D, z), 'D');
  // ---- Muro alto: enfoscado gris liso, corona escalonada y barandilla negra ----
  const alta = (z: number) => perfil(COTA_U, z), media = (z: number) => perfil(COTA_M, z);
  murete(m, segs, MURO_B, (q) => media(q.p[1]), (q) => alta(q.p[1]) + 0.14, 0.26, '#a39c94', 3, '#a8a298', (q) => alta(q.p[1])); baranda(m, segs, MURO_B, (q) => alta(q.p[1]) + 0.18);
  // ---- Muro bajo: hormigón manchado, con barandilla ----
  murete(m, segs, MURO_A, (q) => perfil(COTA_D, q.p[1]), (q) => media(q.p[1]) + 0.04, 0.28, '#9c8f7e', 3, '#a39c90', (q) => media(q.p[1])); baranda(m, segs, MURO_A, (q) => media(q.p[1]) + 0.08);
  // ---- Borde junto a la calle Barrio: barandilla curva sobre el patio hundido de la casa 3094901 ----
  const R: P2[] = [[-16.7, 39.4], [-15.2, 42.3], [-13.8, 45], [-11.6, 46.5]], baja = (x: number, z: number) => alturaTerreno(d, x, z);
  murete(m, segs, R, (q) => cota(d, q.p[0], q.p[1], 'M'), (q) => cota(d, q.p[0], q.p[1], 'M') + 0.1, 0.2, '#9a9184', 3, '#a39c90', (q) => baja(q.p[0] + 0.4, q.p[1] - 0.3)); baranda(m, segs, R, (q) => cota(d, q.p[0], q.p[1], 'M') + 0.14);
  // ---- Aceras estrechas con bordillo: al pie del Ayuntamiento y ante las casas del este ----
  const acera = (l: P2[], ancho: number, lado: number, alto: number) => { for (let k = 0; k + 1 < l.length; k++) { const [a, b] = [l[k], l[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P2 = [((b[1] - a[1]) / L) * lado, (-(b[0] - a[0]) / L) * lado], r = Math.max(1, Math.round(L / 1.2)); m.con(MAT.hormigon, () => { for (let i = 0; i < r; i++) { const e = (t: number, v: number, h: number): V3 => { const x = a[0] + (b[0] - a[0]) * t + n[0] * v, z = a[1] + (b[1] - a[1]) * t + n[1] * v; return [x, cota(d, x, z) + h, z]; }, s = i / r, t = (i + 1) / r;
    m.quad(e(s, -0.1, alto), e(t, -0.1, alto), e(t, ancho - 0.12, alto), e(s, ancho - 0.12, alto), '#98928a', ARRIBA); m.quad(e(s, ancho - 0.12, alto + 0.005), e(t, ancho - 0.12, alto + 0.005), e(t, ancho, alto + 0.005), e(s, ancho, alto + 0.005), '#aaa498', ARRIBA); m.quad(e(s, ancho, -0.1), e(t, ancho, -0.1), e(t, ancho, alto + 0.005), e(s, ancho, alto + 0.005), '#aaa498', [n[0], 0, n[1]]);
    if (!i || i === r - 1) { const o = i ? t : s, g = i ? 1 : -1; m.quad(e(o, 0, -0.1), e(o, ancho, -0.1), e(o, ancho, alto), e(o, 0, alto), '#aaa498', [((b[0] - a[0]) / L) * g, 0, ((b[1] - a[1]) / L) * g]); } } }); } };
  acera([[-31.7, -3.1], [-29.35, 8.5]], 0.55, 1, 0.12); acera([[-14.05, 15.2], [-13.5, 23.6]], 0.95, -1, 0.12);
  // ---- Jardineras naranjas colgadas de las dos barandillas y bancos negros sobre el muro bajo (contados en Street View; reparto a intervalos iguales) ----
  const mueble = (x: number, z: number, u: P2, y: number, l: number, w: number, h: number, c: string, mat: number) => { const v: P2 = [-u[1], u[0]], e = (a: number, b: number, k: number): V3 => [x + u[0] * a + v[0] * b, y + k, z + u[1] * a + v[1] * b], L = l / 2, W = w / 2; m.con(mat, () => { for (const s of [1, -1]) { m.quad(e(-L, W * s, 0), e(L, W * s, 0), e(L, W * s, h), e(-L, W * s, h), c, [v[0] * s, 0, v[1] * s]); m.quad(e(L * s, -W, 0), e(L * s, W, 0), e(L * s, W, h), e(L * s, -W, h), c, [u[0] * s, 0, u[1] * s]); } m.quad(e(-L, -W, h), e(L, -W, h), e(L, W, h), e(-L, W, h), c, ARRIBA); m.quad(e(-L, -W, 0), e(L, -W, 0), e(L, W, 0), e(-L, W, 0), c, [0, -1, 0]); }); };
  const reparte = (l: P2[], n: number, de: number, a: number, f: (p: P2, t: P2, n: P2) => void) => { const q = anda(l, 0.5), L = q[q.length - 1].s; for (let i = 0; i < n; i++) { const k = q.reduce((o, v) => (Math.abs(v.s - (de + ((a - de) * (i + 0.5)) / n) * L) < Math.abs(o.s - (de + ((a - de) * (i + 0.5)) / n) * L) ? v : o)); f(k.p, [-k.n[1], k.n[0]], k.n); } };
  reparte(MURO_A, 5, 0.12, 0.95, (p, t, n) => mueble(p[0] + n[0] * 0.14, p[1] + n[1] * 0.14, t, media(p[1]) + 0.68, 0.8, 0.2, 0.18, '#b5583a', MAT.liso));
  reparte(MURO_B, 3, 0.2, 0.7, (p, t, n) => mueble(p[0] + n[0] * 0.14, p[1] + n[1] * 0.14, t, alta(p[1]) + 0.78, 0.8, 0.2, 0.18, '#b5583a', MAT.liso));
  reparte(MURO_A, 4, 0.1, 0.9, (p, t, n) => { const x = p[0] - n[0] * 0.7, z = p[1] - n[1] * 0.7, y = media(p[1]); mueble(x, z, t, y + 0.42, 1.7, 0.36, 0.05, '#26282a', MAT.metal); for (const s of [-0.65, 0.65]) mueble(x + t[0] * s, z + t[1] * s, t, y, 0.05, 0.3, 0.42, '#26282a', MAT.metal); });
  // ---- Umbral de hormigón ante la portada de La Iglesia 1 (2994901), visto en Street View: salva el desnivel del adoquín bajo la puerta ----
  { const top = alturaTerreno(d, -43.8, 15) + 0.17; mueble(-43, 14.66, [0.966, -0.26], top - 0.5, 2.1, 0.55, 0.5, '#98928a', MAT.hormigon); }
  // ---- Parque de la fuente: suelo y muro de mampostería sobre la calle Baja ----
  m.con(MAT.hormigon, () => { const c = PARQUE.reduce((o, p) => [o[0] + p[0] / PARQUE.length, o[1] + p[1] / PARQUE.length] as P2, [0, 0] as P2); PARQUE.forEach((a, k) => { const b = PARQUE[(k + 1) % PARQUE.length]; m.tri([c[0], ALTO_P, c[1]], [a[0], ALTO_P, a[1]], [b[0], ALTO_P, b[1]], '#8f897c', ARRIBA); }); });
  murete(m, segs, [...MURO_P, [-3, -7.5], [-9, -7.5], [-12.8, -4]], (q) => alturaTerreno(d, q.p[0] + q.n[0] * 0.4, q.p[1] + q.n[1] * 0.4), () => ALTO_P + 0.12, 0.4, '#a8906f', 2, '#8f8674', () => ALTO_P); baranda(m, segs, MURO_P, () => ALTO_P + 0.16, 0.85);
}

/** Plaza Mayor de Palo: Ayuntamiento con su terraza y piezas sueltas de las fachadas de alrededor.
 *  Planta del Catastro, alero del láser del IGN y huecos medidos sobre Street View de abril de 2025 (sin guardar imágenes).
 *  El Catastro deja corto el cuerpo del Ayuntamiento por el sur: tres panorámicas cruzadas, la foto aérea y el láser dan 2,1 m más, y así va.
 *  Banderas, placa, carteles y rótulos de la casita de libros llevan textura: están en AytoTela.tsx.
 *  ESTIMADO: el testero oeste, que solo se ve en escorzo por el callejón (dos ventanas estrechas, zócalo gris). */
import { MAT, type Malla, type V3 } from '../malla';
import { Pared } from '../pared';
import type { Segmento } from '../edificios';
import { cables, contador, ventanaR, type Hueco } from '../carpinteria';
import { jardinera, mata } from '../maceteros';
import { kit } from '../kit';
import { AYTO, AYTO_Y0, MASTILES, SOPORTE } from './aytoDatos';
import { mallaFuente } from './fuente';
import { al, ARRIBA, cuadro, esfera, HIERRO, LABRADA, obra, type P2, Plano, tono, torno, tubo } from '../obra';

type Suelo = (x: number, z: number) => number;
const PINTURA = '#e4c596', PIEDRA = '#978a73', PIEDRAS = ['#8c806a', '#7d725f', '#96896f', '#746c5e', '#8f8168'], NOGAL = '#50382a', PERSIANA = '#6a4a3a', CANTOS = ['#8a806d', '#948770', '#7f7868', '#98896d', '#877e6c', '#8e8168', '#7b7466'], NEGRO = '#202123', HORMIGON = '#a59e90', TEJA = '#696d70', TERRACOTA = '#b4583a';

/** Barandilla de pletina y barrotes negros entre puntos con su cota. */
function barandilla(m: Malla, l: V3[], alto = 1, bajo = 0.1, pata = 0) {
  m.con(MAT.metal, () => { for (let i = 0; i + 1 < l.length; i++) {
    const [a, b] = [l[i], l[i + 1]], L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / 0.13)), q = (t: number, h: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h, a[2] + (b[2] - a[2]) * t];
    for (const h of [bajo, alto - 0.14, alto]) tubo(m, [q(0, h), q(1, h)], h === alto ? 0.024 : 0.014, NEGRO, 4);
    for (let k = 0; k <= n; k++) { const p = k % 14 === 0 || k === n; tubo(m, [q(k / n, p ? -pata : bajo), q(k / n, p ? alto : alto - 0.14)], p ? 0.024 : 0.008, NEGRO, 4); }
  } });
}

export function mallaPlazaPalo(m: Malla, d: Malla, suelo: Suelo): Segmento[] { return [...ayuntamiento(m, d, suelo), ...mallaFuente(m, d, suelo), ...casaAlta(m), ...portada(m, d, suelo), ...anclajes(m, suelo), ...fronton(m, suelo)]; }

function ayuntamiento(m: Malla, d: Malla, suelo: Suelo): Segmento[] {
  const seg: Segmento[] = [], O = obra(m, d), K = kit(m, d, []);
  // Y0: coronación del zócalo de piedra. Las alturas `h` se cuentan desde ella.
  const Y0 = AYTO_Y0, ALTO = 5.1, SUBE = 1.55, r = AYTO;
  const cara = (k: number) => new Plano(r[k], r[(k + 1) % 4], Y0, suelo((r[k][0] + r[(k + 1) % 4][0]) / 2, (r[k][1] + r[(k + 1) % 4][1]) / 2)), W = [0, 1, 2, 3].map(cara), [E, N, O_, S] = W;
  /** Para la carpintería común, que mide de derecha a izquierda. */
  const pared = (P: Plano) => { const b = P.en(P.L, 0, 0); return new Pared(b[0], b[2], -P.u[0], -P.u[2], P.L); };
  const hue = (P: Plano, s0: number, s1: number, h0: number, h1: number): Hueco => ({ a: P.L - s1, b: P.L - s0, y0: Y0 + h0, y1: Y0 + h1 });
  r.forEach((a, k) => seg.push([...a, ...r[(k + 1) % 4]]));

  /** Sillares sin labrar puestos por hiladas, cada uno con su tono y su junta. */
  const hiladas = (P: Plano, s0: number, s1: number, h0: number, h1: number, v: number, sem: number, M = m) => {
    m.con(MAT.enfoscado, () => { P.rect(m, s0, s1, h0 - 0.4, h1, v - 0.012, '#a99c86'); m.quad(P.en(s0, h1, 0), P.en(s1, h1, 0), P.en(s1, h1, v), P.en(s0, h1, v), PIEDRA, ARRIBA); });
    const n = Math.max(1, Math.round((h1 - h0) / 0.24)); P.con(M, LABRADA, () => { for (let i = 0; i < n; i++) { const g = (h1 - h0) / n; let s = s0; for (let k = 0; s < s1 - 0.01; k++) { const w = 0.24 + 0.42 * al(sem + i * 11.3 + k * 4.7), e = s1 - s - w < 0.2 ? s1 : s + w; P.rect(M, s + 0.007, e - 0.007, h0 + i * g + 0.007, h0 + (i + 1) * g - 0.007, v, tono(CANTOS[Math.floor(al(sem + i * 5.1 + k * 9.7) * CANTOS.length)], al(k * 3.3 + i + sem), 0.16)); s = e; } } });
  };
  // ---------- muros con sus huecos ----------
  const V: Record<number, P2[][]> = {
    0: [cuadro(3.55, 5.1, 3.2, 4.46), cuadro(5.55, 9.5, 2.15, 4.46), cuadro(10, 11.62, 3.2, 4.46), cuadro(3.6, 5.12, -0.5, 1.46), cuadro(10, 11.62, -0.46, 1.46)],
    1: [cuadro(2.04, 3.6, 3.2, 4.46), cuadro(2.04, 3.6, 0.62, 1.82)], 2: [cuadro(8, 8.36, 3.55, 4.5), cuadro(10.6, 10.96, 3.55, 4.5)],
    3: [cuadro(2.02, 3.62, 2.45, 4.6), cuadro(6.6, 8.95, 2.45, 4.5), cuadro(6.8, 8.36, 1.12, 2.02)],
  };
  W.forEach((P, k) => {
    const pie = Math.min(suelo(...r[k]), suelo(...r[(k + 1) % 4]), 4.2) - Y0 - 0.5;
    O.comun(P, 3, cuadro(0, P.L, pie, ALTO), V[k], PINTURA, k === 0 ? [0.22, 0.3, 0.22, 0.22, 0.22] : k === 3 ? [0.2, 0.08, 0.14] : 0.2);
    // Zócalo de sillares por hiladas, cortado en las puertas. El costado norte lo lleva solo hasta la ventana y el sur, hasta el muro de la terraza.
    const tramos: [number, number, number][] = k === 0 ? [[0, 3.6, 0], [5.12, 10, 0], [11.62, P.L, 0]] : k === 1 ? [[0, 2.04, 0.12]] : k === 3 ? [[3.9, P.L, 0.68]] : [];
    for (const [a, b, top] of tramos) { hiladas(P, a, b, pie + 0.4, top, 0.035, k * 7 + a); for (const s of [a, b]) m.con(MAT.piedra, () => m.quad(P.en(s, pie, -0.22), P.en(s, pie, 0.03), P.en(s, top, 0.03), P.en(s, top, -0.22), PIEDRA, P.dir(s === a ? -1 : 1, 0, 0))); }
  });
  // Esquinas de piedra, con las hiladas largas y cortas alternadas en cada cara.
  for (let k = 0; k < 4; k++) { const A = W[(k + 3) % 4], B = W[k], n = 14, g = ALTO / n; for (let i = 0; i < n; i++) {
    const larga = i % 2 === 0, a = (larga ? 0.5 : 0.24) + 0.3 * al(i * 3 + k), b = (larga ? 0.24 : 0.48) + 0.3 * al(i * 5 + k * 2), h0 = i * g + 0.008 + 0.03 * al(i * 9.1 + k), h1 = (i + 1) * g - 0.008 - 0.05 * al(i * 6.3 + k), c = tono(PIEDRAS[Math.floor(al(i * 7 + k * 3) * 5)], al(i + k), 0.12);
    A.con(m, LABRADA, () => A.caja(m, A.L - a, A.L + 0.03, h0, h1, -0.02, 0.03, c, 0.008)); B.con(m, LABRADA, () => B.caja(m, -0.03, b, h0, h1, -0.02, 0.03, c, 0.008));
  } }

  // ---------- fachada de la plaza ----------
  const pE = pared(E), pN = pared(N), pS = pared(S), ven = (P: Plano, Q: Pared, s0: number, s1: number, h0: number, h1: number, persiana: number, sem: number, v = 0.2) => {
    const dentro = new Pared(Q.x - Q.nx * v, Q.z - Q.nz * v, Q.ux, Q.uz, Q.L); ventanaR(m, d, dentro, hue(P, s0, s1, h0, h1), { persiana, colorPersiana: PERSIANA, carp: NOGAL, pared: PINTURA, prof: 0.16, sem });
    m.con(MAT.piedra, () => P.caja(m, s0 - 0.08, s1 + 0.08, h0 - 0.075, h0, -v, 0.06, '#8d8068', 0.008)); };
  ven(E, pE, 3.55, 5.1, 3.2, 4.46, 0.98, 1); ven(E, pE, 10, 11.62, 3.2, 4.46, 0.62, 2);
  // Hueco grande del balcón: pared rehundida con la puerta en medio.
  { const P = E; m.con(MAT.enfoscado, () => { P.rect(m, 5.55, 6.72, 2.15, 4.46, -0.3, PINTURA); P.rect(m, 8.14, 9.5, 2.15, 4.46, -0.3, PINTURA); P.rect(m, 6.72, 8.14, 4.36, 4.46, -0.3, PINTURA); });
    const Q = new Pared(pE.x - pE.nx * 0.3, pE.z - pE.nz * 0.3, pE.ux, pE.uz, pE.L); ventanaR(m, d, Q, hue(P, 6.72, 8.14, 2.17, 4.36), { persiana: 0.48, colorPersiana: PERSIANA, carp: NOGAL, pared: PINTURA, prof: 0.16, sem: 3 });
    // Antena de datos con su caja y el cable que baja del mazo por dentro del hueco.
    d.con(MAT.plastico, () => { P.caja(d, 8.24, 8.48, 3.36, 3.64, -0.3, -0.21, '#c3c4bf', 0.01); for (let i = 0; i < 5; i++) P.caja(d, 8.3 + i * 0.032, 8.312 + i * 0.032, 3.39, 3.61, -0.21, -0.2, '#a3a5a1'); P.caja(d, 8.2, 8.24, 3.42, 3.6, -0.3, -0.24, '#d8d8d2'); tubo(d, [P.en(8.4, 3.64, -0.25), P.en(8.4, 4.0, -0.25)], 0.021, '#d9d8cf', 7); tubo(d, [P.en(8.3, 3.64, -0.25), P.en(8.3, 3.73, -0.25)], 0.03, '#d9d8cf', 7);
      tubo(d, [P.en(8.5, 4.8, 0.04), P.en(8.52, 4.6, 0.03), P.en(8.45, 4.47, 0), P.en(8.2, 4.4, -0.26), P.en(8.17, 4.0, -0.28), P.en(8.26, 3.3, -0.28), P.en(8.24, 2.3, -0.28)], 0.012, '#26262a', 5); }); }
  { const s0 = 4.8, s1 = 9.55, v = 0.62, h = 2.15; m.con(MAT.hormigon, () => { E.caja(m, s0, s1, h - 0.16, h, 0, v, '#94866c', 0.015); E.caja(m, s0 + 0.12, s1 - 0.12, h - 0.22, h - 0.16, 0, v - 0.12, '#85785f'); });
    barandilla(m, [E.en(s0 + 0.04, h, 0), E.en(s0 + 0.04, h, v - 0.04), E.en(s1 - 0.04, h, v - 0.04), E.en(s1 - 0.04, h, 0)], 0.95); }
  // Puertas de madera de tablas y sus peldaños.
  const tablas = (P: Plano, s0: number, s1: number, h0: number, h1: number, v: number, dos: boolean) => { const n = Math.round((s1 - s0) / 0.13); m.con(MAT.madera, () => { P.rect(m, s0, s1, h0, h1, v - 0.02, '#3a2218'); for (let k = 0; k < n; k++) { const a = s0 + ((s1 - s0) * k) / n; P.caja(m, a + 0.004, a + (s1 - s0) / n - 0.004, h0 + 0.01, h1 - 0.05, v - 0.02, v, tono('#4a3224', al(k * 3 + s0), 0.1)); } for (const [a, b] of [[s0, s0 + 0.07], [s1 - 0.07, s1]]) P.caja(m, a, b, h0, h1, v - 0.02, v + 0.03, '#4a2a1b'); P.caja(m, s0, s1, h1 - 0.07, h1, v - 0.02, v + 0.03, '#4a2a1b'); if (dos) P.caja(m, (s0 + s1) / 2 - 0.03, (s0 + s1) / 2 + 0.03, h0, h1, v - 0.02, v + 0.018, '#4a2919'); });
    m.con(MAT.metal, () => { const s = dos ? (s0 + s1) / 2 + 0.08 : s1 - 0.16; P.caja(m, s - 0.02, s + 0.02, h0 + 0.88, h0 + 1.1, v, v + 0.012, '#6f6a60'); tubo(m, [P.en(s, h0 + 1.03, v + 0.01), P.en(s, h0 + 1.03, v + 0.05), P.en(s + (dos ? 0.1 : -0.1), h0 + 1.03, v + 0.05)], 0.01, '#6f6a60', 5); }); };
  tablas(E, 3.6, 5.12, -0.5, 1.46, -0.2, true); tablas(E, 10, 11.62, -0.46, 1.46, -0.2, false);
  // Clavos de la puerta principal.
  d.con(MAT.metal, () => { for (const s of [3.78, 4.28, 4.46, 4.94]) for (const h of [-0.28, 0.5, 1.2]) esfera(d, E.en(s, h, -0.195), 0.014, '#2a1d17', 5); });
  const g1 = suelo(...plano2(E, 4.36, 0.5)) - Y0, g2 = suelo(...plano2(E, 10.8, 0.5)) - Y0;
  m.con(MAT.piedra, () => { E.caja(m, 3.6, 5.12, g1 - 0.3, -0.5, -0.2, 0.05, '#b9ae9a', 0.012); if (-0.5 - g1 > 0.18) E.caja(m, 3.55, 5.2, g1 - 0.3, g1 + (-0.5 - g1) / 2, 0.05, 0.3, '#b3a892', 0.012); E.caja(m, 9.98, 11.64, g2 - 0.3, -0.46, -0.2, 0.12, '#b9ae9a', 0.012); });
  // Tres mástiles blancos en abanico sobre una pletina: España, Aragón y la Unión Europea, de izquierda a derecha. Los paños van en AytoTela.tsx.
  m.con(MAT.metal, () => { const [s, h, v] = SOPORTE; E.caja(m, s - 0.15, s + 0.15, h - 0.05, h + 0.05, v, v + 0.02, '#dcdad3', 0.006); MASTILES.forEach(([a, b, c], i) => { const e = (a - s) / 3, q = E.en(s + (i - 1) * 0.085, h, v + 0.02), p = E.en(a, b, c); tubo(m, [E.en(s + (i - 1) * 0.085, h - 0.01, v), E.en(s + (i - 1) * 0.085 + e * 0.12, h + 0.1, v + 0.1)], 0.027, '#e4e2db', 8); tubo(m, [q, p], 0.017, '#e8e6e0', 7); d.con(MAT.plastico, () => { torno(d, p, [[0.017, -0.05], [0.028, -0.045], [0.028, -0.005], [0.04, 0], [0.04, 0.018], [0.001, 0.02]], 9, '#d9d5c6'); }); }); });
  // Farol de fundición, cajas, cables y placa de la calle.
  O.farolPared(E, 1.9, 2.1, 1); contador(m, pE, E.L - 0.95, Y0 + 2.3, 0.3); contador(m, pE, E.L - 1.5, Y0 + 2.3, 0.3); cables(d, pE, Y0 + 4.86, 4);
  m.con(MAT.plastico, () => tubo(m, [E.en(1.16, 4.85, 0.03), E.en(1.16, 2.6, 0.03)], 0.016, '#2b2b2b', 5)); d.con(MAT.plastico, () => tubo(d, [E.en(1.16, 2.62, 0.03), E.en(1.16, 2.2, 0.03), E.en(1.22, 2.0, 0.05), E.en(1.36, 1.96, 0.05), E.en(1.48, 2.1, 0.04), E.en(1.5, 2.31, 0.03)], 0.012, '#2b2b2b', 5));
  // Tubo de obra pintado, del alero a la caja y de esta al pie del farol, y bajante del canalón en la esquina de la terraza.
  m.con(MAT.plastico, () => { tubo(m, [E.en(0.8, 4.9, 0.02), E.en(0.8, 2.72, 0.02)], 0.014, '#d9bd90', 5); tubo(m, [E.en(0.8, 2.3, 0.02), E.en(0.78, 1.86, 0.02), E.en(0.72, 1.8, 0.02), E.en(0.05, 1.8, 0.02)], 0.014, '#d9bd90', 5); tubo(m, [E.en(1.1, 2.68, 0.02), E.en(1.88, 2.68, 0.02)], 0.01, '#d9bd90', 5); });
  { const g = suelo(...plano2(E, -0.1, 0.2)) - Y0; m.con(MAT.plastico, () => tubo(m, [E.en(-0.09, 2.21, 0.08), E.en(-0.09, g - 0.05, 0.08)], 0.045, '#cfc6b4', 8)); d.con(MAT.metal, () => { for (const h of [0.2, 1.6]) torno(d, E.en(-0.09, h, 0.08), [[0.05, 0], [0.05, 0.035]], 8, '#a59c8a'); }); }
  // Rejillas de ventilación del zócalo.
  for (const s of [1.13, 2.24]) { m.con(MAT.vidrio, () => E.rect(m, s - 0.27, s + 0.27, -0.86, -0.6, 0.037, '#1c1b1a')); m.con(MAT.piedra, () => E.caja(m, s - 0.36, s + 0.36, -0.6, -0.44, 0.02, 0.05, '#a08c6a', 0.01)); d.con(MAT.metal, () => { for (let i = -5; i < 6; i++) for (const l of [1, -1]) { const a = Math.max(-0.27, Math.min(0.27, i * 0.054 - 0.13 * l)), b = Math.max(-0.27, Math.min(0.27, i * 0.054 + 0.13 * l)); if (Math.abs(a - b) > 0.2) tubo(d, [E.en(s + a, -0.86, 0.042), E.en(s + b, -0.6, 0.042)], 0.003, '#3a3a3a', 3); } }); m.con(MAT.metal, () => { for (const [a, b, e, f] of [[-0.28, 0.28, -0.875, -0.855], [-0.28, 0.28, -0.615, -0.595], [-0.285, -0.265, -0.87, -0.6], [0.265, 0.285, -0.87, -0.6]]) E.caja(m, s + a, s + b, e, f, 0.03, 0.05, '#3f3a34'); }); }
  // Casita de intercambio de libros sobre su pie.
  { const s = 2.87, v0 = 0.12, v1 = 0.42, g = suelo(...plano2(E, s, 0.3)) - Y0, T = '#2f8793'; m.con(MAT.madera, () => { E.caja(m, s - 0.225, s + 0.225, g - 0.02, g + 0.78, v0, v1, '#1f1a18'); for (const l of [-1, 1]) E.caja(m, s + l * 0.29 - 0.065, s + l * 0.29 + 0.065, g - 0.02, g + 0.012, v0 + 0.03, v1 - 0.03, '#8d9397'); for (const l of [-1, 1]) E.caja(m, s + l * 0.235 - 0.008, s + l * 0.235 + 0.008, g, g + 0.16, v0 + 0.03, v1 - 0.03, '#8d9397'); E.caja(m, s - 0.32, s + 0.32, g + 0.78, g + 1.5, v0, v1, T, 0.01);
      const ap = (a: number, b: number, t: number) => { const c = (a + b) / 2; for (const [p, q] of [[a, c], [b, c]]) { m.quad(E.en(p, g + 1.48, v0 - 0.04), E.en(q, g + t, v0 - 0.04), E.en(q, g + t, v1 + 0.08), E.en(p, g + 1.48, v1 + 0.08), '#4b3d35', ARRIBA); } m.tri(E.en(a, g + 1.48, v1 + 0.02), E.en(b, g + 1.48, v1 + 0.02), E.en(c, g + t, v1 + 0.02), '#5a4a40', E.n); }; ap(s - 0.38, s, 1.68); ap(s, s + 0.38, 1.68); ap(s - 0.24, s + 0.24, 1.78); });
    for (const o of [-1, 1]) { const c = s + o * 0.155; m.con(MAT.vidrio, () => E.rect(m, c - 0.1, c + 0.1, g + 0.86, g + 1.4, v1 + 0.003, '#26343a')); d.con(MAT.tela, () => { for (const b of [0.85, 1.13]) E.caja(d, c - 0.1, c + 0.1, g + b - 0.012, g + b, v1 + 0.003, v1 + 0.012, '#7fae3c'); for (const b of [0.85, 1.13]) for (let i = 0; i < 6; i++) { const a = c - 0.095 + i * 0.031; E.caja(d, a, a + 0.027, g + b, g + b + 0.15 + 0.07 * al(i + b * 9 + o), v1 + 0.003, v1 + 0.006, ['#8c3b34', '#cfc7b2', '#3a5270', '#2c3036', '#3f6a55', '#b9b4a6'][Math.floor(al(i * 3 + b * 7 + o) * 6)]); } }); d.con(MAT.madera, () => { for (const [a, b, e, f] of [[c - 0.13, c - 0.1, 0.82, 1.44], [c + 0.1, c + 0.13, 0.82, 1.44], [c - 0.13, c + 0.13, 0.82, 0.86], [c - 0.13, c + 0.13, 1.37, 1.44]]) E.caja(d, a, b, g + e, g + f, v1, v1 + 0.02, T); E.caja(d, c - 0.05, c + 0.05, g + 0.825, g + 0.84, v1 + 0.02, v1 + 0.032, '#c9a98a'); }); }
    const [x, z] = plano2(E, s, 0.27); seg.push([x - 0.2, z, x + 0.2, z], [x, z - 0.25, x, z + 0.25]); }
  // Medias barricas con planta y bancos de troncos.
  // Barricas cortadas, subidas a la acera, con cuatro varas secas como en la foto.
  const barrica = (x: number, z: number, sem: number) => { const g = suelo(x, z) + 0.12; m.con(MAT.madera, () => torno(m, [x, g, z], [[0.3, -0.02], [0.36, 0.22], [0.365, 0.45], [0.34, 0.45], [0.325, 0.38]], 18, '#43352b')); m.con(MAT.metal, () => { for (const [h, R] of [[0.05, 0.32], [0.2, 0.362], [0.39, 0.37]]) torno(m, [x, g + h, z], [[R, 0], [R + 0.004, 0.04]], 18, '#5d5850'); }); m.con(MAT.tierra, () => torno(m, [x, g, z], [[0.332, 0.38], [0.001, 0.4]], 14, '#4a3b2e'));
    d.con(MAT.madera, () => { for (let i = 0; i < 9; i++) { const a = i * 2.4 + sem, R = 0.05 + 0.15 * al(i + sem), h = 0.3 + 0.28 * al(i * 3.3 + sem), c: V3 = [x + Math.cos(a) * R, g + 0.37, z + Math.sin(a) * R], e: V3 = [x + Math.cos(a) * (R + 0.12), g + 0.38 + h, z + Math.sin(a) * (R + 0.12)], q: V3 = [(c[0] + e[0]) / 2, (c[1] + e[1]) / 2 + 0.04, (c[2] + e[2]) / 2]; tubo(d, [c, q, e], 0.006, '#7d6a4c', 4, 0.003); mata(m, d, [q[0], q[1] - 0.03, q[2]], [1, 0], 0.035, 0.035, { planta: 'arbusto', porte: 0.07, densidad: 0.4, sem: i + sem }); } }); seg.push([x - 0.2, z, x + 0.2, z]); };
  barrica(...plano2(E, 1.62, 0.42), 1); barrica(...plano2(E, 13.5, 0.42), 4);
  // Arbusto grande al pie del muro alto, junto a la terraza.
  { const g = suelo(-33, 17.1) + 0.08; ([[0, 0, 0, 0.34], [-0.28, 0.02, -0.38, 0.28], [0.22, 0.02, 0.34, 0.26], [-0.1, 0.36, -0.18, 0.33], [0.1, 0.4, 0.18, 0.3], [0, 0.76, 0, 0.25]] as const).forEach(([a, h, b, R], i) => mata(m, d, [-33 + a, g + h, 17.1 + b], [0.6, 0.8], R, R * 0.85, { planta: 'arbusto', porte: 0.55, densidad: 0.5, sem: i + 3, verde: ['#4f6b33', '#5f7d3e', '#6f8f4a', '#44602c'] })); }
  for (const [a, b] of [[5.5, 7.55], [7.75, 9.8]]) { const g = Math.max(suelo(...plano2(E, a, 0.5)), suelo(...plano2(E, b, 0.5))) - Y0, tr = '#4a3a2e'; m.con(MAT.madera, () => { for (const s of [a + 0.25, b - 0.25]) { tubo(m, [E.en(s, g + 0.14, 0.2), E.en(s, g + 0.14, 0.85)], 0.15, '#3d3027', 9); for (const v of [0.2, 0.85]) for (let i = 0; i < 9; i++) { const q = (k: number): V3 => E.en(s + 0.148 * Math.cos(k * 0.698), g + 0.14 + 0.148 * Math.sin(k * 0.698), v); m.tri(E.en(s, g + 0.14, v), q(i), q(i + 1), '#8a7456', v > 0.5 ? E.n : E.dir(0, 0, -1)); } E.caja(m, s - 0.05, s + 0.05, g + 0.2, g + 0.92, 0.2, 0.28, tr); }
      for (const v of [0.36, 0.56, 0.75]) E.caja(m, a, b, g + 0.36, g + 0.44, v - 0.09, v + 0.09, tono('#57463a', al(v * 9 + a), 0.12), 0.02); E.caja(m, a, b, g + 0.68, g + 0.86, 0.27, 0.34, tr, 0.02); }); const p = plano2(E, a, 0.55), q = plano2(E, b, 0.55); seg.push([...p, ...q]); }

  // ---------- costado norte ----------
  ven(N, pN, 2.04, 3.6, 3.2, 4.46, 0.4, 5); ven(N, pN, 2.04, 3.6, 0.62, 1.82, 0.02, 6);
  m.con(MAT.plastico, () => tubo(m, [N.en(0.8, 4.92, 0.07), N.en(0.8, suelo(...plano2(N, 0.8, 0.3)) - Y0, 0.07)], 0.045, '#dcb987', 8));

  // Zócalo de cemento gris del costado norte, desde la ventana, y del callejón: sigue la pendiente del suelo.
  const cemento = (P: Plano, s0: number, s1: number, alto: number) => m.con(MAT.hormigon, () => { const n = Math.max(1, Math.round(s1 - s0)), y = (s: number) => suelo(...plano2(P, s, 0.5)) - Y0; for (let i = 0; i < n; i++) { const a = s0 + ((s1 - s0) * i) / n, b = s0 + ((s1 - s0) * (i + 1)) / n; m.quad(P.en(a, y(a) - 0.5, 0.02), P.en(b, y(b) - 0.5, 0.02), P.en(b, y(b) + alto, 0.02), P.en(a, y(a) + alto, 0.02), '#7f796e', P.n); m.quad(P.en(a, y(a) + alto, 0), P.en(b, y(b) + alto, 0), P.en(b, y(b) + alto, 0.02), P.en(a, y(a) + alto, 0.02), '#7f796e', ARRIBA); } });
  cemento(O_, 0.05, O_.L - 0.05, 0.75);
  // Escalera de la fachada norte: tres peldaños, rellano en cuesta bajo la ventana, tres peldaños más y salida al callejón. Pasamanos doble en la pared y barandilla de barrotes fuera.
  { const g = (s: number) => suelo(...plano2(N, s, 0.7)) - Y0, f = 1.3, fin = 5.6, A = g(0.3), B = Math.max(g(fin) + 0.1, A + 0.75), c0 = A + 0.48, c1 = Math.max(c0 + 0.12, B - 0.48), col = '#8f897b', y = (s: number) => (s < 1.35 ? A + 0.16 * Math.max(0, Math.min(3, Math.ceil((s - 0.3) / 0.35))) : s < 2.95 ? c0 + ((c1 - c0) * (s - 1.35)) / 1.6 : s < 4 ? c1 + ((B - c1) * Math.ceil((s - 2.949) / 0.35)) / 3 : B), t = (s: number) => (s < 1.35 ? A + (0.48 * Math.max(0, s - 0.3)) / 1.05 : s < 2.95 ? c0 + ((c1 - c0) * (s - 1.35)) / 1.6 : s < 4 ? c1 + ((B - c1) * (s - 2.95)) / 1.05 : B);
    m.con(MAT.hormigon, () => { for (const [s0, h0, paso] of [[0.3, A, 0.16], [2.95, c1, (B - c1) / 3]] as const) for (let i = 0; i < 3; i++) N.caja(m, s0 + i * 0.35, s0 + 1.05, A - 0.4, h0 + paso * (i + 1), 0, f, col, 0.012);
      for (const [a, b] of [[1.35, 2.95], [4, fin]]) { m.quad(N.en(a, y(a + 0.001), 0), N.en(b, y(b - 0.001), 0), N.en(b, y(b - 0.001), f), N.en(a, y(a + 0.001), f), col, ARRIBA); m.quad(N.en(a, A - 0.4, f), N.en(b, A - 0.4, f), N.en(b, y(b - 0.001), f), N.en(a, y(a + 0.001), f), '#857f72', N.n); } });
    barandilla(m, [0.42, 1.4, 2.95, 4, fin].map((s) => N.en(s, t(s), f + 0.03)), 0.95, 0.2, 0.3);
    m.con(MAT.metal, () => { const l = [0.12, 1.4, 2.95, 4, fin]; for (const h of [0.62, 0.92]) tubo(m, l.map((s) => N.en(s, t(s) + h, 0.1)), 0.022, NEGRO, 5); for (const s of [0.12, fin]) { tubo(m, [N.en(s, t(s) + 0.62, 0.1), N.en(s, t(s) + 0.92, 0.1)], 0.022, NEGRO, 5); tubo(m, [N.en(s, t(s) + 0.62, 0.1), N.en(s, t(s) + 0.62, 0)], 0.022, NEGRO, 5); } for (const s of [0.7, 1.9, 3.4, 4.8]) for (const h of [0.6, 0.9]) tubo(m, [N.en(s, t(s) + h, 0), N.en(s, t(s) + h, 0.1)], 0.011, NEGRO, 4); });
    // Remate en lazo de la barandilla exterior y pie intermedio del pasamanos, como en la foto.
    m.con(MAT.metal, () => { const p = (s: number, h: number): V3 => N.en(s, t(0.42) + h - (0.42 - s) * 0.46, f + 0.03); tubo(m, [p(0.42, 0.95), p(0.02, 0.95), p(0.02, 0.62), p(0.42, 0.62)], 0.022, NEGRO, 5); tubo(m, [N.en(2.3, t(2.3), 0.1), N.en(2.3, t(2.3) + 0.92, 0.1)], 0.022, NEGRO, 5); });
    cemento(N, 3.6, N.L - 0.05, 0.75); seg.push([...plano2(N, 0.42, f), ...plano2(N, fin, f)]); }

  // ---------- testero oeste, sobre el callejón ----------
  for (const [a, k] of [[8, 11], [10.6, 12]]) ven(O_, pared(O_), a, a + 0.36, 3.55, 4.5, 0.05, k);
  // Armario gris, tubos que cruzan el callejón a la casa de enfrente y cables, junto a la esquina de la terraza.
  { const L = O_.L; m.con(MAT.metal, () => { O_.caja(m, L - 1.05, L - 0.6, 3.4, 4.1, 0, 0.14, '#a7aaa6', 0.01); }); d.con(MAT.metal, () => { for (const h of [3.55, 3.6, 3.85, 3.9]) for (const s of [-0.95, -0.79]) O_.caja(d, L + s, L + s + 0.09, h, h + 0.018, 0.14, 0.143, '#7d807c'); });
    m.con(MAT.plastico, () => { tubo(m, [O_.en(L - 0.82, 4.1, 0.06), O_.en(L - 0.82, 4.68, 0.06), O_.en(L - 0.8, 4.76, 0.1), O_.en(L - 0.75, 4.78, 0.2), O_.en(L - 0.55, 4.72, 1.72)], 0.035, '#8b8d8a', 7); for (let k = 0; k < 3; k++) tubo(m, Array.from({ length: 7 }, (_, i) => O_.en(L - 0.5 + k * 0.03 - i * 0.01, 4.86 + k * 0.05 - 0.18 * Math.sin((i / 6) * Math.PI), 0.03 + (i / 6) * 1.68)), 0.011, '#26262a', 4); }); }

  // ---------- costado sur y terraza ----------
  const T = 2.45, F = 3.4, S0 = 0.4, SB = 4.75, FR = 4.75, SM = 3.9, S1 = S.L + 0.08;
  // Puerta acristalada de dos hojas con marco de madera.
  { const a = 2.02, b = 3.62, h1 = 4.6, v = -0.2, C = '#54301f'; m.con(MAT.vidrio, () => S.rect(m, a, b, T, h1, v + 0.01, '#2e383d')); m.con(MAT.madera, () => { for (const [s0, s1, e, f] of [[a, a + 0.07, T, h1], [b - 0.07, b, T, h1], [a, b, h1 - 0.08, h1]]) S.caja(m, s0, s1, e, f, v, v + 0.09, C); for (const [s0, s1] of [[a + 0.07, (a + b) / 2], [(a + b) / 2, b - 0.07]]) for (const [p, q, e, f] of [[s0, s0 + 0.09, T + 0.02, h1 - 0.08], [s1 - 0.09, s1, T + 0.02, h1 - 0.08], [s0, s1, T + 0.02, T + 0.16], [s0, s1, h1 - 0.17, h1 - 0.08]]) S.caja(m, p, q, e, f, v, v + 0.06, tono(C, al(p * 3 + e), 0.08)); });
    d.con(MAT.metal, () => { S.caja(d, 2.75, 2.79, T + 0.92, T + 1.14, v + 0.06, v + 0.072, '#b9b6ae'); tubo(d, [S.en(2.77, T + 1.07, v + 0.07), S.en(2.77, T + 1.07, v + 0.12), S.en(2.66, T + 1.07, v + 0.12)], 0.01, '#b9b6ae', 5); }); }
  // Zócalo de cemento a los lados de la puerta, canaleta blanca de los apliques y enchufe exterior.
  m.con(MAT.hormigon, () => { for (const [a, b] of [[0.38, 2.02], [3.62, 4.5]]) S.caja(m, a, b, T, T + 0.4, 0, 0.02, '#7f796e'); }); d.con(MAT.plastico, () => { for (const [a, b, e, f] of [[1.52, 1.545, 4.28, 4.88], [1.52, 5.6, 4.86, 4.885], [5.58, 5.605, 4.28, 4.88]]) S.caja(d, a, b, e, f, 0, 0.018, '#e9e6dd'); S.caja(d, 4.86, 4.98, T + 0.3, T + 0.43, 0, 0.045, '#e3e2dc', 0.01); });
  m.con(MAT.cierre, () => S.rect(m, 6.6, 8.95, T, 4.5, -0.08, '#5a392e'));
  ven(S, pS, 6.8, 8.36, 1.12, 2.02, 0.02, 8, 0.12);
  // Caja gris de la luz, bajo la terraza.
  m.con(MAT.plastico, () => { S.caja(m, 8.62, 9.02, 0.7, 1.2, 0, 0.16, '#b9b8b0', 0.012); S.caja(m, 8.66, 8.98, 0.74, 1.16, 0.16, 0.168, '#aeada5'); });
  for (const s of [1.54, 5.6, 9.6]) O.farolPared(S, s, 3.75, 0.5);
  // El muro va al sesgo, del rincón al borde de la rampa: así cierra con el muro alto de la plaza sin dejar escalón ni rendija.
  const muroT = new Plano(plano2(S, SB, FR), plano2(S, SM, 0), Y0);
  m.con(MAT.hormigon, () => {
    S.caja(m, S0, S1, T - 0.24, T, 0, F, HORMIGON, 0.01); S.caja(m, SM + 0.2, S1 - 0.7, T - 0.42, T - 0.24, 1.9, 2.25, '#8f887b'); S.caja(m, S1 - 1.05, S1 - 0.7, T - 0.5, T - 0.24, 0, F - 0.1, '#8f887b');
    // Muro bajo la terraza, del lado de la calle alta, y macizo de la parte que apoya en ella.
    S.caja(m, S0, SM - 0.35, 0.8, T - 0.24, 0, F, '#a8a196'); });
  muroT.con(m, 3, () => muroT.rect(m, 0, muroT.L, -1.7, T - 0.24, 0, '#a39c94'));
  // Pilar de sillarejo de la esquina.
  { const e = [[S.L - 1.05, 0], [S.L - 1.05, 0.95], [S.L - 0.03, 0.95], [S.L - 0.03, 0]].map(([a, v]) => plano2(S, a, v));
    for (let k = 0; k < 3; k++) { const Q = new Plano(e[k], e[k + 1], Y0); Q.con(m, 2, () => Q.rect(m, 0, Q.L, -1.7, T - 0.24, 0, PIEDRA)); } }
  // Cierre oscuro de lamas, colgado sobre dos ménsulas, con las dos máquinas de clima detrás (se trasluce la rejilla de sus cuatro ventiladores).
  m.con(MAT.metal, () => { S.caja(m, SM + 0.02, 6.6, 0.73, T - 0.25, 0, 0.6, '#27221f', 0.01); for (const s of [SM + 0.02, 5.26, 6.54]) S.caja(m, s, s + 0.06, 0.73, T - 0.25, 0.6, 0.63, '#1c1917'); for (const h of [0.73, T - 0.32]) S.caja(m, SM + 0.02, 6.6, h, h + 0.06, 0.6, 0.63, '#1c1917'); for (const s of [5.15, 6.2]) { S.caja(m, s, s + 0.07, 0.25, 0.73, 0, 0.06, '#1c1917'); tubo(m, [S.en(s + 0.035, 0.28, 0.05), S.en(s + 0.035, 0.73, 0.5)], 0.03, '#1c1917', 4); } });
  d.con(MAT.metal, () => { for (let i = 0; i < 17; i++) S.caja(d, SM + 0.08, 6.54, 0.82 + i * 0.076, 0.835 + i * 0.076, 0.6, 0.612, '#3a332f'); for (const s of [4.67, 5.93]) for (const h of [1.18, 1.82]) for (const R of [0.26, 0.17, 0.08]) tubo(d, Array.from({ length: 17 }, (_, i) => S.en(s + Math.cos(i * 0.3927) * R, h + Math.sin(i * 0.3927) * R, 0.614)), 0.006, '#4b433e', 3); });
  S.con(m, 2, () => S.caja(m, SM, S.L - 1.05, -1.7, -0.62, 0, 0.42, PIEDRA, 0.015));
  // Buzón de correos, pegado al muro cerca del rincón.
  { const g = muroT.L - 1.12; m.con(MAT.metal, () => { muroT.caja(m, g, g + 0.42, 0.88, 1.42, 0, 0.28, '#f0c313', 0.02); muroT.caja(m, g + 0.06, g + 0.36, 1.29, 1.32, 0.28, 0.285, '#3a3423'); muroT.caja(m, g + 0.13, g + 0.29, 1.0, 1.14, 0.28, 0.284, '#e9e4d2'); }); }
  const ty = T; // barandillas de la terraza y rampa de acceso
  const en = (s: number, v: number, h = ty): V3 => S.en(s, h, v);
  barandilla(m, [en(S1 - 0.05, 0.06), en(S1 - 0.05, F - 0.05), en(SB - 0.05, F - 0.05)], 0.9); barandilla(m, [en(S0 + 0.5, 1.3), en(S0 + 0.05, 1.3), en(S0 + 0.05, F - 0.05), en(3.6, F - 0.05)], 0.9);
  // Pasamanos corto de la pared, en el paso de peatones entre el callejón y la terraza.
  m.con(MAT.metal, () => { const p = (s: number, v = 0.09, k = 0): V3 => S.en(s, ty + 0.72 + (s - 0.35) * 0.22 - k, v); tubo(m, [p(0.35, 0.09, 0.09), p(0.35), p(1.0), p(1.35)], 0.022, NEGRO, 5); for (const s of [0.5, 1.25]) tubo(m, [p(s, 0), p(s)], 0.011, NEGRO, 4); });
  { const a = -0.6, b = SB, w = FR - F, hA = suelo(...plano2(S, a, F + 0.7)) - Y0; const q = (s: number, v: number, h: number) => S.en(s, h, v); const hs = (s: number) => hA + ((ty - hA) * (s - a)) / (b - a);
    if (ty - hA > 0.05) { m.con(MAT.hormigon, () => { m.quad(q(a, F, hA), q(b, F, ty), q(b, F + w, ty), q(a, F + w, hA), HORMIGON, ARRIBA); m.quad(q(a, F + w, hA - 1), q(b, F + w, -1.2), q(b, F + w, ty), q(a, F + w, hA), '#a19a90', S.n); m.quad(q(b, F, ty - 0.24), q(b, F + w, ty - 0.24), q(b, F + w, ty), q(b, F, ty), '#a19a90', S.u); m.quad(q(SM + 0.4, F, ty - 0.24), q(b, F, ty - 0.24), q(b, F + w, ty - 0.24), q(SM + 0.4, F + w, ty - 0.24), '#8f887b', [0, -1, 0]); }); }
    barandilla(m, [q(a, F + w + 0.03, hs(a)), q(b - 0.05, F + w + 0.03, ty), q(b - 0.05, F - 0.05, ty)], 0.9, 0.1, 0.25); seg.push([...plano2(S, a, F + w), ...plano2(S, b, F + w)], [...plano2(S, b, F + w), ...plano2(S, b, F)]); }
  seg.push([...plano2(S, SM, 0), ...plano2(S, SB, FR)], [...plano2(S, S0, 0), ...plano2(S, S0, F)], [...plano2(S, S0, F), ...plano2(S, SM, F)], [...plano2(S, S.L - 1.05, 0.95), ...plano2(S, S.L, 0.95)], [...plano2(S, S.L, 0), ...plano2(S, S.L, 0.95)], [...plano2(S, S.L - 1.05, 0), ...plano2(S, S.L - 1.05, 0.95)]);
  // Pérgola de tubo negro con el toldo verde recogido, y cortinas a los lados.
  m.con(MAT.metal, () => { const P = (s: number, v: number, h: number) => S.en(s, h, v), hp = 5.0; for (const s of [4.9, S1 - 0.12]) tubo(m, [P(s, F - 0.12, ty), P(s, F - 0.12, hp)], 0.04, NEGRO, 4); for (const s of [4.9, 6.75, 8.6, S1 - 0.12]) tubo(m, [P(s, 0.02, 4.72), P(s, F - 0.12, hp)], 0.03, NEGRO, 4); tubo(m, [P(4.9, F - 0.12, hp), P(S1 - 0.12, F - 0.12, hp)], 0.04, NEGRO, 4); tubo(m, [P(4.9, 2, 4.86), P(S1 - 0.12, 2, 4.86)], 0.028, NEGRO, 4); });
  m.con(MAT.tela, () => { const f = (s: number, v: number): V3 => S.en(s, 4.68 + v * 0.05 - 0.06 * Math.sin(v * 5), v); for (let i = 0; i < 6; i++) m.quad(f(4.95, i * 0.25 + 0.05), f(S1 - 0.15, i * 0.25 + 0.05), f(S1 - 0.15, i * 0.25 + 0.3), f(4.95, i * 0.25 + 0.3), '#1f4a3c', ARRIBA); for (let i = 0; i < 6; i++) m.quad(f(4.95, i * 0.25 + 0.05), f(S1 - 0.15, i * 0.25 + 0.05), f(S1 - 0.15, i * 0.25 + 0.3), f(4.95, i * 0.25 + 0.3), '#173a2f', [0, -1, 0]);
    S.rect(m, 4.95, S1 - 0.15, 4.42, 4.76, 1.56, '#1f4a3c'); // Cortinas recogidas: un haz estrecho pegado a la pared, atado a media altura.
    for (const s of [5.0, S.L - 0.07]) { torno(m, S.en(s, ty + 0.05, 0.08), [[0.065, 0], [0.05, 0.8], [0.032, 1.0], [0.05, 1.2], [0.07, 2.2]], 9, '#1a4034'); torno(m, S.en(s, ty + 1.02, 0.08), [[0.04, 0], [0.04, 0.05]], 8, '#c9c5b8'); } });
  // Farolas de pie de la terraza.
  for (const [s, v] of [[4.9, F + 0.02], [S1 - 0.12, F + 0.05]]) { const c = S.en(s, ty, v); m.con(MAT.metal, () => torno(m, c, [[0.11, 0], [0.11, 0.1], [0.07, 0.16], [0.07, 0.75], [0.09, 0.8], [0.045, 0.9], [0.038, 2.55], [0.07, 2.6], [0.03, 2.68], [0.03, 2.8]], 12, HIERRO)); O.farol([c[0], c[1] + 2.85, c[2]], S.u, S.n, 1); }
  // Jardineras color teja colgadas de la barandilla y mesas de aluminio con sus sillas.
  for (let i = 0; i < 6; i++) { const p = S.en(5.45 + i * 0.93, ty + 0.05, F + 0.13); jardinera(m, d, p, [S.n[0], S.n[2]], { w: 0.75, c: TERRACOTA }, { planta: 'geranio', porte: 0.16, sem: i }); }
  for (let i = 0; i < 3; i++) { const p = S.en(S1 + 0.12, ty + 0.05, 0.65 + i * 1.0); jardinera(m, d, p, [S.u[0], S.u[2]], { w: 0.75, c: TERRACOTA }, { planta: 'geranio', porte: 0.16, sem: i + 9 }); }
  for (const [s, v] of [[6.3, 2.0], [8.9, 2.05]]) { m.con(MAT.metal, () => { S.caja(m, s - 0.4, s + 0.4, ty + 0.7, ty + 0.73, v - 0.4, v + 0.4, '#c9cccd', 0.006); tubo(m, [S.en(s, ty, v), S.en(s, ty + 0.7, v)], 0.03, '#a5a9ab', 6); for (const a of [0, 1.57]) tubo(m, [S.en(s - 0.3 * Math.cos(a), ty + 0.02, v - 0.3 * Math.sin(a)), S.en(s + 0.3 * Math.cos(a), ty + 0.02, v + 0.3 * Math.sin(a))], 0.018, '#a5a9ab', 4); });
    for (const o of [-1, 1]) { const c = s + o * 0.72; m.con(MAT.plastico, () => { S.caja(m, c - 0.21, c + 0.21, ty + 0.43, ty + 0.46, v - 0.21, v + 0.21, '#26282a'); S.caja(m, c + o * 0.2 - 0.012, c + o * 0.2 + 0.012, ty + 0.5, ty + 0.84, v - 0.21, v + 0.21, '#26282a'); }); m.con(MAT.metal, () => { for (const a of [-0.19, 0.19]) for (const b of [-0.19, 0.19]) tubo(m, [S.en(c + a, ty, v + b), S.en(c + a, ty + (a * o > 0 ? 0.84 : 0.44), v + b)], 0.011, '#b5b9bb', 4); }); } }
  // Parabólicas y antena de la esquina, según Street View: mástil fino propio, separado de la pared y de la cortina, con los dos platos por encima de la barandilla.
  { const M0 = S.L - 0.2, V0 = 0.52, n0: V3 = [0.66, 0.42, 0.62], l0 = Math.hypot(...n0), n = n0.map((v) => v / l0) as V3, lh = Math.hypot(n[0], n[2]), a: V3 = [n[2] / lh, 0, -n[0] / lh], b: V3 = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], ALU = '#b9bcbc';
    m.con(MAT.metal, () => { tubo(m, [S.en(M0, ty, V0), S.en(M0, 4.72, V0)], 0.02, ALU, 7); for (const h of [ty + 0.45, 4.62]) tubo(m, [S.en(M0, h, 0), S.en(M0, h, V0)], 0.012, ALU, 5);
      for (const [h, R, dx] of [[4.4, 0.31, 0], [3.98, 0.21, 0.06]]) { const p0 = S.en(M0, h, V0), c = p0.map((v, i) => v + n[i] * (0.13 + dx)) as V3, q = (t: number, k: number, z: number): V3 => [0, 1, 2].map((i) => c[i] + (a[i] * Math.cos(t) + b[i] * Math.sin(t) * 1.1) * R * k + n[i] * z) as V3;
        for (let i = 0; i < 20; i++) { const t = i * 0.31416, u = t + 0.31416; for (const l of [1, -1]) { const o = n.map((v) => v * l) as V3, co = l > 0 ? '#d3d1ca' : '#c4c2bc'; m.tri(q(0, 0, 0), q(t, 0.5, 0.018), q(u, 0.5, 0.018), co, o); m.quad(q(t, 0.5, 0.018), q(u, 0.5, 0.018), q(u, 1, 0.07), q(t, 1, 0.07), co, o); } m.quad(q(t, 1, 0.07), q(u, 1, 0.07), q(u, 1.03, 0.055), q(t, 1.03, 0.055), '#e2e0da', q(t, 1, 0).map((v, k) => v - c[k]) as V3); }
        // Soporte trasero, brazo inferior y conversor.
        tubo(m, [p0, c], 0.028, '#8d9092', 6); const pie = q(-Math.PI / 2, 0.98, 0.06), bajo = b[1] > 0 ? pie : q(Math.PI / 2, 0.98, 0.06), foco = c.map((v, i) => v + n[i] * R * 1.25 + (bajo[i] - c[i]) * 0.45) as V3; tubo(m, [bajo, foco], 0.009, '#8d9092', 5); tubo(m, [foco, foco.map((v, i) => v - n[i] * 0.1) as V3], 0.026, '#d9d8d2', 7); }
      // Antena de televisión sobre el alero: brazo inclinado, reflector de varillas y directores.
      const o = S.en(S.L - 0.1, 5.75, 1.05), e = (u: number, h: number, v: number): V3 => [o[0] + S.u[0] * u + S.n[0] * v, o[1] + h, o[2] + S.u[2] * u + S.n[2] * v]; tubo(m, [S.en(S.L - 0.1, 4.92, 0.05), S.en(S.L - 0.1, 5.02, 0.3), o], 0.018, '#5c5f61', 6); tubo(m, [e(0, 0, 0.25), e(0, 0.1, -0.7)], 0.011, ALU, 5);
      for (let k = 0; k < 11; k++) { const v = 0.12 - k * 0.075, h = 0.013 + (0.12 - v) * 0.105; tubo(m, [e(-0.11, h, v), e(0.11, h, v)], 0.0045, ALU, 4); } for (const l of [1, -1]) for (let k = 0; k < 6; k++) { const h = l * (0.05 + k * 0.05), v = 0.2 + k * 0.022; tubo(m, [e(-0.25, h, v), e(0.25, h, v)], 0.0045, ALU, 4); } });
    // Cable que baja del mástil a la terraza.
    m.con(MAT.plastico, () => tubo(m, [S.en(M0, 4.1, V0 - 0.02), S.en(M0 + 0.06, 3.72, V0 + 0.05), S.en(M0 - 0.02, 3.62, V0 + 0.03), S.en(M0, 3.3, V0), S.en(M0, ty + 0.05, V0 - 0.03)], 0.007, NEGRO, 4)); }

  // ---------- cubierta a cuatro aguas ----------
  const VU = 0.62, yA = Y0 + ALTO + 0.12, medio = 4.75, norte = 3.4, eje = (k: number): P2 => { const a = r[0], b = r[3], c = r[1], e = r[2], p: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q: P2 = [(c[0] + e[0]) / 2, (c[1] + e[1]) / 2], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) * k) / l, p[1] + ((q[1] - p[1]) * k) / l]; };
  const p = eje(medio), q = eje(E.L - norte), pend = SUBE / 5.35, caida = [pend, SUBE / norte, pend, SUBE / medio], yB = yA - VU * pend, x4 = K.ensanchar(r, VU), v3 = (a: P2, h: number): V3 => [a[0], h, a[1]], yc = yA + SUBE;
  // La textura de teja es ocre: este tono la compensa para que se vea gris, como la real.
  const LISA = '#616a7e'; m.con(MAT.teja, () => { m.quad(v3(x4[0], yB), v3(x4[1], yB), v3(q, yc), v3(p, yc), LISA, ARRIBA); m.quad(v3(x4[2], yB), v3(x4[3], yB), v3(p, yc), v3(q, yc), LISA, ARRIBA); m.tri(v3(x4[1], yB), v3(x4[2], yB), v3(q, yc), LISA, ARRIBA); m.tri(v3(x4[3], yB), v3(x4[0], yB), v3(p, yc), LISA, ARRIBA); });
  W.forEach((P, k) => {
    const a = x4[k], b = x4[(k + 1) % 4], t = 0.09;
    m.con(MAT.madera, () => { m.quad(v3(a, yB - t), v3(b, yB - t), v3(b, yB), v3(a, yB), '#6b5544', P.n); m.quad(v3(a, yB - t), v3(b, yB - t), P.en(P.L, ALTO + 0.12 - t, 0), P.en(0, ALTO + 0.12 - t, 0), '#d9b27a', [0, -1, 0]); });
    // Canecillos pintados del color de la fachada y canalón.
    m.con(MAT.madera, () => { const n = Math.round(P.L / 0.55); for (let i = 0; i <= n; i++) { const s = 0.1 + ((P.L - 0.2) * i) / n, h = ALTO + 0.12 - t, e = VU - 0.06, w = 0.045, A = (u: number, z: number, y: number) => P.en(u, h - z * pend + y, z), c = tono('#dcb57c', al(i * 3 + k), 0.08); m.quad(A(s - w, 0, -0.13), A(s + w, 0, -0.13), A(s + w, e, -0.09), A(s - w, e, -0.09), c, [0, -1, 0]); for (const o of [-1, 1]) m.quad(A(s + o * w, 0, -0.13), A(s + o * w, e, -0.09), A(s + o * w, e, 0), A(s + o * w, 0, 0), c, P.dir(o, 0, 0)); m.quad(A(s - w, e, -0.09), A(s + w, e, -0.09), A(s + w, e, 0), A(s - w, e, 0), c, P.n); } });
    m.con(MAT.metal, () => tubo(m, [v3(K.ensanchar(r, VU + 0.05)[k], yB - 0.03), v3(K.ensanchar(r, VU + 0.05)[(k + 1) % 4], yB - 0.03)], 0.055, '#4b4540', 6));
    O.tejas(P, -0.5, P.L + 0.5, ALTO + 0.12 - VU * pend + 0.02, VU - 0.02, caida[k], [TEJA, '#77787a', '#606468'], 0.106);
  });
  d.con(MAT.barro, () => { const fila = (a: V3, b: V3) => tubo(d, [a, b], 0.09, '#75777a', 6); fila(v3(p, yc), v3(q, yc)); fila(v3(x4[0], yB), v3(p, yc)); fila(v3(x4[3], yB), v3(p, yc)); fila(v3(x4[1], yB), v3(q, yc)); fila(v3(x4[2], yB), v3(q, yc)); });
  // Placas solares, contadas en la foto aérea del IGN: seis y cuatro en el faldón de la plaza y diez, en dos filas, sobre bastidor en el de la terraza.
  const placas = (P: Plano, s0: number, s1: number, v0: number, v1: number, n: number, k: number, pe: number, alza: number) => { for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const A = (s: number, v: number, b = 0) => P.en(s, ALTO + 0.12 + v * pe + alza + b, -v), a = s0 + ((s1 - s0) * i) / n + 0.012, b = s0 + ((s1 - s0) * (i + 1)) / n - 0.012, e = v0 + ((v1 - v0) * j) / k + 0.012, f = v0 + ((v1 - v0) * (j + 1)) / k - 0.012; m.con(MAT.vidrio, () => m.quad(A(a, e), A(b, e), A(b, f), A(a, f), '#1d2a44', ARRIBA)); m.con(MAT.metal, () => { m.quad(A(a, e, -0.045), A(b, e, -0.045), A(b, e), A(a, e), '#b9bdc0', P.n); for (const [s, l] of [[a, -1], [b, 1]]) m.quad(A(s, e, -0.045), A(s, f, -0.045), A(s, f), A(s, e), '#b9bdc0', P.dir(l, 0, 0)); }); }
    m.con(MAT.metal, () => { for (const v of [v0 + 0.25, v1 - 0.25]) tubo(m, [P.en(s0, ALTO + 0.12 + v * pe + alza - 0.07, -v), P.en(s1, ALTO + 0.12 + v * pe + alza - 0.07, -v)], 0.022, '#a9adb0', 4); }); };
  placas(E, 5.0, 10.9, 3.1, 4.75, 6, 1, pend, 0.14); placas(E, 5.2, 9.1, 0.45, 2.1, 4, 1, pend, 0.14); placas(S, 2.7, 7.7, 0.2, 2.3, 5, 2, caida[3], 0.24);
  // Chimenea y tubo de ventilación.
  { const c = 10.9, v = 1.5, g = ALTO + 0.12 + v * pend, w = 0.29; m.con(MAT.enfoscado, () => { E.caja(m, c - w, c + w, g - 0.25, g + 1.2, -v - w, -v + w, '#d2bd92'); m.quad(E.en(c - w, g - 0.25, -v - w), E.en(c + w, g - 0.25, -v - w), E.en(c + w, g + 1.2, -v - w), E.en(c - w, g + 1.2, -v - w), '#d2bd92', E.dir(0, 0, -1)); });
    // Sombrerete de lamas de hormigón.
    m.con(MAT.hormigon, () => { for (let i = 0; i < 4; i++) { const h = g + 1.2 + i * 0.13, e = i ? 0.33 : 0.37; for (const z of [0]) E.caja(m, c - e, c + e, h, h + 0.055, -v - e, -v + e + z, '#6d6862'); m.quad(E.en(c - e, h, -v - e), E.en(c + e, h, -v - e), E.en(c + e, h + 0.055, -v - e), E.en(c - e, h + 0.055, -v - e), '#6d6862', E.dir(0, 0, -1)); for (const a of [-0.24, 0.24]) for (const b of [-0.24, 0.24]) if (i < 3) E.caja(m, c + a - 0.04, c + a + 0.04, h + 0.055, h + 0.13, -v + b - 0.04, -v + b + 0.04, '#5d5852'); } }); }
  // Bajantes y acometida: cables de la esquina norte a la casa de enfrente y a la de la calle La Iglesia.
  { const q: V3 = E.en(E.L - 0.05, 4.5, 0.06), va = (b: V3, k: number, sag: number) => m.con(MAT.plastico, () => tubo(m, Array.from({ length: 9 }, (_, i): V3 => { const t = i / 8; return [q[0] + (b[0] - q[0]) * t, q[1] - k * 0.12 + (b[1] - q[1]) * t - sag * 4 * t * (1 - t), q[2] + (b[2] - q[2]) * t]; }), 0.012, '#232326', 4)); m.con(MAT.metal, () => { E.caja(m, E.L - 0.09, E.L - 0.01, 4.05, 4.56, 0.03, 0.08, '#8f9294'); }); d.con(MAT.plastico, () => { for (const h of [4.42, 4.1]) E.caja(d, E.L - 0.13, E.L + 0.02, h, h + 0.11, 0.08, 0.17, '#d4d2ca', 0.01); });
    for (let k = 0; k < 3; k++) va([-33.12, Y0 + 5.2 - k * 0.15, -8.22], k, 0.12); for (let k = 0; k < 2; k++) va([-25.32, Y0 + 4.75 - k * 0.14, -3], k, 0.2); }
  // Parrilla con ruedas arrimada a la casa de la calle La Iglesia y arbolillo al pie de la rampa.
  { const P = new Plano([-40.55, 15.0], [-39.15, 14.72], 0), y = Math.max(suelo(-40.4, 14.9), suelo(-39.2, 14.9)); m.con(MAT.metal, () => { P.caja(m, 0, 1.43, y + 0.62, y + 0.68, -0.4, 0.4, '#77736d', 0.01); for (const [a, b, e, f] of [[0, 1.43, -0.4, -0.37], [0, 1.43, 0.37, 0.4], [0, 0.03, -0.4, 0.4], [1.4, 1.43, -0.4, 0.4]]) P.caja(m, a, b, y + 0.68, y + 0.76, e, f, '#4b4642'); for (const s of [0.06, 1.37]) for (const v of [-0.34, 0.34]) { const [x, , z] = P.en(s, 0, v), g = suelo(x, z); tubo(m, [[x, y + 0.63, z], [x, g + 0.12, z]], 0.02, '#4b4642', 5); P.caja(m, s - 0.06, s + 0.06, g, g + 0.12, v - 0.02, v + 0.02, '#2a2828'); } for (const v of [-0.34, 0.34]) tubo(m, [P.en(0.06, y + 0.3, v), P.en(1.37, y + 0.3, v)], 0.015, '#4b4642', 4); }); const a = P.en(0, 0, 0), b = P.en(1.43, 0, 0); seg.push([a[0], a[2], b[0], b[2]]); }
  // Parterre del arbolillo: el triángulo entre la rampa y el muro alto, con bordillo y hierba.
  { const q: P2[] = [[-35.5, 16.92], [-34.6, 18.1], [-33.0, 17.75], [-33.75, 16.55]], y = (p: P2, k: number): V3 => [p[0], suelo(...p) + k, p[1]]; m.con(MAT.hierba, () => { m.quad(y(q[0], 0.1), y(q[1], 0.1), y(q[2], 0.1), y(q[3], 0.1), '#7d8a4e', ARRIBA); }); for (const [a, b] of [[q[0], q[1]], [q[1], q[2]]]) { const B = new Plano(a, b, 0), h = suelo(...a), g = suelo(...b); m.con(MAT.hormigon, () => B.caja(m, -0.05, B.L + 0.05, Math.min(h, g) - 0.1, Math.max(h, g) + 0.14, -0.06, 0.06, '#9a9488', 0.01)); } }
  { const x = -34.6, z = 17.4, g = suelo(x, z), T0: V3 = [x, g - 0.1, z], K1: V3 = [x + 0.06, g + 1.75, z - 0.05]; m.con(MAT.madera, () => { tubo(m, [T0, [x + 0.05, g + 0.9, z], K1], 0.05, '#a08d6c', 7, 0.04); [[0.75, 0.55, 0.2], [-0.5, 0.75, 0.25], [0.3, 0.6, -0.7], [-0.25, 0.45, 0.7], [0.15, 0.95, 0]].forEach(([a, h, b], i) => { const e: V3 = [K1[0] + a, K1[1] + h, K1[2] + b]; tubo(m, [K1, [K1[0] + a * 0.55, K1[1] + h * 0.4, K1[2] + b * 0.55], e], 0.026, '#a08d6c', 5, 0.012); for (const t of [0.75, 1]) mata(m, d, [K1[0] + a * t, K1[1] + h * t - 0.06, K1[2] + b * t], [1, 0], 0.1, 0.1, { planta: 'arbusto', porte: 0.16, densidad: 0.5, sem: i + t, verde: ['#8fae4a', '#9dba58', '#7f9f40', '#a9c265'] }); }); }); seg.push([x - 0.1, z, x + 0.1, z], [x, z - 0.1, x, z + 0.1]); }

  return seg;
}
const plano2 = (P: Plano, s: number, v: number): P2 => { const [x, , z] = P.en(s, 0, v); return [x, z]; };

/** Hueco sencillo pegado a una pared que el motor trata como medianera (cuerpo alto que asoma sobre un cobertizo). */
function huecoAlto(m: Malla, P: Plano, s: number, w: number, h0: number, h1: number, marco: string, c = '#2b2c2c') { m.con(MAT.vidrio, () => P.rect(m, s - w / 2, s + w / 2, h0, h1, 0.012, c)); m.con(MAT.madera, () => { for (const [a, b, e, f] of [[-w / 2 - 0.05, -w / 2 + 0.03, h0 - 0.05, h1 + 0.05], [w / 2 - 0.03, w / 2 + 0.05, h0 - 0.05, h1 + 0.05], [-w / 2, w / 2, h1 - 0.03, h1 + 0.05], [-w / 2, w / 2, h0 - 0.05, h0 + 0.03]]) P.caja(m, s + a, s + b, e, f, 0, 0.035, marco); }); }
/** Casa 2994701: ventana alta, ventanuco y panel metálico vistos sobre el cobertizo de la calle La Iglesia. */
function casaAlta(m: Malla): Segmento[] { const y = 13.43; huecoAlto(m, new Plano([-56.17, 44.2], [-56.77, 38], y), 4.2, 1.3, 4.5, 5.4, '#6b4630'); huecoAlto(m, new Plano([-56.8, 38.03], [-51.8, 38.13], y), 3.0, 1.0, 3.1, 3.7, '#4a4038', '#1f1e1d'); const P = new Plano([-58.6, 44.33], [-56.2, 44.23], y); m.con(MAT.metal, () => P.caja(m, 0.45, 1.45, 3.6, 5.0, 0, 0.03, '#8d979d')); return []; }

/** Portada de la casa de la calle La Iglesia (2994902): arco de dovelas, balcón, tejadillo y gran hueco de medio punto bajo el piñón. */
function portada(m: Malla, d: Malla, suelo: Suelo): Segmento[] {
  const O = obra(m, d), a: P2 = [-56.1, 16.2], b: P2 = [-50, 11.6], g = Math.min(suelo(-55.5, 16.5), suelo(-50, 12.4), suelo(-53, 14.8)), g1 = suelo(-52.6, 14.6), P = new Plano([a[0] + 0.03, a[1] + 0.04], [b[0] + 0.03, b[1] + 0.04], g1), L = P.L, S = 4.3, pie = g - g1 - 0.4, BLANCO = '#e6e1d6', AL = 7.75, CI = 4.7, YC = 9.2;
  const puerta: P2[] = arcoHueco(S, 1.75, 0, 2.5), alto = arcoHueco(S + 0.15, 2.2, 6.35, 7.75), bal = cuadro(S - 0.85, S + 0.85, 3.65, 5.75), izq = cuadro(0.95, 1.5, 1.2, 1.8);
  O.comun(P, 3, [[0, pie], [L, pie], [L, AL + 0.35], [CI, YC], [0, AL]], [puerta, alto, bal, izq], BLANCO, [0.3, 0.2, 0.2, 0.2]);
  // Costados del cuerpo que asoma sobre el quiebro del Catastro.
  for (const s of [0, L]) m.con(MAT.enfoscado, () => m.quad(P.en(s, pie, -0.7), P.en(s, pie, 0), P.en(s, AL, 0), P.en(s, AL, -0.7), BLANCO, P.dir(s ? 1 : -1, 0, 0)));
  P.con(m, 3, () => { P.rect(m, 0, S - 1.3, pie, 1.05, 0.012, '#8f8c86'); P.rect(m, S + 1.3, L, pie, 1.05, 0.012, '#8f8c86'); });
  O.rosca(P, S, 1.62, 0.88, 0.62, 0.05, 11, PIEDRAS, { tipo: LABRADA }); for (const l of [-1, 1]) for (let i = 0; i < 4; i++) P.con(m, LABRADA, () => P.caja(m, l < 0 ? S - 1.45 + 0.12 * (i % 2) : S + 0.88, l < 0 ? S - 0.88 : S + 1.45 - 0.12 * (i % 2), i ? i * 0.405 + 0.006 : pie, (i + 1) * 0.405 - 0.006, 0, 0.05, tono(PIEDRAS[(i + (l > 0 ? 2 : 0)) % 5], al(i * 3 + l), 0.1), 0.008));
  O.hojaTablas(P, S - 0.87, S + 0.87, 0.02, (s) => 1.62 + Math.sqrt(Math.max(0, 0.875 ** 2 - (s - S) ** 2)), -0.22, 12, ['#4a3022', '#553828', '#432b1f']);
  // Hueco alto con su rosca clara y ventana de madera en abanico.
  O.rosca(P, S + 0.15, 6.65, 1.1, 0.34, 0.03, 13, ['#c9c0ab', '#b9b09c', '#d2c9b4'], { tipo: LABRADA });
  m.con(MAT.vidrio, () => P.fondo(m, alto, -0.19, '#2c3338')); m.con(MAT.madera, () => { for (const s of [-1.05, -0.36, 0.36, 1.0]) P.caja(m, S + 0.12 + s, S + 0.2 + s, 6.35, Math.abs(s) > 0.9 ? 6.85 : 7.62, -0.19, -0.1, '#9a6232'); for (const h of [6.35, 6.92]) P.caja(m, S - 0.95, S + 1.25, h, h + 0.08, -0.19, -0.1, '#9a6232'); });
  // Balcón con persiana verde de esterilla y tejadillo de teja.
  m.con(MAT.vidrio, () => P.fondo(m, bal, -0.19, '#2c3338')); m.con(MAT.persiana, () => { P.rect(m, S - 0.83, S - 0.02, 3.75, 5.72, -0.06, '#6f9b63'); P.rect(m, S + 0.02, S + 0.83, 3.75, 5.72, -0.06, '#6f9b63'); });
  m.con(MAT.hormigon, () => P.caja(m, S - 1.25, S + 1.25, 3.5, 3.65, 0, 0.6, '#b5ad9e', 0.015)); barandilla(m, [P.en(S - 1.2, 3.65, 0), P.en(S - 1.2, 3.65, 0.56), P.en(S + 1.2, 3.65, 0.56), P.en(S + 1.2, 3.65, 0)], 0.95);
  m.con(MAT.teja, () => m.quad(P.en(S - 1.75, 6.25, 0), P.en(S + 1.75, 6.25, 0), P.en(S + 1.75, 5.98, 0.85), P.en(S - 1.75, 5.98, 0.85), '#8a6a55', ARRIBA)); m.con(MAT.madera, () => { m.quad(P.en(S - 1.75, 6.2, 0), P.en(S + 1.75, 6.2, 0), P.en(S + 1.75, 5.93, 0.85), P.en(S - 1.75, 5.93, 0.85), '#5a3f2e', [0, -1, 0]); P.caja(m, S - 1.75, S + 1.75, 5.9, 5.99, 0.82, 0.86, '#5a3f2e'); });
  O.tejas(P, S - 1.75, S + 1.75, 6.0, 0.85, 0.32, ['#8a6a55', '#957560', '#7c5e4b']);
  m.con(MAT.plastico, () => tubo(m, [P.en(S + 1.65, 5.95, 0.8), P.en(S + 1.65, 5.75, 0.08), P.en(S + 1.65, 0.1, 0.08)], 0.045, '#3f3a36', 7));
  m.con(MAT.vidrio, () => P.fondo(m, izq, -0.18, '#1f1e1d')); m.con(MAT.metal, () => P.caja(m, S + 2.1, S + 2.4, 1.35, 1.75, 0, 0.02, '#6b6a66'));
  for (let i = 0; i < 12; i++) P.con(m, LABRADA, () => P.caja(m, -0.02, i % 2 ? 0.55 : 0.32, 1.1 + i * 0.46, 1.54 + i * 0.46, 0, 0.03, tono(PIEDRAS[i % 5], al(i), 0.12), 0.008));
  return [[...a, ...b]];
}
/** Hueco con cabeza de medio punto o rebajada según el ancho y la altura. */
function arcoHueco(s: number, w: number, h0: number, h1: number): P2[] { const r = w / 2, y = Math.max(h0 + 0.3, h1 - r), e = h1 - y; return [[s - r, h0], [s + r, h0], ...Array.from({ length: 15 }, (_, k): P2 => { const a = (Math.PI * k) / 14; return [s + Math.cos(a) * r, y + Math.sin(a) * e]; })]; }

/** Anclajes de hierro en forma de cruz de la casa de la calle San Victorián (2995701). */
function anclajes(m: Malla, suelo: Suelo): Segmento[] {
  const P = new Plano([-33.1, -41.4], [-37.9, -50.5], 0), g = suelo(-32.8, -42.5);
  m.con(MAT.metal, () => { for (const [s, h, k] of [[-0.55, 3.0, 1.15], [4.4, 3.0, 1], [6.3, 3.0, 0.9], [8.0, 3.0, 0.9], [9.6, 3.0, 0.9], [3.7, 5.3, 0.9], [9.2, 5.3, 0.9]]) { const y = g + h; P.caja(m, s - 0.035, s + 0.035, y - 0.55 * k, y + 0.55 * k, 0.005, 0.04, '#5a3f33'); for (const l of [-1, 1]) tubo(m, [P.en(s, y + 0.12, 0.045), P.en(s + l * 0.16 * k, y + 0.24, 0.045), P.en(s + l * 0.28 * k, y + 0.2, 0.045), P.en(s + l * 0.33 * k, y + 0.1, 0.045)], 0.014, '#5a3f33', 5); } });
  return [];
}

/** Frontón de la explanada norte de San Victorián: frontis y pared izquierda verdes, trasera de hormigón y red encima.
 *  No está en el Catastro: planta sacada de la foto aérea y alturas de Street View (abril de 2025), con unos 0,5 m de margen. */
function fronton(m: Malla, suelo: Suelo): Segmento[] {
  const C: P2 = [-52.2, -58.6], E: P2 = [-45.3, -62.3], F: P2 = [-56.6, -66.6], H = 7.4, G = 0.38, VERDE = '#56705a', CREMA = '#b8ab90', y0 = Math.min(suelo(...E), suelo(...C), suelo(...F)), seg: Segmento[] = [];
  for (const [a, b, ex0, ex1] of [[E, C, 0, G], [C, F, 0, 0]] as [P2, P2, number, number][]) {
    const P = new Plano(a, b, y0), q = (s: number) => plano2(P, s, -G), T = new Plano(q(P.L + ex1), q(-ex0), y0), L = P.L + ex1;
    P.con(m, 3, () => { P.rect(m, 0, P.L, -0.8, H, 0, VERDE); }); T.con(m, 3, () => T.rect(m, 0, T.L, -0.8, H, 0, CREMA));
    m.con(MAT.hormigon, () => { m.quad(P.en(0, H, 0), P.en(L, H, 0), P.en(L, H, -G), P.en(0, H, -G), CREMA, ARRIBA); for (const s of [0, L]) m.quad(P.en(s, -0.8, -G), P.en(s, -0.8, 0), P.en(s, H, 0), P.en(s, H, -G), CREMA, P.dir(s ? 1 : -1, 0, 0)); T.caja(m, 0, T.L, 3.55, 3.67, 0, 0.03, '#9d9178'); for (const s of [0, T.L - 0.3]) T.caja(m, s, s + 0.3, -0.8, H, 0, 0.05, '#a99c82'); });
    m.con(MAT.metal, () => { const n = Math.round(P.L / 2.2); for (let i = 0; i <= n; i++) tubo(m, [P.en((P.L * i) / n, H - 0.1, -G / 2), P.en((P.L * i) / n, H + 1.8, -G / 2)], 0.03, '#a4a7a6', 5); for (let k = 0; k <= 6; k++) tubo(m, [P.en(0, H + 0.1 + k * 0.28, -G / 2), P.en(P.L, H + 0.1 + k * 0.28, -G / 2)], k % 6 ? 0.004 : 0.012, '#9da19f', 3); });
    seg.push([...a, ...b], [...q(0), ...q(L)], [...a, ...q(0)], [...b, ...q(L)]);
  }
  { const [x, z] = F, g = suelo(x, z); m.con(MAT.metal, () => tubo(m, [[x + 0.08, g - 0.2, z - 0.12], [x + 0.08, y0 + H + 2.4, z - 0.12]], 0.06, '#9a9d9b', 7)); }
  return seg;
}

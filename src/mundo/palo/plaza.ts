/** Plaza Mayor de Palo: Ayuntamiento con su terraza, pilón y piezas sueltas de las fachadas de alrededor.
 *  Planta del Catastro, alero del láser del IGN y huecos medidos sobre Street View de abril de 2025 (sin guardar imágenes).
 *  SIN CONFIRMAR: el costado oeste del Ayuntamiento y lo que hay detrás del cierre oscuro de debajo de la terraza. */
import { MAT, type Malla, type V3 } from '../malla';
import { Pared } from '../pared';
import type { Segmento } from '../edificios';
import { cables, contador, puertaR, ventanaR, type Hueco } from '../carpinteria';
import { anchoTexto, GLIFOS, glifo } from '../detalles';
import { jardinera, maceta, mata } from '../maceteros';
import { kit } from '../kit';
import { al, ARRIBA, cuadro, esfera, HIERRO, LABRADA, obra, type P2, Plano, tono, torno, tubo } from '../obra';

type Suelo = (x: number, z: number) => number;
const PINTURA = '#e4c596', PIEDRA = '#978a73', PIEDRAS = ['#978a73', '#867b67', '#a39579', '#7e7668', '#9b8d79'], NOGAL = '#5b3424', PERSIANA = '#74402f', NEGRO = '#202123', HORMIGON = '#a59e90', TEJA = '#756b60', TERRACOTA = '#b4583a';

/** Texto pegado a una pared. */
function rotulo(m: Malla, P: Plano, t: string, s: number, h: number, alto: number, v: number, c: string) {
  let x = s - anchoTexto(t, alto) / 2;
  m.con(MAT.plastico, () => { for (const ch of t) { for (const f of glifo(ch)) { const [a, b, q] = f.map(([u, w]) => P.en(x + u * alto * 0.84, h + w * alto, v)); m.tri(a, b, q, c, P.n); } x += (GLIFOS[ch]?.[0] ?? 0.4) * alto * 0.84; } });
}
/** Barandilla de pletina y barrotes negros entre puntos con su cota. */
function barandilla(m: Malla, l: V3[], alto = 1) {
  m.con(MAT.metal, () => { for (let i = 0; i + 1 < l.length; i++) {
    const [a, b] = [l[i], l[i + 1]], L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / 0.13)), q = (t: number, h: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h, a[2] + (b[2] - a[2]) * t];
    for (const h of [0.1, alto - 0.14, alto]) tubo(m, [q(0, h), q(1, h)], h === alto ? 0.024 : 0.014, NEGRO, 4);
    for (let k = 0; k <= n; k++) { const p = k % 14 === 0 || k === n; tubo(m, [q(k / n, p ? 0 : 0.1), q(k / n, p ? alto : alto - 0.14)], p ? 0.024 : 0.008, NEGRO, 4); }
  } });
}

export function mallaPlazaPalo(m: Malla, d: Malla, suelo: Suelo): Segmento[] { return [...ayuntamiento(m, d, suelo), ...pilon(m, d, suelo), ...portada(m, d, suelo), ...anclajes(m, suelo), ...fronton(m, suelo)]; }

function ayuntamiento(m: Malla, d: Malla, suelo: Suelo): Segmento[] {
  const seg: Segmento[] = [], O = obra(m, d), K = kit(m, d, []);
  // Y0: coronación del zócalo de piedra. Las alturas `h` se cuentan desde ella.
  const Y0 = 5.45, ALTO = 5.1, SUBE = 1.55, r: [P2, P2, P2, P2] = [[-29.3, 8.6], [-31.8, -3.3], [-42.3, -1.3], [-39.8, 10.6]];
  const cara = (k: number) => new Plano(r[k], r[(k + 1) % 4], Y0, suelo((r[k][0] + r[(k + 1) % 4][0]) / 2, (r[k][1] + r[(k + 1) % 4][1]) / 2)), W = [0, 1, 2, 3].map(cara), [E, N, , S] = W;
  /** Para la carpintería común, que mide de derecha a izquierda. */
  const pared = (P: Plano) => { const b = P.en(P.L, 0, 0); return new Pared(b[0], b[2], -P.u[0], -P.u[2], P.L); };
  const hue = (P: Plano, s0: number, s1: number, h0: number, h1: number): Hueco => ({ a: P.L - s1, b: P.L - s0, y0: Y0 + h0, y1: Y0 + h1 });
  r.forEach((a, k) => seg.push([...a, ...r[(k + 1) % 4]]));

  // ---------- muros con sus huecos ----------
  const V: Record<number, P2[][]> = {
    0: [cuadro(3.39, 4.68, 3.24, 4.46), cuadro(5.08, 8.49, 2.15, 4.46), cuadro(8.92, 10.3, 3.2, 4.46), cuadro(3.37, 4.75, -0.5, 1.46), cuadro(8.92, 10.26, -0.46, 1.46)],
    1: [cuadro(1.95, 3.15, 3.24, 4.46), cuadro(1.95, 3.15, 0.35, 1.45)], 2: [],
    3: [cuadro(1.79, 3.16, 2.45, 4.6), cuadro(6.77, 9.47, 2.45, 4.45), cuadro(7.1, 8.85, 0.4, 1.65)],
  };
  W.forEach((P, k) => {
    const pie = Math.min(suelo(...r[k]), suelo(...r[(k + 1) % 4]), 4.2) - Y0 - 0.5;
    O.comun(P, 3, cuadro(0, P.L, pie, ALTO), V[k], PINTURA, k === 0 ? [0.12, 0.3, 0.12, 0.1, 0.1] : 0.1);
    // Zócalo de sillares, cortado en las puertas.
    const top = k === 0 ? [0, 0, 0] : [0.02, 0.02, 0.02], cor = k === 0 ? [0, 3.37, 4.75, 8.92, 10.26, P.L] : k === 3 ? [3.9, P.L] : [0, P.L];
    P.con(m, 2, () => { for (let i = 0; i + 1 < cor.length; i += 2) { P.rect(m, cor[i], cor[i + 1], pie, top[0], 0.035, PIEDRA); m.quad(P.en(cor[i], top[0], 0), P.en(cor[i + 1], top[0], 0), P.en(cor[i + 1], top[0], 0.035), P.en(cor[i], top[0], 0.035), PIEDRA, ARRIBA); for (const s of [cor[i], cor[i + 1]]) m.quad(P.en(s, pie, -0.1), P.en(s, pie, 0.035), P.en(s, top[0], 0.035), P.en(s, top[0], -0.1), PIEDRA, P.dir(s === cor[i] ? -1 : 1, 0, 0)); } });
  });
  // Esquinas de piedra, con las hiladas largas y cortas alternadas en cada cara.
  for (let k = 0; k < 4; k++) { const A = W[(k + 3) % 4], B = W[k], n = 14, g = ALTO / n; for (let i = 0; i < n; i++) {
    const larga = i % 2 === 0, a = (larga ? 0.72 : 0.36) + 0.12 * al(i * 3 + k), b = (larga ? 0.34 : 0.7) + 0.12 * al(i * 5 + k * 2), h0 = i * g + 0.008, h1 = (i + 1) * g - 0.008, c = tono(PIEDRAS[Math.floor(al(i * 7 + k * 3) * 5)], al(i + k), 0.12);
    A.con(m, LABRADA, () => A.caja(m, A.L - a, A.L + 0.03, h0, h1, -0.02, 0.03, c, 0.008)); B.con(m, LABRADA, () => B.caja(m, -0.03, b, h0, h1, -0.02, 0.03, c, 0.008));
  } }

  // ---------- fachada de la plaza ----------
  const pE = pared(E), pN = pared(N), pS = pared(S), ven = (P: Plano, Q: Pared, s0: number, s1: number, h0: number, h1: number, persiana: number, sem: number, v = 0.12) => {
    const dentro = new Pared(Q.x - Q.nx * v, Q.z - Q.nz * v, Q.ux, Q.uz, Q.L); ventanaR(m, d, dentro, hue(P, s0, s1, h0, h1), { persiana, colorPersiana: PERSIANA, carp: NOGAL, pared: PINTURA, prof: 0.16, sem });
    m.con(MAT.piedra, () => P.caja(m, s0 - 0.08, s1 + 0.08, h0 - 0.075, h0, -v, 0.06, '#8d8068', 0.008)); };
  ven(E, pE, 3.39, 4.68, 3.24, 4.46, 0.98, 1); ven(E, pE, 8.92, 10.3, 3.2, 4.46, 0.62, 2);
  // Hueco grande del balcón: pared rehundida con la puerta en medio.
  { const P = E; m.con(MAT.enfoscado, () => { P.rect(m, 5.08, 6.24, 2.15, 4.46, -0.3, PINTURA); P.rect(m, 7.55, 8.49, 2.15, 4.46, -0.3, PINTURA); P.rect(m, 6.24, 7.55, 4.36, 4.46, -0.3, PINTURA); });
    const Q = new Pared(pE.x - pE.nx * 0.3, pE.z - pE.nz * 0.3, pE.ux, pE.uz, pE.L); ventanaR(m, d, Q, hue(P, 6.24, 7.55, 2.17, 4.36), { persiana: 0.48, colorPersiana: PERSIANA, carp: NOGAL, pared: PINTURA, prof: 0.16, sem: 3 });
    contador(d, Q, P.L - 7.95, Y0 + 3.35, 0.2); }
  { const s0 = 4.6, s1 = 8.65, v = 0.62, h = 2.15; m.con(MAT.hormigon, () => { E.caja(m, s0, s1, h - 0.16, h, 0, v, '#94866c', 0.015); E.caja(m, s0 + 0.12, s1 - 0.12, h - 0.22, h - 0.16, 0, v - 0.12, '#85785f'); });
    barandilla(m, [E.en(s0 + 0.04, h, 0), E.en(s0 + 0.04, h, v - 0.04), E.en(s1 - 0.04, h, v - 0.04), E.en(s1 - 0.04, h, 0)], 0.95); }
  // Puertas de madera de tablas y sus peldaños.
  const tablas = (P: Plano, s0: number, s1: number, h0: number, h1: number, v: number, dos: boolean) => { const n = Math.round((s1 - s0) / 0.13); m.con(MAT.madera, () => { P.rect(m, s0, s1, h0, h1, v - 0.02, '#3a2218'); for (let k = 0; k < n; k++) { const a = s0 + ((s1 - s0) * k) / n; P.caja(m, a + 0.004, a + (s1 - s0) / n - 0.004, h0 + 0.01, h1 - 0.05, v - 0.02, v, tono('#552f1e', al(k * 3 + s0), 0.1)); } for (const [a, b] of [[s0, s0 + 0.07], [s1 - 0.07, s1]]) P.caja(m, a, b, h0, h1, v - 0.02, v + 0.03, '#4a2a1b'); P.caja(m, s0, s1, h1 - 0.07, h1, v - 0.02, v + 0.03, '#4a2a1b'); if (dos) P.caja(m, (s0 + s1) / 2 - 0.03, (s0 + s1) / 2 + 0.03, h0, h1, v - 0.02, v + 0.018, '#4a2919'); });
    m.con(MAT.metal, () => { const s = dos ? (s0 + s1) / 2 + 0.08 : s1 - 0.16; P.caja(m, s - 0.02, s + 0.02, h0 + 0.88, h0 + 1.1, v, v + 0.012, '#6f6a60'); tubo(m, [P.en(s, h0 + 1.03, v + 0.01), P.en(s, h0 + 1.03, v + 0.05), P.en(s + (dos ? 0.1 : -0.1), h0 + 1.03, v + 0.05)], 0.01, '#6f6a60', 5); }); };
  tablas(E, 3.37, 4.75, -0.5, 1.46, -0.1, true); tablas(E, 8.92, 10.26, -0.46, 1.46, -0.1, false);
  const g1 = suelo(...plano2(E, 4.06, 0.5)) - Y0, g2 = suelo(...plano2(E, 9.6, 0.5)) - Y0;
  m.con(MAT.piedra, () => { E.caja(m, 3.3, 4.85, g1 - 0.3, -0.5, -0.1, 0.3, '#b9ae9a', 0.012); if (-0.5 - g1 > 0.22) E.caja(m, 3.25, 4.9, g1 - 0.3, g1 + (-0.5 - g1) / 2, 0.3, 0.62, '#b3a892', 0.012); E.caja(m, 8.85, 10.33, g2 - 0.3, -0.46, -0.1, 0.3, '#b9ae9a', 0.012); });
  // Mástiles con las banderas de Aragón, España y la Unión Europea.
  const mastil = (s: number, inc: number, v: number, pinta: (f: (u: number, w: number) => V3) => void) => { const a = E.en(5.2 + s * 0.07, 3.75, 0.02), b = E.en(5.2 + inc, 5.3, v); m.con(MAT.metal, () => tubo(m, [a, b], 0.016, '#e8e6e0', 6)); esfera(d, b, 0.035, '#b8913c', 7);
    // El paño cuelga del mástil: u recorre el asta desde la punta y w cae.
    pinta((u, w) => { const t = 1 - u * 0.52, o = 0.05 * Math.sin(u * 9 + w * 5 + s) * (0.3 + w); return [a[0] + (b[0] - a[0]) * t + E.n[0] * o + E.u[0] * w * 0.12, a[1] + (b[1] - a[1]) * t - w * 1.0, a[2] + (b[2] - a[2]) * t + E.n[2] * o + E.u[2] * w * 0.12]; }); };
  const tela = (f: (u: number, w: number) => V3, u0: number, u1: number, w0: number, w1: number, c: string, z = 0) => m.con(MAT.tela, () => { const n = 5; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const A = u0 + ((u1 - u0) * i) / n, B = u0 + ((u1 - u0) * (i + 1)) / n, C = w0 + ((w1 - w0) * j) / n, D = w0 + ((w1 - w0) * (j + 1)) / n; for (const l of [1, -1]) { const o = (q: V3): V3 => [q[0] + E.u[0] * l * z, q[1], q[2] + E.u[2] * l * z]; m.quad(o(f(A, C)), o(f(B, C)), o(f(B, D)), o(f(A, D)), c, [E.u[0] * l + E.n[0] * 0.3, 0.1, E.u[2] * l + E.n[2] * 0.3]); } } });
  mastil(0, 0.35, 1.05, (f) => { tela(f, 0, 1, 0, 0.25, '#b3202a'); tela(f, 0, 1, 0.25, 0.75, '#e9b321'); tela(f, 0, 1, 0.75, 1, '#b3202a'); });
  mastil(1, 0.95, 0.95, (f) => { for (let i = 0; i < 9; i++) tela(f, 0, 1, i / 9, (i + 1) / 9, i % 2 ? '#b3202a' : '#e9b321'); });
  mastil(2, 1.5, 0.85, (f) => { tela(f, 0, 1, 0, 1, '#24408e'); for (let i = 0; i < 12; i++) { const g = (i * Math.PI) / 6, u = 0.5 + 0.24 * Math.cos(g), w = 0.5 + 0.24 * Math.sin(g); tela(f, u - 0.025, u + 0.025, w - 0.025, w + 0.025, '#f0c93a', 0.006); } });
  // Farol de fundición, cajas, cables y placa de la calle.
  O.farolPared(E, 1.9, 2.1, 1); contador(m, pE, E.L - 0.98, Y0 + 2.2, 0.3); contador(m, pE, E.L - 1.5, Y0 + 2.25, 0.6); cables(d, pE, Y0 + 4.86, 4);
  m.con(MAT.plastico, () => tubo(m, [E.en(1.12, 4.85, 0.03), E.en(1.12, 2.6, 0.03)], 0.016, '#2b2b2b', 5)); d.con(MAT.plastico, () => tubo(d, [E.en(1.12, 2.2, 0.03), E.en(1.2, 1.98, 0.05), E.en(1.38, 1.98, 0.05), E.en(1.5, 2.25, 0.03)], 0.012, '#2b2b2b', 5));
  m.con(MAT.plastico, () => { E.caja(m, 11.06, 11.6, 1.96, 2.32, 0.03, 0.045, '#dfe3ec'); E.caja(m, 11.075, 11.585, 1.975, 2.305, 0.045, 0.05, '#23356f'); }); rotulo(m, E, 'Plaza', 11.33, 2.17, 0.08, 0.053, '#f3f3f0'); rotulo(m, E, 'Mayor', 11.33, 2.03, 0.11, 0.053, '#f3f3f0');
  // Rejillas de ventilación del zócalo.
  for (const s of [0.95, 2.05]) { m.con(MAT.vidrio, () => E.rect(m, s - 0.27, s + 0.27, -0.95, -0.68, 0.037, '#1c1b1a')); O.reja(E, s - 0.27, s + 0.27, -0.95, -0.68, 0.045, 0.07); }
  // Casita de intercambio de libros sobre su pie.
  { const s = 2.62, v0 = 0.12, v1 = 0.42, g = suelo(...plano2(E, s, 0.3)) - Y0, T = '#2f8793'; m.con(MAT.madera, () => { E.caja(m, s - 0.2, s + 0.2, g - 0.1, g + 0.78, v0, v1, '#2a211c'); E.caja(m, s - 0.32, s + 0.32, g + 0.78, g + 1.5, v0, v1, T, 0.01);
      const ap = (a: number, b: number, t: number) => { const c = (a + b) / 2; for (const [p, q] of [[a, c], [b, c]]) { m.quad(E.en(p, g + 1.48, v0 - 0.04), E.en(q, g + t, v0 - 0.04), E.en(q, g + t, v1 + 0.08), E.en(p, g + 1.48, v1 + 0.08), '#4b3d35', ARRIBA); } m.tri(E.en(a, g + 1.48, v1 + 0.02), E.en(b, g + 1.48, v1 + 0.02), E.en(c, g + t, v1 + 0.02), '#5a4a40', E.n); }; ap(s - 0.38, s, 1.68); ap(s, s + 0.38, 1.68); ap(s - 0.24, s + 0.24, 1.78); });
    for (const o of [-1, 1]) { const c = s + o * 0.155; m.con(MAT.vidrio, () => E.rect(m, c - 0.1, c + 0.1, g + 0.86, g + 1.4, v1 + 0.003, '#26343a')); d.con(MAT.tela, () => { for (const b of [0.87, 1.05, 1.22]) for (let i = 0; i < 6; i++) { const a = c - 0.095 + i * 0.031; E.caja(d, a, a + 0.027, g + b, g + b + 0.1 + 0.05 * al(i + b * 9 + o), v1 + 0.003, v1 + 0.006, ['#a33b32', '#d8cfb8', '#3c5a86', '#c79a3e', '#4d7a4a', '#7a4a78'][Math.floor(al(i * 3 + b * 7 + o) * 6)]); } }); d.con(MAT.madera, () => { for (const [a, b, e, f] of [[c - 0.13, c - 0.1, 0.82, 1.44], [c + 0.1, c + 0.13, 0.82, 1.44], [c - 0.13, c + 0.13, 0.82, 0.86], [c - 0.13, c + 0.13, 1.4, 1.44]]) E.caja(d, a, b, g + e, g + f, v1, v1 + 0.02, T); }); }
    const [x, z] = plano2(E, s, 0.27); seg.push([x - 0.2, z, x + 0.2, z], [x, z - 0.25, x, z + 0.25]); }
  // Medias barricas con planta y bancos de troncos.
  const barrica = (x: number, z: number, planta: 'arbusto' | 'seca', porte: number) => { const g = suelo(x, z); m.con(MAT.madera, () => torno(m, [x, g, z], [[0.36, -0.05], [0.42, 0.22], [0.44, 0.45], [0.41, 0.45], [0.38, 0.38]], 18, '#5a4838')); m.con(MAT.metal, () => { for (const h of [0.08, 0.34]) torno(m, [x, g + h, z], [[0.405 + h * 0.1, 0], [0.41 + h * 0.1, 0.05]], 18, '#3a3632'); }); m.con(MAT.tierra, () => torno(m, [x, g, z], [[0.39, 0.38], [0.001, 0.4]], 14, '#4a3b2e'));
    mata(m, d, [x, g + 0.4, z], [1, 0], 0.32, 0.32, { planta, porte, sem: x }); seg.push([x - 0.42, z, x + 0.42, z], [x, z - 0.42, x, z + 0.42]); };
  barrica(...plano2(E, 1.25, 0.62), 'arbusto', 0.55); barrica(...plano2(E, 12.5, 0.6), 'seca', 0.3);
  for (const [a, b] of [[5.15, 6.95], [7.0, 8.75]]) { const g = Math.max(suelo(...plano2(E, a, 0.5)), suelo(...plano2(E, b, 0.5))) - Y0, tr = '#4a3a2e'; m.con(MAT.madera, () => { for (const s of [a + 0.25, b - 0.25]) { tubo(m, [E.en(s, g + 0.14, 0.2), E.en(s, g + 0.14, 0.85)], 0.15, '#3d3027', 9); for (const v of [0.2, 0.85]) for (let i = 0; i < 9; i++) { const q = (k: number): V3 => E.en(s + 0.148 * Math.cos(k * 0.698), g + 0.14 + 0.148 * Math.sin(k * 0.698), v); m.tri(E.en(s, g + 0.14, v), q(i), q(i + 1), '#8a7456', v > 0.5 ? E.n : E.dir(0, 0, -1)); } E.caja(m, s - 0.05, s + 0.05, g + 0.2, g + 0.92, 0.2, 0.28, tr); }
      for (const v of [0.36, 0.56, 0.75]) E.caja(m, a, b, g + 0.36, g + 0.44, v - 0.09, v + 0.09, tono('#57463a', al(v * 9 + a), 0.12), 0.02); E.caja(m, a, b, g + 0.68, g + 0.86, 0.27, 0.34, tr, 0.02); }); const p = plano2(E, a, 0.55), q = plano2(E, b, 0.55); seg.push([...p, ...q]); }

  // ---------- costado norte ----------
  ven(N, pN, 1.95, 3.15, 3.24, 4.46, 0.35, 5); ven(N, pN, 1.95, 3.15, 0.35, 1.45, 0.05, 6);

  // Escalera pegada a la fachada norte: tres peldaños en la esquina, rampa hacia el oeste y barandilla a los dos lados.
  { const g = (s: number) => suelo(...plano2(N, s, 0.7)) - Y0, f = 1.3, fin = 5.2, y = (s: number) => Math.max(g(s) + 0.06, g(0.4) + 0.48 + (s - 1.2) * 0.12);
    m.con(MAT.hormigon, () => { for (let i = 0; i < 3; i++) N.caja(m, 0.3 + i * 0.3, 1.2, g(0.4) - 0.3, g(0.4) + 0.16 * (i + 1), 0, f, '#a29b8d', 0.01);
      for (let s = 1.2; s < fin - 0.01; s += 1) { const a = N.en(s, y(s), 0), b = N.en(s + 1, y(s + 1), 0), c = N.en(s + 1, y(s + 1), f), e = N.en(s, y(s), f); m.quad(a, b, c, e, '#a29b8d', ARRIBA); m.quad(N.en(s, g(s) - 0.4, f), N.en(s + 1, g(s + 1) - 0.4, f), c, e, '#958e81', N.n); } });
    for (const v of [0.1, f - 0.05]) barandilla(m, [N.en(0.35, g(0.4) + 0.16, v), N.en(1.2, g(0.4) + 0.48, v), N.en(fin, y(fin), v)], 0.95); seg.push([...plano2(N, 0.3, f), ...plano2(N, fin, f)]); }

  // ---------- costado sur y terraza ----------
  const T = 2.45, F = 4.1, S0 = 1.2, SM = 3.9, S1 = S.L + 0.08;
  puertaR(m, d, pS, hue(S, 1.79, 3.16, T, 4.6), 2, NOGAL, PINTURA, 7); m.con(MAT.cierre, () => S.rect(m, 6.77, 9.47, T, 4.45, -0.08, '#5a392e'));
  ven(S, pS, 7.1, 8.85, 0.4, 1.65, 0.05, 8);
  for (const s of [1.35, 5.6]) O.farolPared(S, s, 3.75, 0.55);
  m.con(MAT.hormigon, () => {
    S.caja(m, S0, S1, T - 0.24, T, 0, F, HORMIGON, 0.01); S.caja(m, SM, S1 - 0.3, T - 0.42, T - 0.24, 1.9, 2.25, '#8f887b'); S.caja(m, S1 - 1.05, S1 - 0.7, T - 0.5, T - 0.24, 0, F - 0.1, '#8f887b');
    // Muro bajo la terraza, del lado de la calle alta, y macizo de la parte que apoya en ella.
    S.caja(m, SM - 0.35, SM, -1.7, T - 0.24, 0, F, '#a19a90'); S.caja(m, S0, SM - 0.35, 0.8, T - 0.24, 0, F, '#a8a196');
  });
  // Pilar de sillarejo de la esquina.
  { const e = [[S.L - 1.05, 0], [S.L - 1.05, 0.95], [S.L - 0.03, 0.95], [S.L - 0.03, 0]].map(([a, v]) => plano2(S, a, v));
    for (let k = 0; k < 3; k++) { const Q = new Plano(e[k], e[k + 1], Y0); Q.con(m, 2, () => Q.rect(m, 0, Q.L, -1.7, T - 0.24, 0, PIEDRA)); } }
  // Cierre oscuro de madera junto al muro y poyo de piedra a lo largo.
  m.con(MAT.madera, () => { S.caja(m, SM + 0.02, 6.8, 0, 2.1, 0, 0.55, '#2f2824', 0.01); for (let k = 1; k < 4; k++) S.caja(m, SM + (2.9 * k) / 4 - 0.02, SM + (2.9 * k) / 4 + 0.02, 0.05, 2.05, 0.55, 0.57, '#231d1a'); });
  S.con(m, 2, () => S.caja(m, SM, S.L - 1.05, -1.7, -0.62, 0, 0.42, PIEDRA, 0.015));
  // Buzón de correos y bolardo de piedra, pegados al muro.
  { const B = new Plano([S.en(SM, 0, 0)[0], S.en(SM, 0, 0)[2]].map(Number) as P2, [S.en(SM, 0, F)[0], S.en(SM, 0, F)[2]] as P2, Y0), giro = new Plano(plano2(S, SM, F), plano2(S, SM, 0), Y0); void B;
    m.con(MAT.metal, () => { giro.caja(m, 2.2, 2.66, 0.05, 0.6, 0, 0.3, '#f0c313', 0.02); giro.caja(m, 2.28, 2.58, 0.48, 0.51, 0.3, 0.305, '#3a3423'); });
    const [x, z] = plano2(S, SM + 0.35, 1.05), g = suelo(x, z); m.con(MAT.piedra, () => torno(m, [x, Math.min(g, 4.5), z], [[0.17, -0.1], [0.17, 0.6], [0.14, 0.68], [0.001, 0.7]], 12, '#b08a5c')); }
  const ty = T; // barandillas de la terraza y rampa de acceso
  const en = (s: number, v: number, h = ty): V3 => S.en(s, h, v);
  barandilla(m, [en(S1 - 0.05, 0.06), en(S1 - 0.05, F - 0.05), en(4.75, F - 0.05)]); barandilla(m, [en(S0 + 0.05, 1.5), en(S0 + 0.05, F - 0.05), en(3.6, F - 0.05)]);
  { const a = 0.6, b = 4.75, w = 1.35, hA = suelo(...plano2(S, a, F + 0.7)) - Y0; const q = (s: number, v: number, h: number) => S.en(s, h, v); const hs = (s: number) => hA + ((ty - hA) * (s - a)) / (b - a);
    if (ty - hA > 0.05) { m.con(MAT.hormigon, () => { m.quad(q(a, F, hA), q(b, F, ty), q(b, F + w, ty), q(a, F + w, hA), HORMIGON, ARRIBA); m.quad(q(a, F + w, hA - 1), q(b, F + w, -1.2), q(b, F + w, ty), q(a, F + w, hA), '#a19a90', S.n); m.quad(q(b, F, -1.7), q(b, F + w, -1.7), q(b, F + w, ty), q(b, F, ty), '#a19a90', S.u); }); }
    barandilla(m, [q(a, F + w - 0.05, hs(a)), q(b - 0.05, F + w - 0.05, ty), q(b - 0.05, F, ty)]); seg.push([...plano2(S, a, F + w), ...plano2(S, b, F + w)], [...plano2(S, b, F + w), ...plano2(S, b, F)]); }
  seg.push([...plano2(S, SM, 0), ...plano2(S, SM, F)], [...plano2(S, S0, 0), ...plano2(S, S0, F)], [...plano2(S, S0, F), ...plano2(S, SM, F)], [...plano2(S, S.L - 1.05, 0.95), ...plano2(S, S.L, 0.95)], [...plano2(S, S.L, 0), ...plano2(S, S.L, 0.95)], [...plano2(S, S.L - 1.05, 0), ...plano2(S, S.L - 1.05, 0.95)]);
  // Pérgola de tubo negro con el toldo verde recogido, y cortinas a los lados.
  m.con(MAT.metal, () => { const P = (s: number, v: number, h: number) => S.en(s, h, v), hp = 5.0; for (const s of [4.9, S1 - 0.12]) tubo(m, [P(s, F - 0.12, ty), P(s, F - 0.12, hp)], 0.04, NEGRO, 4); for (const s of [4.9, 6.75, 8.6, S1 - 0.12]) tubo(m, [P(s, 0.02, 4.72), P(s, F - 0.12, hp)], 0.03, NEGRO, 4); tubo(m, [P(4.9, F - 0.12, hp), P(S1 - 0.12, F - 0.12, hp)], 0.04, NEGRO, 4); tubo(m, [P(4.9, 2, 4.86), P(S1 - 0.12, 2, 4.86)], 0.028, NEGRO, 4); });
  m.con(MAT.tela, () => { const f = (s: number, v: number): V3 => S.en(s, 4.68 + v * 0.05 - 0.06 * Math.sin(v * 5), v); for (let i = 0; i < 6; i++) m.quad(f(4.95, i * 0.25 + 0.05), f(S1 - 0.15, i * 0.25 + 0.05), f(S1 - 0.15, i * 0.25 + 0.3), f(4.95, i * 0.25 + 0.3), '#1f4a3c', ARRIBA); for (let i = 0; i < 6; i++) m.quad(f(4.95, i * 0.25 + 0.05), f(S1 - 0.15, i * 0.25 + 0.05), f(S1 - 0.15, i * 0.25 + 0.3), f(4.95, i * 0.25 + 0.3), '#173a2f', [0, -1, 0]);
    S.rect(m, 4.95, S1 - 0.15, 4.42, 4.76, 1.56, '#1f4a3c'); for (const s of [5.0, S1 - 0.2]) torno(m, S.en(s, ty + 0.05, 0.35), [[0.16, 0], [0.1, 0.9], [0.13, 1.4], [0.2, 2.2]], 9, '#1f4a3c'); });
  // Farolas de pie de la terraza.
  for (const [s, v] of [[4.75, F + 0.02], [S1 - 0.12, F + 0.05]]) { const c = S.en(s, ty, v); m.con(MAT.metal, () => torno(m, c, [[0.11, 0], [0.11, 0.1], [0.07, 0.16], [0.07, 0.75], [0.09, 0.8], [0.045, 0.9], [0.038, 2.55], [0.07, 2.6], [0.03, 2.68], [0.03, 2.8]], 12, HIERRO)); O.farol([c[0], c[1] + 2.85, c[2]], S.u, S.n, 1); }
  // Jardineras color teja colgadas de la barandilla y mesas de aluminio con sus sillas.
  for (let i = 0; i < 6; i++) { const p = S.en(5.45 + i * 0.93, ty + 0.05, F + 0.13); jardinera(m, d, p, [S.n[0], S.n[2]], { w: 0.75, c: TERRACOTA }, { planta: 'geranio', porte: 0.16, sem: i }); }
  for (let i = 0; i < 3; i++) { const p = S.en(S1 + 0.12, ty + 0.05, 0.75 + i * 1.15); jardinera(m, d, p, [S.u[0], S.u[2]], { w: 0.75, c: TERRACOTA }, { planta: 'geranio', porte: 0.16, sem: i + 9 }); }
  for (const [s, v] of [[6.3, 2.3], [8.9, 2.4]]) { m.con(MAT.metal, () => { S.caja(m, s - 0.4, s + 0.4, ty + 0.7, ty + 0.73, v - 0.4, v + 0.4, '#c9cccd', 0.006); tubo(m, [S.en(s, ty, v), S.en(s, ty + 0.7, v)], 0.03, '#a5a9ab', 6); for (const a of [0, 1.57]) tubo(m, [S.en(s - 0.3 * Math.cos(a), ty + 0.02, v - 0.3 * Math.sin(a)), S.en(s + 0.3 * Math.cos(a), ty + 0.02, v + 0.3 * Math.sin(a))], 0.018, '#a5a9ab', 4); });
    for (const o of [-1, 1]) { const c = s + o * 0.72; m.con(MAT.plastico, () => { S.caja(m, c - 0.21, c + 0.21, ty + 0.43, ty + 0.46, v - 0.21, v + 0.21, '#26282a'); S.caja(m, c + o * 0.2 - 0.012, c + o * 0.2 + 0.012, ty + 0.5, ty + 0.84, v - 0.21, v + 0.21, '#26282a'); }); m.con(MAT.metal, () => { for (const a of [-0.19, 0.19]) for (const b of [-0.19, 0.19]) tubo(m, [S.en(c + a, ty, v + b), S.en(c + a, ty + (a * o > 0 ? 0.84 : 0.44), v + b)], 0.011, '#b5b9bb', 4); }); } }
  // Parabólicas y antena de la esquina.
  for (const [h, R, g] of [[3.6, 0.36, 0.35], [3.0, 0.24, 0.5]]) { const c = S.en(S.L + 0.05, h, 0.3), n: V3 = [0.45, 0.35, 0.82], a: V3 = [0.876, 0, -0.48], b: V3 = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], q = (t: number, k: number, z: number): V3 => [0, 1, 2].map((i) => c[i] + (a[i] * Math.cos(t) + b[i] * Math.sin(t)) * R * k + n[i] * z) as V3; m.con(MAT.metal, () => { for (let i = 0; i < 14; i++) { const t = i * 0.4488, u = t + 0.4488; for (const l of [1, -1]) { const s: V3 = [n[0] * l, n[1] * l, n[2] * l]; m.tri(q(0, 0, 0), q(t, 0.6, 0.03), q(u, 0.6, 0.03), '#d9d7d0', s); m.quad(q(t, 0.6, 0.03), q(u, 0.6, 0.03), q(u, 1, 0.09), q(t, 1, 0.09), '#d9d7d0', s); } } tubo(m, [q(0, 0, 0), q(4.7, 0.6, 0.4)], 0.01, '#8d8f90', 4); tubo(m, [c, S.en(S.L - 0.1, h - g, 0.02)], 0.018, '#8d8f90', 5); }); }

  // ---------- cubierta a cuatro aguas ----------
  const VU = 0.72, yA = Y0 + ALTO + 0.12, medio = 5.35, eje = (k: number): P2 => { const a = r[0], b = r[3], c = r[1], e = r[2], p: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q: P2 = [(c[0] + e[0]) / 2, (c[1] + e[1]) / 2], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) * k) / l, p[1] + ((q[1] - p[1]) * k) / l]; };
  const p = eje(medio), q = eje(E.L - medio), pend = SUBE / medio, yB = yA - VU * pend, x4 = K.ensanchar(r, VU), v3 = (a: P2, h: number): V3 => [a[0], h, a[1]], yc = yA + SUBE;
  m.con(MAT.teja, () => { m.quad(v3(x4[0], yB), v3(x4[1], yB), v3(q, yc), v3(p, yc), TEJA, ARRIBA); m.quad(v3(x4[2], yB), v3(x4[3], yB), v3(p, yc), v3(q, yc), TEJA, ARRIBA); m.tri(v3(x4[1], yB), v3(x4[2], yB), v3(q, yc), TEJA, ARRIBA); m.tri(v3(x4[3], yB), v3(x4[0], yB), v3(p, yc), TEJA, ARRIBA); });
  W.forEach((P, k) => {
    const a = x4[k], b = x4[(k + 1) % 4], t = 0.09;
    m.con(MAT.madera, () => { m.quad(v3(a, yB - t), v3(b, yB - t), v3(b, yB), v3(a, yB), '#6b5544', P.n); m.quad(v3(a, yB - t), v3(b, yB - t), P.en(P.L, ALTO + 0.12 - t, 0), P.en(0, ALTO + 0.12 - t, 0), '#d9b27a', [0, -1, 0]); });
    // Canecillos pintados del color de la fachada y canalón.
    m.con(MAT.madera, () => { const n = Math.round(P.L / 0.55); for (let i = 0; i <= n; i++) { const s = 0.1 + ((P.L - 0.2) * i) / n, h = ALTO + 0.12 - t, e = VU - 0.06, w = 0.045, A = (u: number, z: number, y: number) => P.en(u, h - z * pend + y, z), c = tono('#dcb57c', al(i * 3 + k), 0.08); m.quad(A(s - w, 0, -0.13), A(s + w, 0, -0.13), A(s + w, e, -0.09), A(s - w, e, -0.09), c, [0, -1, 0]); for (const o of [-1, 1]) m.quad(A(s + o * w, 0, -0.13), A(s + o * w, e, -0.09), A(s + o * w, e, 0), A(s + o * w, 0, 0), c, P.dir(o, 0, 0)); m.quad(A(s - w, e, -0.09), A(s + w, e, -0.09), A(s + w, e, 0), A(s - w, e, 0), c, P.n); } });
    m.con(MAT.metal, () => tubo(m, [v3(K.ensanchar(r, VU + 0.05)[k], yB - 0.03), v3(K.ensanchar(r, VU + 0.05)[(k + 1) % 4], yB - 0.03)], 0.055, '#4b4540', 6));
    O.tejas(P, -0.5, P.L + 0.5, ALTO + 0.12 - VU * pend + 0.02, VU - 0.02, pend, [TEJA, '#80756a', '#6a6156']);
  });
  d.con(MAT.barro, () => { const fila = (a: V3, b: V3) => tubo(d, [a, b], 0.09, '#7b7065', 6); fila(v3(p, yc), v3(q, yc)); fila(v3(x4[0], yB), v3(p, yc)); fila(v3(x4[3], yB), v3(p, yc)); fila(v3(x4[1], yB), v3(q, yc)); fila(v3(x4[2], yB), v3(q, yc)); });
  // Placas solares vistas en la foto aérea, sobre el faldón de la plaza.
  const placa = (s0: number, s1: number, v0: number, v1: number) => m.con(MAT.placa, () => { const n = Math.round((s1 - s0) / 1.05), k = Math.max(1, Math.round((v1 - v0) / 1.7)); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const A = (s: number, v: number) => E.en(s, ALTO + 0.12 + v * pend + 0.1, -v), a = s0 + ((s1 - s0) * i) / n + 0.02, b = s0 + ((s1 - s0) * (i + 1)) / n - 0.02, e = v0 + ((v1 - v0) * j) / k + 0.02, f = v0 + ((v1 - v0) * (j + 1)) / k - 0.02; m.quad(A(a, e), A(b, e), A(b, f), A(a, f), '#1d2a44', ARRIBA); } });
  placa(4.2, 8.4, 0.6, 2.3); placa(5.4, 8.6, 3.0, 4.7);
  // Chimenea y tubo de ventilación.
  { const [x, z] = eje(E.L - 3), g = yA + 0.8; m.con(MAT.enfoscado, () => { const P = new Plano([x - 0.3, z + 0.3], [x + 0.3, z + 0.3], g); P.caja(m, 0, 0.6, -0.3, 1.2, -0.6, 0, '#cdbd9c'); P.rect(m, 0, 0.6, -0.3, 1.2, 0, '#cdbd9c'); for (const s of [0, 0.5]) P.caja(m, s, s + 0.1, 1.2, 1.45, -0.6, 0, '#7a6a58'); P.caja(m, -0.08, 0.68, 1.45, 1.53, -0.68, 0.08, '#6b5c4e'); new Plano([x + 0.3, z - 0.3], [x - 0.3, z - 0.3], g).rect(m, 0, 0.6, -0.3, 1.2, 0, '#cdbd9c'); }); }

  return seg;
}
const plano2 = (P: Plano, s: number, v: number): P2 => { const [x, , z] = P.en(s, 0, v); return [x, z]; };

/** Pilón de piedra con caño, poyo corrido, ciruelo rojo, ciprés recortado y pilas viejas, al pie del muro de la plaza. */
function pilon(m: Malla, d: Malla, suelo: Suelo): Segmento[] {
  const seg: Segmento[] = [], choca = (x: number, z: number, r: number) => seg.push([x - r, z, x + r, z], [x, z - r, x, z + r]), G = '#8d8779', G2 = '#7f796c';
  { const x = -19.3, z = 7.9, g = suelo(x, z); m.con(MAT.piedra, () => torno(m, [x, g, z], [[0.98, -0.2], [0.98, 0.16], [0.74, 0.18], [0.7, 0.24], [0.84, 0.36], [0.88, 0.8], [0.84, 0.86], [0.74, 0.86], [0.72, 0.66]], 28, G)); m.con(MAT.agua, () => torno(m, [x, g, z], [[0.73, 0.7], [0.001, 0.7]], 24, '#4d5f5c'));
    m.con(MAT.piedra, () => { torno(m, [x, g, z], [[0.24, 0.6], [0.24, 1.0], [0.3, 1.06], [0.3, 1.14], [0.22, 1.2], [0.2, 1.36], [0.32, 1.42], [0.32, 1.5], [0.1, 1.54]], 18, G2); esfera(m, [x, g + 1.66, z], 0.16, G2, 12); }); m.con(MAT.metal, () => { for (const a of [0.6, 3.74]) tubo(m, [[x + Math.cos(a) * 0.2, g + 1.1, z + Math.sin(a) * 0.2], [x + Math.cos(a) * 0.42, g + 1.1, z + Math.sin(a) * 0.42], [x + Math.cos(a) * 0.44, g + 1.04, z + Math.sin(a) * 0.44]], 0.018, '#8b6a35', 6); }); choca(x, z, 0.9); }
  // Poyo de piedra pegado al muro.
  { const P = new Plano([-21.72, 10.4], [-22.42, 6.5], 0), g = Math.min(suelo(-21.2, 10.4), suelo(-21.9, 6.6)); P.con(m, 2, () => P.caja(m, 0, P.L, g - 0.3, g + 0.45, -0.05, 0.42, '#8f887a')); m.con(MAT.piedra, () => P.caja(m, -0.04, P.L + 0.04, g + 0.45, g + 0.53, -0.05, 0.47, '#9b9485', 0.01)); seg.push([...plano2(P, 0, 0.42), ...plano2(P, P.L, 0.42)]); }
  const copa = (x: number, y: number, z: number, rx: number, ry: number, cs: string[], n: number, s: number, punta = 0) => { m.con(MAT.hoja, () => { const N = 14, M = 9, q = (i: number, k: number): V3 => { const t = (k / M) * Math.PI, a = (i / N) * 6.2832, e = 1 + 0.07 * (al(i % N * 3.1 + k * 7.7 + s) - 0.5) * 2, w = Math.sin(t) * (1 - punta * (1 - k / M)); return [x + Math.cos(a) * rx * w * e, y + Math.cos(t) * ry, z + Math.sin(a) * rx * w * e]; }; for (let k = 0; k < M; k++) for (let i = 0; i < N; i++) { const A = q(i, k), c = tono(cs[0], al(i * 3 + k + s), 0.16); m.quad(A, q(i + 1, k), q(i + 1, k + 1), q(i, k + 1), c, [A[0] - x, (A[1] - y) * 0.7 + 0.01, A[2] - z]); } });
    d.con(MAT.hoja, () => { for (let i = 0; i < n; i++) { const t = Math.acos(1 - 2 * al(i * 1.7 + s)), a = al(i * 2.9 + s) * 6.2832, k = 1 - t / Math.PI, w = Math.sin(t) * (1 - punta * k), e = 0.97 + 0.13 * al(i * 5.3 + s), p: V3 = [x + Math.cos(a) * rx * w * e, y + Math.cos(t) * ry * e, z + Math.sin(a) * rx * w * e], N3: V3 = [Math.cos(a), 0.5, Math.sin(a)], l = 0.022 + 0.02 * al(i * 7 + s), c = cs[i % cs.length]; d.tri([p[0] - Math.sin(a) * l, p[1] - l * 0.4, p[2] + Math.cos(a) * l], [p[0] + Math.sin(a) * l, p[1] - l * 0.4, p[2] - Math.cos(a) * l], [p[0] + Math.cos(a) * l * 0.6, p[1] + l * 1.3, p[2] + Math.sin(a) * l * 0.6], c, N3); } }); };
  { const x = -19.5, z = 13.6, g = suelo(x, z); m.con(MAT.madera, () => { tubo(m, [[x, g - 0.1, z], [x + 0.05, g + 0.5, z], [x - 0.02, g + 1.0, z]], 0.07, '#5a4a3a', 7); for (const a of [0.4, 2.3, 4.2]) tubo(m, [[x, g + 0.45, z], [x + Math.cos(a) * 0.3, g + 1.0, z + Math.sin(a) * 0.3]], 0.035, '#5a4a3a', 5); }); copa(x, g + 1.85, z, 0.95, 1.1, ['#3d5226', '#49602c', '#567033', '#334622'], 7000, 3, 0.25); choca(x, z, 0.35); }
  for (const [x, z, s] of [[-18.35, 6.0, 5], [-17.55, 6.35, 9]]) { const g = suelo(x, z); m.con(MAT.madera, () => { tubo(m, [[x, g - 0.1, z], [x + 0.06, g + 0.7, z + 0.03], [x, g + 1.3, z]], 0.065, '#4a3a34', 7); for (let i = 0; i < 4; i++) { const a = i * 1.57 + s; tubo(m, [[x, g + 1.2, z], [x + Math.cos(a) * 0.45, g + 1.95, z + Math.sin(a) * 0.45]], 0.03, '#4a3a34', 5); } }); for (let i = 0; i < 4; i++) { const a = i * 1.57 + s; copa(x + Math.cos(a) * 0.4, g + 2.0 + 0.2 * al(i + s), z + Math.sin(a) * 0.4, 0.52, 0.44, ['#4a2630', '#5c2f3a', '#6d3a44', '#3b1e28'], 900, i * 3 + s); } choca(x, z, 0.12); }
  maceta(m, d, [-20.3, suelo(-20.3, 12.2), 12.2], { r: 0.32, h: 0.55, c: '#a08d72' }, { planta: 'seca', porte: 0.3 });
  { const x = -19.7, z = 11.5, g = suelo(x, z), P = new Plano([x - 0.4, z + 0.25], [x + 0.35, z + 0.12], g); m.con(MAT.piedra, () => { P.caja(m, 0, 0.76, -0.05, 0.32, -0.42, 0, '#968d7b', 0.03); }); m.con(MAT.tierra, () => m.quad(P.en(0.08, 0.323, -0.08), P.en(0.68, 0.323, -0.08), P.en(0.68, 0.323, -0.34), P.en(0.08, 0.323, -0.34), '#5b5145', ARRIBA)); choca(x, z, 0.35); }
  return seg;
}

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

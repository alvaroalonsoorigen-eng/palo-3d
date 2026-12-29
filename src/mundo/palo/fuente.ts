/** Fuente de la plaza Mayor de Palo y su rincón: pila redonda sobre zócalo, pilar con cornisa y bola; abrevadero escalonado en la esquina,
 *  poyo corrido, pilas viejas, ciruelo rojo en su alcorque y arbusto recortado. Medido sobre Street View de abril de 2025 (margen de unos 10 cm)
 *  y contrastado con dos fotos de cerca del inventario de patrimonio aragonés. La pila redonda es maciza: no recoge agua. Un grifo en la cara norte del pilar; no se ve inscripción.
 *  SIN CONFIRMAR: si el grifo da agua, y la escalera de detrás del murete (se deduce del pasamanos y del último peldaño). */
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { mata } from '../maceteros';
import { mallaFuenteUltra } from './fuenteUltra';
import { al, ARRIBA, esfera, type P2, Plano, tono, torno, tubo } from '../obra';

type Suelo = (x: number, z: number) => number;
const MEDIA = '#8d8576', OSCURA = '#6b6457', VERDIN = '#666a4c', JUNTA = '#4f4a41', MURO = '#a3917f', U: P2 = [0.984, -0.18];
/** Cara este del muro bajo de la plaza (la misma línea que MURO_A de suelos-plaza.ts). */
const MURO_A: P2[] = [[-23, 5.4], [-22.3, 8], [-21.3, 13.8], [-20.3, 19.6]];
const TAU = Math.PI * 2, muroA = (z: number) => { let k = 0; while (k < 2 && z > MURO_A[k + 1][1]) k++; const [a, b] = [MURO_A[k], MURO_A[k + 1]]; return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + 0.02; };

export function mallaFuente(m: Malla, d: Malla, suelo: Suelo): Segmento[] {
  const seg: Segmento[] = [], cerco = (p: P2[]) => p.forEach((a, i) => seg.push([...a, ...p[(i + 1) % p.length]]));
  enlosado(m, suelo); pila(m, d, suelo, cerco); abrevadero(m, d, suelo, cerco, seg); poyo(m, suelo, cerco); pilas(m, d, suelo, cerco); arboles(m, d, suelo, cerco);
  mallaFuenteUltra(d, suelo, muroA);
  return seg;
}

/** Losas irregulares de la calle baja, con la junta de mortero clara a la vista: el rincón de la fuente, la faja que cruza hacia el templete y la entrada de la cochera. El resto es hormigón. */
function enlosado(m: Malla, suelo: Suelo) {
  const raya = (z: number) => -17.77 + (z - 7.47) * 0.203, T = 0.6, CS = ['#7d7464', '#776f60', '#837866', '#736a5a', '#80705d', '#7a7365', '#7b7363'], sit = (i: number, j: number): P2 => [(i + 0.5 + 0.7 * (al(i * 7.1 + j * 13.3) - 0.5)) * T * 1.15, (j + 0.5 + 0.34 * (al(i * 3.7 + j * 17.9) - 0.5)) * T];
  /** Recorta un polígono por la recta a-b y se queda con el lado izquierdo de las cotas negativas. */
  const corta = (q: P2[], f: (p: P2) => number) => { const o: P2[] = []; q.forEach((p, k) => { const w = q[(k + 1) % q.length], u = f(p), v = f(w); if (u <= 0) o.push(p); if (u < 0 !== v < 0) { const e = u / (u - v); o.push([p[0] + (w[0] - p[0]) * e, p[1] + (w[1] - p[1]) * e]); } }); return o; };
  const paño = (z0: number, z1: number, a: (z: number) => number, b: (z: number) => number) => {
    const n = Math.ceil((z1 - z0) / 0.6), V = (x: number, z: number, h: number): V3 => [x, suelo(x, z) + h, z];
    m.con(MAT.hormigon, () => { for (let j = 0; j < n; j++) { const p = z0 + ((z1 - z0) * j) / n, q = z0 + ((z1 - z0) * (j + 1)) / n, k = Math.ceil((b(p) - a(p)) / 0.7), X = (z: number, t: number) => a(z) + (b(z) - a(z)) * t; for (let i = 0; i < k; i++) m.quad(V(X(p, i / k), p, 0.038), V(X(p, (i + 1) / k), p, 0.038), V(X(q, (i + 1) / k), q, 0.038), V(X(q, i / k), q, 0.038), '#8f8676', ARRIBA); } });
    const lado = (f: (z: number) => number, s: number) => (p: P2) => (p[0] - f(p[1])) * s;
    m.con(MAT.piedra, () => { for (let j = Math.floor(z0 / T) - 1; j <= Math.ceil(z1 / T); j++) for (let i = Math.floor(-23 / T / 1.15) - 1; i <= Math.ceil(-13 / T / 1.15); i++) {
      const c = sit(i, j); let q: P2[] = [[c[0] - 1, c[1] - 1], [c[0] + 1, c[1] - 1], [c[0] + 1, c[1] + 1], [c[0] - 1, c[1] + 1]];
      for (let e = -2; e <= 2 && q.length > 2; e++) for (let h = -2; h <= 2; h++) { if (!e && !h) continue; const o = sit(i + e, j + h), dx = o[0] - c[0], dz = o[1] - c[1], l = Math.hypot(dx, dz), k = l / 2 - 0.009 - 0.009 * al(i * 3 + e + j * 5 + h); q = corta(q, (p) => ((p[0] - c[0]) * dx + (p[1] - c[1]) * dz) / l - k); if (q.length < 3) break; }
      for (const f of [(p: P2) => z0 - p[1], (p: P2) => p[1] - z1, lado(a, -1), lado(b, 1)]) if (q.length > 2) q = corta(q, f);
      if (q.length < 3) continue; const C = q.reduce((o, p): P2 => [o[0] + p[0] / q.length, o[1] + p[1] / q.length], [0, 0] as P2), col = tono(CS[Math.floor(al(i * 5.9 + j * 11.1) * CS.length)], al(i * 2.3 + j), 0.1); q.forEach((p, k) => { const w = q[(k + 1) % q.length]; m.tri(V(C[0], C[1], 0.053), V(p[0], p[1], 0.05), V(w[0], w[1], 0.05), col, ARRIBA); });
    } });
  };
  paño(6.7, 12, (z) => muroA(z) + 0.05, raya); paño(12, 13.9, (z) => muroA(z) + 0.05, () => -14.1); paño(4.75, 6.7, () => -17.95, () => -14);
}

/** Superficie de revolución con el color por gajos: manchas de agua que bajan del borde. */
function redonda(m: Malla, c: V3, perfil: [number, number, number][], n: number, color: (k: number, i: number, t: number) => string, varia = 0.07) {
  for (let i = 0; i + 1 < perfil.length; i++) { const [r0, y0, t0] = perfil[i], [r1, y1, t1] = perfil[i + 1], dr = r1 - r0, dy = y1 - y0;
    for (let k = 0; k < n; k++) { const a = (k / n) * TAU, b = ((k + 1) / n) * TAU, q = (t: number, r: number, y: number, j: number): V3 => { const e = 1 + 0.012 * (al((k + j) % n * 5.3 + i) - 0.5) * (r > 0.1 ? 1 : 0); return [c[0] + Math.cos(t) * r * e, c[1] + y, c[2] + Math.sin(t) * r * e]; }, N = (t: number): V3 => [Math.cos(t) * dy, -dr, Math.sin(t) * dy], A = q(a, r0, y0, 0), B = q(b, r0, y0, 1), D = q(b, r1, y1, 1), E = q(a, r1, y1, 0), col = tono(color(k, i, (t0 + t1) / 2), al(k * 2.3 + i * 9.1), varia);
      m.triS(A, B, D, N(a), N(b), N(b), col); m.triS(A, D, E, N(a), N(b), N(a), col); } }
}

function pila(m: Malla, d: Malla, suelo: Suelo, cerco: (p: P2[]) => void) {
  const x = -19.24, z = 9.7, g = Math.min(suelo(x, z), suelo(x - 0.5, z), suelo(x + 0.5, z), suelo(x, z + 0.5)) + 0.02, c: V3 = [x, g, z];
  // Zócalo de piezas curvas con el canto superior claro y el interior rehundido, siempre en sombra.
  m.con(MAT.piedra, () => { redonda(m, c, [[0.6, -0.15, 0], [0.6, 0.05, 0], [0.592, 0.185, 1], [0.575, 0.2, 2], [0.47, 0.2, 2]], 36, (k, i) => (i > 1 ? '#8c877b' : i === 0 && al(k * 1.9) > 0.45 ? VERDIN : al(Math.floor(k / 4) * 3.7) > 0.5 ? '#7a6d57' : '#6c6656')); torno(m, c, [[0.47, 0.2], [0.46, 0.09], [0.002, 0.09]], 24, '#35322c');
    torno(m, c, [[0.24, 0.05], [0.24, 0.42]], 12, '#2f2c27'); });
  d.con(MAT.liso, () => { for (let k = 0; k < 9; k++) { const a = (k * TAU) / 9 + 0.2; tubo(d, [[x + Math.cos(a) * 0.6, g - 0.02, z + Math.sin(a) * 0.6], [x + Math.cos(a) * 0.594, g + 0.19, z + Math.sin(a) * 0.594]], 0.0045, JUNTA, 4); } });
  // Tacos de apoyo que asoman por el sur y por el norte.
  { const P = new Plano([x - 0.3, z + 0.47], [x - 0.02, z + 0.51], g); m.con(MAT.piedra, () => P.caja(m, 0, 0.26, 0.09, 0.4, -0.22, 0, '#8a7d68', 0.012)); const Q = new Plano([x + 0.2, z - 0.5], [x - 0.06, z - 0.51], g); m.con(MAT.piedra, () => Q.caja(m, 0, 0.26, 0.09, 0.4, -0.22, 0, '#8a7d68', 0.012)); }
  // Pieza cilíndrica maciza: costado recto, base algo recogida y cara de arriba casi plana.
  const T = (k: number) => (al(Math.floor(k / 2) * 4.7 + 1) > 0.7 ? '#786c59' : al(k * 3.9) > 0.75 ? '#8b7f6b' : '#82755f');
  m.con(MAT.piedra, () => redonda(m, c, [[0.24, 0.385, 0], [0.545, 0.385, 0], [0.57, 0.405, 0.05], [0.58, 0.5, 0.3], [0.585, 0.62, 0.6], [0.585, 0.735, 1], [0.572, 0.755, 1.2], [0.4, 0.763, 1.4], [0.14, 0.765, 1.8]], 44, (k, i, t) => (i < 1 ? '#3a372f' : t > 1.05 ? (al(Math.floor(k / 3) * 3.3 + i * 5.1) > 0.6 ? '#8f836e' : '#998d77') : T(k)), 0.03));
  // Pilar cuadrado de dos sillares, cornisa y bola.
  const u: P2 = [0.93, -0.368], v: P2 = [0.368, 0.93], caja = (r: number, y0: number, y1: number, b: number, col: string, r2 = r) => { for (const [e, f] of [[u, v], [v, [-u[0], -u[1]] as P2], [[-u[0], -u[1]] as P2, [-v[0], -v[1]] as P2], [[-v[0], -v[1]] as P2, u]] as [P2, P2][]) { const q = (s: number, R: number, y: number): V3 => [x + f[0] * R + e[0] * s, g + y, z + f[1] * R + e[1] * s], cc = tono(col, al(y0 * 31 + e[0] * 7), 0.09); m.quad(q(-r + b, r, y0), q(r - b, r, y0), q(r2 - b, r2, y1), q(-r2 + b, r2, y1), cc, [f[0], (r - r2) / (y1 - y0), f[1]]); if (b) m.quad(q(r - b, r, y0), [x + f[0] * (r - b) + e[0] * r, g + y0, z + f[1] * (r - b) + e[1] * r], [x + f[0] * (r2 - b) + e[0] * r2, g + y1, z + f[1] * (r2 - b) + e[1] * r2], q(r2 - b, r2, y1), cc, [f[0] + e[0], 0, f[1] + e[1]]); } }, tapa = (r: number, y: number, col: string) => { const q = (a: number, b: number): V3 => [x + u[0] * a + v[0] * b, g + y, z + u[1] * a + v[1] * b]; m.quad(q(-r, -r), q(r, -r), q(r, r), q(-r, r), col, ARRIBA); };
  m.con(MAT.piedra, () => { caja(0.19, 0.765, 0.81, 0.012, OSCURA, 0.178); caja(0.176, 0.81, 0.935, 0.012, '#7a6c57'); caja(0.172, 0.943, 1.13, 0.012, '#80725b'); caja(0.166, 0.93, 0.945, 0, JUNTA); caja(0.176, 1.13, 1.165, 0, '#6d5e4a', 0.228); caja(0.236, 1.165, 1.215, 0.01, '#74664f'); tapa(0.236, 1.215, '#85755d'); torno(m, [x, g + 1.21, z], [[0.15, 0], [0.142, 0.025], [0.125, 0.03]], 16, OSCURA); esfera(m, [x, g + 1.235, z], 0.13, '#5f5440', 16); });
  // Grifo de latón con mando claro, en la cara norte, bajo la cornisa.
  { const q = (f: number, y: number, s = 0): V3 => [x - v[0] * f + u[0] * s, g + y, z - v[1] * f + u[1] * s]; d.con(MAT.metal, () => { tubo(d, [q(0.165, 1.075), q(0.225, 1.075), q(0.238, 1.06), q(0.24, 1.035)], 0.011, '#a39a86', 7); tubo(d, [q(0.21, 1.075), q(0.21, 1.105)], 0.008, '#a39a86', 6); tubo(d, [q(0.21, 1.108, -0.022), q(0.21, 1.108, 0.022)], 0.007, '#c9d2d8', 6); }); }
  // Registro redondo de fundición al pie.
  { const tx = -18.58, tz = 10.62, y = suelo(tx, tz) + 0.05; m.con(MAT.metal, () => torno(m, [tx, y, tz], [[0.235, -0.01], [0.235, 0.004], [0.002, 0.004]], 22, '#4d3c37')); d.con(MAT.metal, () => { for (const r of [0.08, 0.15, 0.21]) torno(d, [tx, y + 0.003, tz], [[r + 0.008, 0], [r, 0.005], [r - 0.008, 0]], 20, '#5d4a43'); }); }
  cerco(Array.from({ length: 8 }, (_, k): P2 => [x + Math.cos((k * TAU) / 8) * 0.62, z + Math.sin((k * TAU) / 8) * 0.62]));
}

/** Abrevadero de la esquina: pila rectangular, respaldo de sillares escalonado, murete enfoscado y peldaños que bajan junto a la casa. */
function abrevadero(m: Malla, d: Malla, suelo: Suelo, cerco: (p: P2[]) => void, seg: Segmento[]) {
  const A: P2 = [-21.12, 7.68], en = (s: number, v: number): P2 => [A[0] + U[0] * s + U[1] * v, A[1] + U[1] * s - U[0] * v], g = Math.min(suelo(...en(0.3, -0.3)), suelo(...en(1.7, -0.3)), suelo(...en(3, 0.3))) + 0.02, P = new Plano(en(0, 0), en(1, 0), g), S = -0.7, F = -1.95;
  // Pila de una pieza, hueca de verdad: paredes de unos 12 cm y fondo a media altura.
  m.con(MAT.piedra, () => { const T = 0.12, L = 1.7, h = 0.55, y0 = 0.2; P.caja(m, 0, L, -0.15, h, -T, 0, '#7a705f', 0.035); for (const s of [0, L - T]) P.caja(m, s, s + T, -0.15, h, S, -T, '#7d7361', 0); m.quad(P.en(T, y0, -T), P.en(L - T, y0, -T), P.en(L - T, y0, S), P.en(T, y0, S), '#5d5748', ARRIBA);
    m.quad(P.en(T, y0, -T), P.en(L - T, y0, -T), P.en(L - T, h, -T), P.en(T, h, -T), '#6f6756', P.dir(0, 0, -1)); });
  // Respaldo: tres hiladas que se estrechan hasta la altura de la plaza.
  const H: [number, number, number, number, string][] = [[-0.12, 1.42, -0.15, 0.93, '#857a68'], [0.12, 1.02, 0.93, 1.3, '#83786a'], [0.4, 0.78, 1.3, 1.66, '#7d7364']];
  m.con(MAT.piedra, () => { for (const [a, b, y0, y1, c] of H) P.caja(m, a, b, y0, y1, S - 0.2, S + 0.03, c, 0.015); });
  // Muro que cierra la plaza por el norte y murete de la derecha, con sus desconchones.
  const E = en(-1.08, -S), W = new Plano(E, en(1.42, -S), g), R1 = 3.17, y1 = 1.74;
  m.con(MAT.enfoscado, () => { W.caja(m, -0.1, W.L, -0.15, y1, -0.2, 0, MURO); P.caja(m, 1.42, R1, -0.15, 1.22, S - 0.22, S, MURO, 0.01); P.caja(m, 1.42, R1 + 0.02, 1.22, 1.25, S - 0.24, S + 0.02, '#8d8172'); });
  // Relleno a la altura de la plaza entre ese muro y la casa.
  m.con(MAT.hormigon, () => m.quad(P.en(-1.3, y1, S), P.en(0.36, y1, S), P.en(0.36, y1, F), P.en(-1.6, y1, F), '#938d82', ARRIBA));
  // Peldaños entre el murete y la casa: se ven el último y el pasamanos.
  m.con(MAT.piedra, () => { const n = 7, a = 0.35, L = R1 - a; for (let i = 0; i < n; i++) P.caja(m, a + (L * i) / n, i === n - 1 ? R1 : a + (L * (i + 1)) / n + 0.02, -0.15, y1 - ((y1 - 0.24) * i) / (n - 1), F, S - 0.22, tono('#857c6c', al(i * 3), 0.08)); });
  { const Q = new Plano(en(0.6, -F - 0.1), en(3.0, -F - 0.1), g); m.con(MAT.metal, () => { const a = Q.en(0.1, 2.35, 0), b = Q.en(2.5, 1.12, 0); tubo(m, [a, b], 0.02, '#4a443e', 6); for (const t of [0.08, 0.5, 0.92]) { const p = Q.en(0.1 + 2.4 * t, 2.35 - 1.23 * t, 0); tubo(m, [p, [p[0] - Q.n[0] * 0.09, p[1] - 0.03, p[2] - Q.n[2] * 0.09]], 0.01, '#4a443e', 4); } }); }
  // Caja eléctrica, tubo negro y rejilla del murete.
  m.con(MAT.plastico, () => P.caja(m, 1.12, 1.3, 1.1, 1.36, S - 0.2, S + 0.05, '#cbc3a2', 0.012));
  d.con(MAT.plastico, () => { tubo(d, [P.en(1.25, 1.1, S + 0.03), P.en(1.24, 0.98, S + 0.03), P.en(1.15, 0.95, S + 0.03), P.en(0.6, 0.955, S + 0.03)], 0.011, '#1d1d1e', 5); tubo(d, [P.en(1.3, 1.5, S + 0.04), P.en(1.42, 1.15, S + 0.05), P.en(1.55, 0.75, S + 0.05), P.en(1.68, 0.42, S + 0.06), P.en(1.95, 0.3, S + 0.06), P.en(2.15, 0.2, S + 0.1), P.en(2.25, 0.06, S + 0.2)], 0.009, '#1d1d1e', 5); P.rect(d, 1.46, 1.51, 0.58, 0.8, S + 0.03, '#26241f'); });
  cerco([en(0, 0), en(1.7, 0), en(1.7, -S), en(R1, -S), en(R1, -F), en(-1.1, -F)]); seg.push([...E, ...en(0, -S)]);
}

/** Poyo corrido al pie del muro: mampuestos oscuros y losa con el canto redondeado, más ancho por el extremo sur. */
function poyo(m: Malla, suelo: Suelo, cerco: (p: P2[]) => void) {
  const a: P2 = [-20.72, 10.5], b: P2 = [-21.14, 7.72], g = Math.min(suelo(...a), suelo(...b)) + 0.02, P = new Plano(b, a, g), Q = new Plano(a, [muroA(10.36) - 0.02, 10.36], g), fondo = (s: number) => { const p = P.en(s, 0, 0); return -(p[0] - muroA(p[2])) - 0.03; };
  // Plano mira al este: de norte (b) a sur (a).
  const cara = (X: Plano, L: number, v: number) => X.con(m, 2, () => X.rect(m, 0, L, -0.15, 0.4, v, '#6f685a'));
  cara(new Plano(a, b, g), P.L, 0); cara(new Plano(Q.en(Q.L, 0, 0).filter((_, i) => i !== 1) as P2, a, g), Q.L, 0);
  m.con(MAT.piedra, () => { const n = 5, V = (s: number, v: number, h: number): V3 => { const p = P.en(s, 0, 0); return [p[0] + v, g + h, p[2]]; }; for (let i = 0; i < n; i++) { const s0 = (P.L * i) / n + (i ? 0.006 : 0), s1 = (P.L * (i + 1)) / n - (i < n - 1 ? 0.006 : -0.03), c = tono('#77705f', al(i * 5.1), 0.1), f0 = fondo(s0), f1 = fondo(s1);
    m.quad(V(s0, 0.0, 0.5), V(s1, 0.0, 0.5), V(s1, f1, 0.5), V(s0, f0, 0.5), c, ARRIBA); m.quad(V(s0, 0.035, 0.47), V(s1, 0.035, 0.47), V(s1, 0, 0.5), V(s0, 0, 0.5), c, [1, 1, 0]); m.quad(V(s0, 0.035, 0.4), V(s1, 0.035, 0.4), V(s1, 0.035, 0.47), V(s0, 0.035, 0.47), c, [1, 0, 0]);
    if (i === n - 1) { m.quad(V(s1, 0.035, 0.4), V(s1, f1, 0.4), V(s1, f1, 0.47), V(s1, 0.035, 0.47), c, [0, 0, 1]); m.quad(V(s1, 0.035, 0.47), V(s1, f1, 0.47), V(s1 - 0.03, f1, 0.5), V(s1 - 0.03, 0, 0.5), c, [0, 1, 1]); } } });
  cerco([a, b, [muroA(7.72), 7.72], [muroA(10.36), 10.36]]);
}

/** Pila rectangular, tina troncocónica, piedra suelta y pila con plantas junto a la cochera. */
function pilas(m: Malla, d: Malla, suelo: Suelo, cerco: (p: P2[]) => void) {
  { const g = suelo(-20.6, 11.3) + 0.02, P = new Plano([-20.93, 11.62], [-20.2, 11.33], g), L = P.L, c = '#938a78', e = 0.1; m.con(MAT.piedra, () => { const y = 0.33, f = 0.13, ox = L - e - 0.03; P.caja(m, 0, L, -0.05, y, -e - 0.02, 0, c, 0.045); P.caja(m, 0, L, -0.05, y, -0.5, -0.4, c, 0.04); for (const [a, b] of [[0, e + 0.03], [ox, L]]) P.caja(m, a, b, -0.05, y - 0.004, -0.42, -0.1, tono(c, al(a), 0.06), 0.02); m.quad(P.en(e, f, -0.1), P.en(L - e, f, -0.1), P.en(L - e, f, -0.42), P.en(e, f, -0.42), '#6a6253', ARRIBA); m.quad(P.en(e, f, -e - 0.02), P.en(L - e, f, -e - 0.02), P.en(L - e, y, -e - 0.02), P.en(e, y, -e - 0.02), '#857b6a', P.dir(0, 0, -1)); m.quad(P.en(e, f, -0.4), P.en(L - e, f, -0.4), P.en(L - e, y, -0.4), P.en(e, y, -0.4), '#8b8170', P.n); }); cerco([[-20.93, 11.62], [-20.2, 11.33], [-20.38, 10.87], [-21.1, 11.15]]); }
  { const x = -21.05, z = 12.05, g = suelo(x, z) + 0.02; m.con(MAT.piedra, () => torno(m, [x, g, z], [[0.2, -0.05], [0.24, 0.02], [0.31, 0.44], [0.325, 0.47], [0.315, 0.5], [0.265, 0.5], [0.25, 0.38], [0.002, 0.38]], 20, '#7b6d58')); d.con(MAT.tierra, () => torno(d, [x, g, z], [[0.25, 0.385], [0.002, 0.39]], 14, '#4d4538')); cerco([[x - 0.3, z], [x, z + 0.3], [x + 0.3, z], [x, z - 0.3]]); }
  { const g = suelo(-21.2, 10.95) + 0.02; m.con(MAT.piedra, () => { torno(m, [-21.25, g, 10.95], [[0.36, -0.03], [0.34, 0.12], [0.26, 0.17], [0.002, 0.18]], 9, '#6a6355', 0.4); const P = new Plano([-21.35, 11.02], [-21.12, 10.94], g + 0.17); P.caja(m, 0, 0.22, 0, 0.05, -0.09, 0, '#ab9c7c', 0.015); }); }
  // Pila redondeada sobre dos tacos, con plantas; pegada a la pared, entre la cochera y la esquina.
  { const x = -15.72, z = 4.35, g = suelo(x, z) + 0.03, P = new Plano([x - 0.36, z + 0.066], [x + 0.348, z - 0.064], g), n = 18, R: P2[] = [[0.6, 0.12], [0.88, 0.2], [1, 0.33], [0.96, 0.44], [0.8, 0.45], [0.76, 0.41]]; m.con(MAT.piedra, () => { for (const s of [0.1, 0.42]) P.caja(m, s, s + 0.2, -0.03, 0.13, -0.17, 0.1, '#8f8069', 0.01); for (let i = 0; i + 1 < R.length; i++) for (let k = 0; k < n; k++) { const q = (j: number, r: P2): V3 => { const a = (j / n) * TAU; return P.en(0.36 + Math.cos(a) * 0.35 * r[0], r[1], Math.sin(a) * 0.24 * r[0]); }, a = ((k + 0.5) / n) * TAU, dy = R[i + 1][1] - R[i][1], dr = R[i + 1][0] - R[i][0]; m.quad(q(k, R[i]), q(k + 1, R[i]), q(k + 1, R[i + 1]), q(k, R[i + 1]), tono(MEDIA, al(k * 3 + i), 0.08), P.dir(Math.cos(a) * dy, -dr * 0.3, Math.sin(a) * dy)); } });
    m.con(MAT.tierra, () => m.quad(P.en(0.12, 0.415, 0.14), P.en(0.6, 0.415, 0.14), P.en(0.6, 0.415, -0.14), P.en(0.12, 0.415, -0.14), '#4b4336', ARRIBA)); mata(m, d, P.en(0.36, 0.41, 0), [P.u[0], P.u[2]], 0.6, 0.36, { planta: 'arbusto', porte: 0.13, sem: 4 }); m.con(MAT.piedra, () => { for (const s of [0.2, 0.34, 0.47]) esfera(m, P.en(s, 0.46, 0.17), 0.035, '#c4bba7', 6); }); cerco([plano(P, 0, 0.26), plano(P, 0.72, 0.26), plano(P, 0.72, -0.2), plano(P, 0, -0.2)]); }
}
const plano = (P: Plano, s: number, v: number): P2 => { const [x, , z] = P.en(s, 0, v); return [x, z]; };

/** Copa cerrada: casco facetado barato y hojas sueltas solo de cerca. */
function copa(m: Malla, d: Malla, [x, y, z]: V3, [rx, ry, rz]: V3, cs: string[], n: number, s: number, o: { punta?: number; hueco?: number; hoja?: number } = {}) {
  const pu = o.punta ?? 0, N = 14, M = 9; m.con(MAT.hoja, () => { const k0 = o.hueco ?? 1, q = (i: number, k: number): V3 => { const t = (k / M) * Math.PI, a = (i / N) * TAU, e = k0 * (1 + 0.16 * (al((i % N) * 3.1 + k * 7.7 + s) - 0.5)), w = Math.sin(t) * (1 - pu * (1 - k / M)); return [x + Math.cos(a) * rx * w * e, y + Math.cos(t) * ry * e, z + Math.sin(a) * rz * w * e]; }; for (let k = 0; k < M; k++) for (let i = 0; i < N; i++) { const A = q(i, k); m.quad(A, q(i + 1, k), q(i + 1, k + 1), q(i, k + 1), tono(cs[0], al(i * 3 + k + s), 0.18), [A[0] - x, (A[1] - y) * 0.7 + 0.01, A[2] - z]); } });
  d.con(MAT.hoja, () => { for (let i = 0; i < n; i++) { const t = Math.acos(1 - 2 * al(i * 1.7 + s)), a = al(i * 2.9 + s) * TAU, k = 1 - t / Math.PI, w = Math.sin(t) * (1 - pu * k), e = 0.86 + 0.26 * al(i * 5.3 + s), p: V3 = [x + Math.cos(a) * rx * w * e, y + Math.cos(t) * ry * e, z + Math.sin(a) * rz * w * e], l = (o.hoja ?? 0.024) * (0.8 + 0.7 * al(i * 7 + s)), g = al(i * 4.1) * TAU; d.tri([p[0] - Math.cos(g) * l, p[1] - l * 0.5, p[2] - Math.sin(g) * l], [p[0] + Math.cos(g) * l, p[1] - l * 0.5, p[2] + Math.sin(g) * l], [p[0] + Math.sin(g) * l * 0.7, p[1] + l * 1.2, p[2] - Math.cos(g) * l * 0.7], cs[i % cs.length], [Math.cos(a), 0.6, Math.sin(a)]); } });
}

/** Un ciruelo rojo (uno solo, con dos masas de copa) en alcorque de piedra, y el arbusto recortado en forma de huevo. */
function arboles(m: Malla, d: Malla, suelo: Suelo, cerco: (p: P2[]) => void) {
  { const x = -18.49, z = 7.0, g = suelo(x, z) + 0.02, P = new Plano([-18.98, 7.68], [-17.92, 7.49], g), L = P.L, T = '#43362e', D = (a: number, y: number, b = 0): V3 => [x + 0.918 * a + 0.397 * b, g + y, z - 0.397 * a + 0.918 * b];
    m.con(MAT.piedra, () => { P.caja(m, 0, L, -0.08, 0.13, -0.1, 0, '#857b67', 0.012); P.caja(m, 0, 0.1, -0.08, 0.13, -0.75, -0.1, '#7b725f'); P.caja(m, L - 0.1, L, -0.08, 0.13, -0.75, -0.1, '#8b816d'); });
    m.con(MAT.tierra, () => m.quad(P.en(0.1, 0.07, -0.1), P.en(L - 0.1, 0.07, -0.1), P.en(L - 0.1, 0.07, -0.75), P.en(0.1, 0.07, -0.75), '#4a4032', ARRIBA));
    d.con(MAT.hierba, () => { for (let i = 0; i < 160; i++) { const s = 0.12 + (L - 0.24) * al(i * 3.1), v = -0.12 - 0.6 * al(i * 5.7), h = 0.04 + 0.09 * al(i * 2.3), a = al(i * 9.1) * TAU, p = P.en(s, 0.065, v); d.tri([p[0] - Math.cos(a) * 0.008, p[1], p[2] - Math.sin(a) * 0.008], [p[0] + Math.cos(a) * 0.008, p[1], p[2] + Math.sin(a) * 0.008], [p[0] + 0.03 * (al(i) - 0.5), p[1] + h, p[2] + 0.03 * (al(i * 7) - 0.5)], i % 3 ? '#4f6030' : '#66703a', ARRIBA); } });
    m.con(MAT.madera, () => { tubo(m, [D(0, -0.05), D(-0.02, 0.35), D(0.01, 0.8), D(0.03, 1.2)], 0.12, T, 9, 0.105); tubo(m, [D(0.02, 1.12), D(-0.18, 1.3), D(-0.5, 1.45, 0.05), D(-0.85, 1.75, 0.08), D(-1.15, 2.15, 0.1)], 0.075, T, 7, 0.03); tubo(m, [D(0.02, 1.15), D(-0.04, 1.5), D(-0.02, 1.95), D(-0.2, 2.5)], 0.07, T, 7, 0.028); tubo(m, [D(0.04, 1.15), D(0.22, 1.42), D(0.38, 1.75), D(0.42, 2.15), D(0.62, 2.7)], 0.07, T, 7, 0.028); });
    d.con(MAT.madera, () => { for (let i = 0; i < 16; i++) { const l = i < 8, a = i * 2.4, b: V3 = l ? D(-0.7 - 0.05 * (i % 4), 1.65 + 0.06 * i, 0.06) : D(0.1 + 0.05 * (i % 5), 1.7 + 0.08 * (i - 8), 0), e: V3 = [b[0] + Math.cos(a) * 0.55, b[1] + 0.35 + 0.2 * al(i), b[2] + Math.sin(a) * 0.5]; tubo(d, [b, [(b[0] + e[0]) / 2, (b[1] + e[1]) / 2 + 0.05, (b[2] + e[2]) / 2], e], 0.018, T, 5, 0.007); } });
    // Vendas claras de la rama podada.
    d.con(MAT.tela, () => { tubo(d, [D(-0.12, 1.25), D(-0.22, 1.33)], 0.088, '#c9bd8a', 8); tubo(d, [D(-0.42, 1.42, 0.04), D(-0.5, 1.46, 0.05)], 0.075, '#cfc59b', 8); });
    const R = ['#3a2028', '#4a2832', '#5a333d', '#2f1a21', '#6a3f48']; [[-1.2, 2.2, 0.1, 0.55, 0.5], [-0.95, 2.65, -0.15, 0.45, 0.35], [-0.65, 1.95, 0.2, 0.42, 0.36], [0.05, 2.5, 0.05, 0.55, 0.45], [0.5, 2.75, -0.1, 0.45, 0.4], [0.35, 2.2, 0.25, 0.42, 0.3], [-0.2, 2.15, -0.25, 0.4, 0.3]].forEach(([a, y, b, r, h], i) => copa(m, d, D(a, y, b), [r, h, r], R, 900, i * 5.3 + 2, { hueco: 0.7, hoja: 0.025 }));
    cerco([plano(P, 0, 0.02), plano(P, L, 0.02), plano(P, L, -0.8), plano(P, 0, -0.8)]); }
  { const x = -20.72, z = 13.3, g = suelo(x, z) + 0.02; m.con(MAT.madera, () => { tubo(m, [[x - 0.1, g - 0.1, z], [x - 0.04, g + 0.4, z], [x, g + 0.9, z]], 0.075, '#54453a', 7); for (const a of [0.4, 2.3, 4.2]) tubo(m, [[x - 0.04, g + 0.4, z], [x + Math.cos(a) * 0.4, g + 0.95, z + Math.sin(a) * 0.4]], 0.035, '#54453a', 5); });
    copa(m, d, [x, g + 1.6, z], [1.05, 1.05, 1.05], ['#3f5225', '#4d6129', '#5d7031', '#354720', '#76803a'], 5200, 3, { punta: 0.3, hoja: 0.026, hueco: 0.95 });
    m.con(MAT.piedra, () => { const l: P2[] = [[muroA(12.6) + 0.1, 12.6], [-20.75, 12.75], [-20.55, 13.4], [-20.7, 14.1], [muroA(14.4) + 0.1, 14.4]]; for (let k = 0; k + 1 < l.length; k++) { const P = new Plano(l[k + 1], l[k], g); P.caja(m, -0.03, P.L + 0.03, -0.06, 0.1, -0.09, 0, tono(OSCURA, al(k), 0.1), 0.015); } });
    m.con(MAT.tierra, () => m.quad([muroA(12.6) + 0.05, g + 0.045, 12.65], [-20.75, g + 0.045, 12.8], [-20.7, g + 0.045, 14.05], [muroA(14.4) + 0.05, g + 0.045, 14.35], '#4f4636', ARRIBA)); d.con(MAT.hierba, () => { for (let i = 0; i < 260; i++) { const zz = 12.75 + 1.4 * al(i * 3.1), xx = muroA(zz) + 0.12 + (-20.75 - muroA(zz) - 0.1) * al(i * 5.7), h = 0.05 + 0.12 * al(i * 2.3), a = al(i * 9.1) * TAU; d.tri([xx - Math.cos(a) * 0.009, g + 0.04, zz - Math.sin(a) * 0.009], [xx + Math.cos(a) * 0.009, g + 0.04, zz + Math.sin(a) * 0.009], [xx + 0.04 * (al(i) - 0.5), g + 0.04 + h, zz], i % 3 ? '#4f6030' : '#66703a', ARRIBA); } });
    cerco([[x - 0.3, z - 0.2], [x + 0.2, z - 0.2], [x + 0.2, z + 0.2], [x - 0.3, z + 0.2]]); }
}

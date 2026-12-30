/** Palo, fase 2.1: ermitas de Santa Brígida (junto a la carretera de Ligüerre) y de San Pedro y Santa Bárbara (cerro al oeste), en versión sencilla.
 *  Plantas: ortofoto PNOA y, en Santa Bárbara, Catastro y vértice geodésico 25029 del IGN, que está sobre una esquina de su tejado.
 *  Alturas: proporción de las fotos, contrastadas con el láser del IGN (unos 3 m en ambas). Los muros que no salen en foto van sin huecos.
 *  El relieve de los dos cerros es el oficial del IGN (ermitasRelieve.ts). */
import { alturaTerreno, azar, registrarSuelo, type Datos } from '../../datos';
import type { Segmento } from '../edificios';
import { MAT, matiz, type Malla, type V3 } from '../malla';
import { hojas } from '../piezas';
import { COTA_BAR, COTA_BRI } from './ermitasRelieve';
import { ARRIBA, cuadro, HIERRO, obra, type P2, Plano, torno, tubo, vano } from '../obra';

type Suelo = (x: number, z: number) => number;
const HUECO = '#24211e';
/** Marco local: `a` hacia el fondo desde la fachada y `b` a la derecha de quien entra. */
const marco = (o: P2, u: P2) => { const l = Math.hypot(...u), e: P2 = [u[0] / l, u[1] / l]; return { f: (a: number, b: number): P2 => [o[0] + e[0] * a - e[1] * b, o[1] + e[1] * a + e[0] * b], g: (x: number, z: number): P2 => [(x - o[0]) * e[0] + (z - o[1]) * e[1], (z - o[1]) * e[0] - (x - o[0]) * e[1]] }; };

const BRI = { ...marco([-78.3, 1105.4], [0.945, 0.327]), y: COTA_BRI, W: 2, L: 7.8 };
const BAR = { ...marco([-1023.7, 485.1], [0.9, 0.436]), y: COTA_BAR, W: 4.4, L: 4.9 };
/** Escalones de hormigón de Santa Bárbara, de arriba abajo: [fondo hacia la calle, lado izquierdo, lado derecho, cota]. */
const PASOS = [0, 1, 2, 3].map((k): [number, number, number, number] => [2 + k * 0.42, -0.2 - k * 0.1, 3.9 + k * 0.1, -k * 0.27]);

/** Los escalones se pisan. El rellano de cada ermita va en el propio terreno (ermitasRelieve.ts). */
export function suelosErmitas(d: Datos) {
  const [x, z] = BAR.f(-1.6, 2), alto = (u: number, v: number) => { const [a, b] = BAR.g(u, v); for (const [p, b0, b1, h] of PASOS) if (a <= 0.05 && a >= -p && b >= b0 && b <= b1) return BAR.y + h; return null; };
  registrarSuelo(d, { x0: x - 5, x1: x + 5, z0: z - 5, z1: z + 5, dentro: (u, v) => (alto(u, v) ?? -1e9) > alturaTerreno(d, u, v), y: (u, v) => alto(u, v)! });
}

const al = (k: number) => azar(k * 2.17 + 0.31);
/** Matas bajas de monte (aliaga, tomillo, romero) y piedra suelta por la ladera, fuera del rellano y de la calzada. Reparto supuesto; la vegetación, la de las fotos. */
function monte(m: Malla, suelo: Suelo, M: typeof BRI, n: number, r: number, vale: (a: number, b: number) => boolean, sem: number, verdes: string[], roca: string[]) {
  for (let i = 0; i < n; i++) {
    const a = (al(sem + i * 3) - 0.5) * 2 * r, b = (al(sem + i * 3 + 1) - 0.5) * 2 * r; if (!vale(a, b)) continue;
    const [x, z] = M.f(a, b), y = suelo(x, z), t = al(sem + i * 3 + 2);
    if (t < 0.72) { const R = 0.22 + 0.34 * al(i + sem * 5); m.con(MAT.hoja, () => hojas(m, Math.round(26 + R * 60), sem * 31 + i, 0.13, verdes, (u, v) => { const g = u * 6.283, e = v * 1.45, q: V3 = [Math.cos(g) * Math.cos(e), Math.sin(e), Math.sin(g) * Math.cos(e)]; return { p: [x + q[0] * R, y - 0.04 + q[1] * R * 0.8, z + q[2] * R], n: q }; })); }
    else m.con(MAT.piedra, () => { const R = 0.1 + 0.3 * al(i * 7 + sem) ** 2, N = 6, p = (k: number, h: number, s: number): V3 => { const g = (k / N) * 6.283 + t * 9, e = R * s * (0.75 + 0.5 * al(i * 11 + (k % N))); return [x + Math.cos(g) * e * 1.25, y + h * R, z + Math.sin(g) * e]; }, c = roca[i % roca.length]; for (let k = 0; k < N; k++) { const g = ((k + 0.5) / N) * 6.283 + t * 9, w: V3 = [Math.cos(g), 0.5, Math.sin(g)]; m.quad(p(k, -0.5, 1), p(k + 1, -0.5, 1), p(k + 1, 0.42, 0.72), p(k, 0.42, 0.72), matiz(c, al(i + k), 0.08), w); m.tri(p(k, 0.42, 0.72), p(k + 1, 0.42, 0.72), [x, y + R * 0.62, z], matiz(c, al(i * 3 + k), 0.08), ARRIBA); } });
  }
}

function taller(m: Malla, segs: Segmento[]) {
  const O = obra(m, m);
  const muro = (a: P2, b: P2, y: number, borde: P2[], h: P2[][], c: string, tipo = 2, hondo = 0.3) => { const P = new Plano(a, b, y); O.comun(P, tipo, borde, h, c, hondo); segs.push([...a, ...b] as Segmento); return P; };
  const recto = (L: number, pie: number, alto: number): P2[] => [[0, pie], [L, pie], [L, alto], [0, alto]], pico = (L: number, pie: number, alto: number, hc: number): P2[] => [[0, pie], [L, pie], [L, alto], [L / 2, hc], [0, alto]];
  /** Cubierta de losas a dos aguas con el caballete a lo largo de `a`; `b0` a `b1` es el ancho entre muros. */
  const tejado = (f: (a: number, b: number) => P2, a0: number, a1: number, b0: number, b1: number, y: number, h: number, hc: number, c: string, v = 0.16) => {
    const bc = (b0 + b1) / 2, k = (hc - h) / (bc - b0), p = (a: number, b: number, e = 0): V3 => { const w = f(a, b); return [w[0], y + hc - Math.abs(b - bc) * k + e, w[1]]; }, dir = (a: number, b: number): V3 => { const o = f(0, 0), w = f(a, b); return [w[0] - o[0], 0, w[1] - o[1]]; }, G = 0.13;
    for (const [e, s] of [[b0 - v, -1], [b1 + v, 1]]) {
      // Cuatro hiladas solapadas, para que el borde de las losas se vea en escalón.
      m.con(MAT.piedra, () => { for (let i = 0; i < 4; i++) { const u = e + ((bc - e) * i) / 4, w = e + ((bc - e) * (i + 1)) / 4, g = G - 0.015; const nl = 9, la = (j: number) => a0 - v + ((a1 - a0 + 2 * v) * (j <= 0 ? 0 : j >= nl ? nl : j + (i % 2 ? 0.35 : -0.15))) / nl; for (let j = 0; j < nl; j++) m.quad(p(la(j), u, g + 0.05), p(la(j + 1), u, g + 0.05), p(la(j + 1), w, g), p(la(j), w, g), matiz(c, Math.abs(Math.sin(i * 7.3 + j * 3.9 + s)), 0.16), ARRIBA); m.quad(p(a0 - v, u, i ? g - 0.02 : 0), p(a1 + v, u, i ? g - 0.02 : 0), p(a1 + v, u, g + 0.05), p(a0 - v, u, g + 0.05), matiz(c, 0.3, 0.05).multiplyScalar(0.7), dir(0, s)); }
        const o = matiz(c, 0.5, 0.05).multiplyScalar(0.7); for (const [a, n] of [[a0 - v, -1], [a1 + v, 1]]) m.quad(p(a, e), p(a, bc), p(a, bc, G), p(a, e, G + 0.03), o, dir(n, 0)); m.quad(p(a0 - v, e), p(a1 + v, e), p(a1 + v, bc), p(a0 - v, bc), o, [0, -1, 0]); });
    }
    return { p, k, bc, G };
  };
  return { O, muro, recto, pico, tejado };
}

/** Santa Brígida: nave de mampostería con el pórtico abierto en arco bajo el mismo tejado; puerta entre dos ventanucos al fondo. */
function santaBrigida(m: Malla, suelo: Suelo, segs: Segmento[]) {
  const T = taller(m, segs), { f, W, L, y } = BRI, H = 2.3, HC = 3.35, R = 1.35, AR = 1.15, pie = -2.2, C = '#988e7d', F = 1.5;
  monte(m, suelo, BRI, 420, 22, (a, b) => !(a > -1.9 && a < 8.6 && Math.abs(b) < 3) && a > -4.4 && !(a < 0 && a > -4 && Math.abs(b) < 1.4), 5, ['#6f7a3a', '#82893f', '#56682f', '#938c4c'], ['#b98f6d', '#a99a82']);
  // Valla de rollizos delante y cartel, como en Street View (abril de 2025).
  { const L: P2[] = [[-1.9, -3.4], [-1.8, 3], [-2.4, 9], [-1.4, 14], [0.8, 18]], N: P2[] = []; L.slice(1).forEach((q, k) => { const p = L[k], n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2); for (let i = k ? 1 : 0; i <= n; i++) N.push(f(p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n)); });
    const e = (p: P2, h: number): V3 => [p[0], suelo(...p) + h, p[1]]; m.con(MAT.madera, () => N.forEach((p, k) => { tubo(m, [e(p, -0.2), e(p, 1.02)], 0.055, '#a8987c', 7); const q = N[k + 1]; if (q) for (const h of [0.5, 0.93]) tubo(m, [e(p, h), e(q, h)], 0.042, '#b3a386', 6); })); N.forEach((p, k) => { if (N[k + 1]) segs.push([...p, ...N[k + 1]] as Segmento); });
    const c = new Plano(f(-3.8, 9.3), f(-3.8, 10.1), suelo(...f(-3.8, 9.7))); m.con(MAT.metal, () => { for (const s of [0.1, 0.7]) tubo(m, [c.en(s, -0.2, 0), c.en(s, 1.5, 0)], 0.025, '#8d9092', 5); c.caja(m, 0, 0.8, 0.95, 1.5, -0.012, 0.012, '#e8e6df'); }); }
  const boca = vano(W, R * 2, 0, AR + R), P = new Plano(f(0, -W), f(0, W), y);
  T.O.comun(P, 3, T.pico(W * 2, pie, H, HC), [boca], '#e4dfd3', 0.01);
  // Se entra en el pórtico: los topes van en las jambas y en el muro de la puerta.
  for (const s of [-1, 1]) segs.push([...f(0, s * W), ...f(0, s * R)] as Segmento, [...f(0, s * R), ...f(F, s * R)] as Segmento);
  segs.push([...f(F, -R), ...f(F, R)] as Segmento);
  m.con(MAT.enfoscado, () => { P.derrame(m, boca, 0, -F, '#d9d1c2'); P.fondo(m, boca, -F, '#e0dace'); T.O.rosca(P, W, AR, R, 0.17, 0.012, 14, ['#b8a68a'], { tipo: MAT.enfoscado, junta: 0 }); for (const s of [W - R - 0.17, W + R]) P.rect(m, s, s + 0.17, 0, AR, 0.012, '#b8a68a'); P.rect(m, W - 0.6, W + 0.6, 0, 1.95, -F + 0.012, '#c4b8a6'); });
  m.con(MAT.losa, () => { const q = (a: number, b: number): V3 => { const w = f(a, b); return [w[0], y + 0.01, w[1]]; }; m.quad(q(0, -R), q(0, R), q(F, R), q(F, -R), '#94897a', ARRIBA); });
  m.con(MAT.madera, () => { P.rect(m, W - 0.42, W + 0.42, 0.02, 1.78, -F + 0.03, '#4a3b2e'); for (const h of [0.3, 0.9, 1.5]) P.rect(m, W - 0.42, W + 0.42, h, h + 0.05, -F + 0.04, '#2f2820'); });
  m.con(MAT.vidrio, () => { for (const s of [-0.95, 0.95]) P.rect(m, W + s - 0.13, W + s + 0.13, 0.95, 1.28, -F + 0.02, HUECO); });
  T.muro(f(0, W), f(L, W), y, T.recto(L, pie, H), [], C); T.muro(f(L, W), f(L, -W), y, T.pico(W * 2, pie, H, HC), [], C); T.muro(f(L, -W), f(0, -W), y, T.recto(L, pie, H), [], C);
  const q = T.tejado(f, 0, L, -W, W, y, H, HC, '#77736a');
  // Caballete de teja roja.
  m.con(MAT.teja, () => { for (const s of [-1, 1]) m.quad(q.p(-0.18, s * 0.17, q.G + 0.05), q.p(L + 0.18, s * 0.17, q.G + 0.05), q.p(L + 0.18, 0, q.G + 0.09), q.p(-0.18, 0, q.G + 0.09), '#a8674b', ARRIBA); });
}

/** San Pedro y Santa Bárbara: caseta de piedra con el arco cegado en la fachada, escalones de hormigón, barandilla y el vértice geodésico en la esquina. */
function santaBarbara(m: Malla, suelo: Suelo, segs: Segmento[]) {
  const T = taller(m, segs), { f, W, L, y } = BAR, H = 2.3, HC = 3.2, HP = 2.55, pie = -4.8, C = '#a39a88', c = W / 2, k = (HC - H) / c, N = 0.9;
  monte(m, suelo, BAR, 480, 24, (a, b) => !(a > -6.5 && a < 5.6 && b > -1 && b < 6.4), 9, ['#6f7a45', '#7d8450', '#596a3a', '#8f8c55'], ['#a8a294', '#968f80', '#b5ad9c']);
  // Fachada: el hastial sube a la derecha hasta la base del vértice.
  const puerta = cuadro(c - 0.41, c + 0.41, 0, 1.68), P = T.muro(f(0, 0), f(0, W), y, [[0, pie], [W, pie], [W, HP], [W - N, HP], [W - N, HC - k * (c - N)], [c, HC], [0, H]], [puerta], C);
  m.con(MAT.vidrio, () => P.fondo(m, puerta, -0.29, '#1d1b19')); m.con(MAT.tela, () => P.rect(m, c - 0.38, c + 0.38, 0.38, 1.6, -0.2, '#a9a69e')); m.con(MAT.madera, () => P.caja(m, c - 0.5, c + 0.5, 1.68, 1.8, -0.05, 0.015, '#5a4a3a'));
  T.O.rosca(P, c, 1.5, 1.22, 0.24, 0.02, 19, ['#aaa18f', '#8f8676', '#b4ab99'], { tipo: 43 });
  T.muro(f(0, W), f(L, W), y, T.recto(L, pie, H), [], C); T.muro(f(L, W), f(L, 0), y, T.pico(W, pie, H, HC), [], C); T.muro(f(L, 0), f(0, 0), y, T.recto(L, pie, H), [], C);
  T.tejado(f, 0, L, 0, W, y, H, HC, '#aa9a83', 0.12);
  // Vértice geodésico: dado de 90 cm por 20 y pilar de 30 cm de diámetro y 90 de alto (reseña 25029).
  const e = f(N / 2, W - N / 2), D = new Plano(f(0, W - N), f(0, W), y); m.con(MAT.hormigon, () => { D.caja(m, -0.02, N + 0.02, HP, HP + 0.2, -N, 0.03, '#b3aea3'); D.caja(m, 0, N, 2.2, HP, -N, 0, '#a39a88'); torno(m, [e[0], y + HP + 0.2, e[1]], [[0.15, 0], [0.15, 0.9], [0.001, 0.9]], 12, '#bdb8ad'); });
  // Escalones.
  m.con(MAT.hormigon, () => { for (const [p, b0, b1, h] of PASOS) { const S = new Plano(f(-p, b0), f(-p, b1), y); S.caja(m, 0, b1 - b0, h === 0 ? -1.3 : h - 0.6, h, -p, 0, '#b5b0a4'); } });
  // Murete y barandilla a la derecha de la fachada.
  const a = f(-0.1, W + 0.25), b = f(-1.5, W + 1.9), Q = new Plano(a, b, y), l = Q.L; m.con(MAT.hormigon, () => { Q.caja(m, 0, l, -2.2, 0.25, -0.12, 0.12, '#aca79b'); Q.rect(m, 0, l, -2.2, 0.25, -0.12, '#aca79b'); });
  { const r = new Plano(b, a, y); m.con(MAT.hormigon, () => r.rect(m, 0, l, -2.2, 0.25, 0.12, '#aca79b')); }
  m.con(MAT.metal, () => { for (const s of [0.05, l / 2, l - 0.05]) tubo(m, [Q.en(s, 0.25, 0), Q.en(s, 1.25, 0)], 0.022, HIERRO, 4); for (const h of [0.35, 1, 1.25]) tubo(m, [Q.en(0.05, h, 0), Q.en(l - 0.05, h, 0)], h > 1.2 ? 0.024 : 0.012, HIERRO, 4); for (let i = 1; i < 16; i++) tubo(m, [Q.en((l * i) / 16, 0.35, 0), Q.en((l * i) / 16, 1, 0)], 0.007, HIERRO, 3); });
  segs.push([...a, ...b] as Segmento);
}

export const mallaErmitasSur = (m: Malla, _d: Malla, suelo: Suelo): Segmento[] => { const s: Segmento[] = []; santaBrigida(m, suelo, s); santaBarbara(m, suelo, s); return s; };

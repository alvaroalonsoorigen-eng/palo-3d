/** Palo, zona norte: lo que no sale de las fichas de fachada. Lavadero, terraza de la calle Huerta, cobertizo de la calle Baja, chapado de El Saco 2 y ruinas del este.
 *  Referencias: fotos de fachada del Catastro, Street View de abril de 2025, planta del Catastro y foto aérea del IGN. */
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { kit } from '../kit';
import { arbusto, prisma } from '../piezas';
import { al, ARRIBA, cuadro, esfera, LABRADA, obra, type P2, Plano, tono, tubo } from '../obra';

export const SUSTITUIDAS_NORTE = ['3095501BG7829N', '3095201BG7829N_part1', '3095603BG7829N_part1', '3095603BG7829N_part2', '3095602BG7829N_part1', '3095601BG7829N_part1', '3095601BG7829N_part2', '3095601BG7829N_part3', '3095601BG7829N_part4',
  '22236A51505350_part1', '22236A51505351_part1', '22236A51505351_part2', '22236A51505352_part2', '22236A51505357', '22236A51505360', '22236A51500064_part1', '22236A51500059_part1'];
type Suelo = (x: number, z: number) => number;
const FORJA = '#3b3f43', PIEDRA = '#94866a', TEJA = ['#c49a78', '#b88a68', '#d0aa88', '#a97e60'], MAD = '#7a5236';

const largo = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const entre = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Barandilla de barrotes sobre un antepecho o un muro. */
function barandilla(m: Malla, d: Malla, a: P2, b: P2, ya: number, yb: number, alto: number, c = FORJA) {
  const L = largo(a, b), n = Math.max(1, Math.round(L / 0.13)), p = (t: number, h: number): V3 => { const q = entre(a, b, t); return [q[0], ya + (yb - ya) * t + h, q[1]]; };
  m.con(MAT.metal, () => { for (const h of [0.08, alto]) tubo(m, [p(0, h), p(1, h)], h === alto ? 0.024 : 0.014, c, 5); for (const t of [0, 1]) tubo(m, [p(t, 0), p(t, alto)], 0.024, c, 5); });
  d.con(MAT.metal, () => { for (let k = 1; k < n; k++) tubo(d, [p(k / n, 0.08), p(k / n, alto)], 0.008, c, 4); });
}
/** Pilar o murete de mampostería con sus cuatro caras y su tapa. */
function bloque(m: Malla, K: ReturnType<typeof kit>, r: P2[], y0: number, y1: number, c: string, tapa = c) {
  K.muros(r, y0, y1, c, 2); m.con(MAT.piedra, () => m.quad([r[0][0], y1, r[0][1]], [r[1][0], y1, r[1][1]], [r[2][0], y1, r[2][1]], [r[3][0], y1, r[3][1]], tapa, ARRIBA));
}
const franja = (a: P2, b: P2, g: number): P2[] => { const L = largo(a, b), nx = (-(b[1] - a[1]) / L) * g / 2, nz = ((b[0] - a[0]) / L) * g / 2; return [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]]; };

/** Lavadero de la calle Lavadero: pilares de piedra, tejado de teja a dos aguas con cercha vista, balsa y barandilla. */
function lavadero(m: Malla, d: Malla, suelo: Suelo, seg: Segmento[]) {
  const K = kit(m, d, seg), O = obra(m, d), A: P2 = [62, -69.9], B: P2 = [66.3, -70.4], C: P2 = [65.4, -78.2], D: P2 = [60.7, -77.5];
  const en = (s: number, t: number): P2 => entre(entre(A, B, s), entre(D, C, s), t), Y = Math.max(...[A, B, C, D].map(([x, z]) => suelo(x, z))) + 0.12, F = Math.min(...[A, B, C, D].map(([x, z]) => suelo(x, z))) - 0.5;
  const H = 2.55, HC = 3.95, v = (p: P2, y: number): V3 => [p[0], y, p[1]];
  // Solera y zócalo de piedra que la nivela con la cuesta.
  K.muros([A, B, C, D], F, Y, PIEDRA, 2); m.con(MAT.losa, () => m.quad(v(A, Y), v(B, Y), v(C, Y), v(D, Y), '#a79f90', ARRIBA));
  // Pilares: dos delante, dos al fondo y uno en medio de cada costado.
  const ps = 0.06, pt = 0.035; for (const s of [0, 1]) for (const t of [0, 0.5, 1]) { const u = s ? 1 - ps * 2 : 0, w = t === 0 ? 0 : t === 1 ? 1 - pt * 2 : 0.5 - pt; bloque(m, K, [en(u, w), en(u + ps * 2, w), en(u + ps * 2, w + pt * 2), en(u, w + pt * 2)], Y, Y + H, '#8f8a7c'); }
  // Antepecho bajo con barandilla entre pilares; la entrada queda por la esquina de la calle.
  const lados: [P2, P2][] = [[en(0.14, 0.03), en(0.86, 0.03)], [en(0.06, 0.09), en(0.06, 0.45)], [en(0.06, 0.55), en(0.06, 0.91)], [en(0.94, 0.09), en(0.94, 0.45)], [en(0.94, 0.55), en(0.94, 0.91)], [en(0.14, 0.97), en(0.86, 0.97)]];
  lados.forEach(([a, b]) => { bloque(m, K, franja(a, b, 0.3), Y, Y + 0.32, PIEDRA, '#b5ab98'); barandilla(m, d, a, b, Y + 0.32, Y + 0.32, 0.72, '#7d8387'); });
  // Balsa con las losas de lavar inclinadas hacia el agua.
  const q = [en(0.24, 0.2), en(0.76, 0.2), en(0.76, 0.82), en(0.24, 0.82)], i = [en(0.34, 0.26), en(0.66, 0.26), en(0.66, 0.76), en(0.34, 0.76)];
  m.con(MAT.hormigon, () => { q.forEach((a, k) => { const b = q[(k + 1) % 4], n: V3 = [b[1] - a[1], 0, -(b[0] - a[0])]; const cx = q.reduce((t, p) => t + p[0], 0) / 4, cz = q.reduce((t, p) => t + p[1], 0) / 4, f = n[0] * (a[0] - cx) + n[2] * (a[1] - cz) > 0 ? 1 : -1; m.quad(v(a, Y), v(b, Y), v(b, Y + 0.62), v(a, Y + 0.62), '#b9bec2', [n[0] * f, 0, n[2] * f]); m.quad(v(a, Y + 0.62), v(b, Y + 0.62), v(i[(k + 1) % 4], Y + 0.45), v(i[k], Y + 0.45), '#a9a496', ARRIBA); m.quad(v(i[k], Y + 0.45), v(i[(k + 1) % 4], Y + 0.45), v(i[(k + 1) % 4], Y + 0.1), v(i[k], Y + 0.1), '#8fa3b5', [-n[0] * f, 0, -n[2] * f]); }); });
  m.con(MAT.agua, () => m.quad(v(i[0], Y + 0.34), v(i[1], Y + 0.34), v(i[2], Y + 0.34), v(i[3], Y + 0.34), '#7f9bb0', ARRIBA)); q.forEach((a, k) => seg.push([a[0], a[1], q[(k + 1) % 4][0], q[(k + 1) % 4][1]]));
  // Durmientes, cerchas y cubierta a dos aguas con el piñón a la calle.
  const viga = (a: V3, b: V3, g: number, M = m) => M.con(MAT.madera, () => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = (-(b[2] - a[2]) / L) * g, nz = ((b[0] - a[0]) / L) * g; for (const s of [-1, 1]) M.quad([a[0] + nx * s, a[1] - g, a[2] + nz * s], [b[0] + nx * s, b[1] - g, b[2] + nz * s], [b[0] + nx * s, b[1] + g, b[2] + nz * s], [a[0] + nx * s, a[1] + g, a[2] + nz * s], MAD, [nx * s, 0, nz * s]); M.quad([a[0] - nx, a[1] - g, a[2] - nz], [b[0] - nx, b[1] - g, b[2] - nz], [b[0] + nx, b[1] - g, b[2] + nz], [a[0] + nx, a[1] - g, a[2] + nz], '#5f3f2a', [0, -1, 0]); });
  const cu = (s: number, t: number): V3 => { const p = en(s, t); return [p[0], Y + H + 0.16 + (HC - H - 0.16) * (1 - Math.abs(s - 0.5) * 2), p[1]]; };
  for (const s of [0.06, 0.94]) viga(v(en(s, -0.04), Y + H + 0.08), v(en(s, 1.04), Y + H + 0.08), 0.09);
  for (const t of [0.03, 0.5, 0.97]) { const a = en(0.03, t), b = en(0.97, t), c = en(0.5, t); viga(v(a, Y + H + 0.08), v(b, Y + H + 0.08), 0.09); viga(v(a, Y + H + 0.14), v(c, Y + HC - 0.16), 0.08); viga(v(c, Y + HC - 0.16), v(b, Y + H + 0.14), 0.08); viga(v(en(0.485, t), Y + H + 0.1), v(en(0.515, t), Y + H + 0.1), 0.01); m.con(MAT.madera, () => prisma(m, c[0], c[1], 1, 0, 0.13, 0.13, Y + H + 0.1, Y + HC - 0.2, MAD)); }
  for (const s of [-0.1, 0.5]) { const s0 = s < 0 ? -0.1 : 0.5, s1 = s < 0 ? 0.5 : 1.1, r = [cu(s0, -0.07), cu(s1, -0.07), cu(s1, 1.05), cu(s0, 1.05)] as [V3, V3, V3, V3]; m.con(MAT.teja, () => m.quad(r[0], r[1], r[2], r[3], '#c9a07e', ARRIBA)); m.con(MAT.madera, () => { const b = r.map((p): V3 => [p[0], p[1] - 0.09, p[2]]) as [V3, V3, V3, V3]; m.quad(b[0], b[1], b[2], b[3], '#4b3322', [0, -1, 0]); }); m.con(MAT.barro, () => { for (const [a, b] of [[0, 1], [3, 2]]) m.quad([r[a][0], r[a][1] - 0.1, r[a][2]], [r[b][0], r[b][1] - 0.1, r[b][2]], r[b], r[a], '#b98d6b', a ? [0, 0, -1] : [0, 0, 1]); }); }
  // Bocas de teja en los dos aleros y caballete.
  const L = largo(A, D) * 1.12; for (const s of [-1, 1]) O.faldon((a, h) => { const t = -0.07 + (1.12 * a) / L, w = s < 0 ? -0.1 + h / largo(A, B) : 1.1 - h / largo(A, B), p = cu(w, t); return [p[0], p[1] + 0.03, p[2]]; }, 0, L, largo(A, B) * 0.6, TEJA, 0.24, 0.45);
  d.con(MAT.barro, () => tubo(d, [cu(0.5, -0.07), cu(0.5, 1.05)].map((p): V3 => [p[0], p[1] + 0.03, p[2]]), 0.12, TEJA[0], 6));
}

/** Terraza de la calle Huerta 7: muro blanco a la calle, piedra al campo y barandilla de forja. */
function terraza(m: Malla, d: Malla, suelo: Suelo, seg: Segmento[]) {
  const K = kit(m, d, seg), r: P2[] = [[-8.3, -65.1], [-6.1, -66.6], [-11.3, -75], [-13.7, -73.4]], y0 = Math.min(...r.map(([x, z]) => suelo(x, z))) - 0.6, Y = suelo(-7.2, -65.6) + 3.0;
  const v = (p: P2, y: number): V3 => [p[0], y, p[1]];
  K.muro(r[0], r[1], y0, y0, Y, Y, '#efeeea', 3, K.haciaFuera(r, 0)); K.muro(r[1], r[2], y0, y0, Y - 0.12, Y - 0.12, '#8f836c', 2, K.haciaFuera(r, 1)); K.muro(r[2], r[3], y0, y0, Y - 0.12, Y - 0.12, '#8f836c', 2, K.haciaFuera(r, 2));
  m.con(MAT.hormigon, () => m.quad(v(r[0], Y - 0.02), v(r[1], Y - 0.02), v(r[2], Y - 0.02), v(r[3], Y - 0.02), '#a5a198', ARRIBA)); K.banda([r[0], r[1], r[2], r[3]], Y - 0.12, Y, 0.06, '#b9b2a6');
  bloque(m, K, franja(entre(r[1], r[0], 0.0), entre(r[1], r[0], 1), 0.22), Y, Y + 0.95, '#efeeea'); barandilla(m, d, r[1], r[2], Y, Y, 0.95, '#2b2d30'); barandilla(m, d, r[2], r[3], Y, Y, 0.95, '#2b2d30');
  r.forEach((a, k) => { const b = r[(k + 1) % 4]; if (k < 3) seg.push([a[0], a[1], b[0], b[1]]); });
}

/** Cobertizo de la calle Baja: murete de hormigón, pies de hormigón y chapa ondulada a un agua que baja hacia la calle. */
function cobertizo(m: Malla, d: Malla, suelo: Suelo, seg: Segmento[]) {
  const A: P2 = [28.2, -29.2], B: P2 = [35, -39.1], C: P2 = [26, -37.7], E: P2 = [24.7, -26.9], S = new Plano(A, B, 0), L = S.L, g = (t: number) => { const p = entre(A, B, t); return suelo(p[0], p[1]); };
  const techo = Math.max(g(0), g(1)) + 3.0, alto = techo + 1.1, v = (p: P2, y: number): V3 => [p[0], y, p[1]];
  const K = kit(m, d, seg), n = 5;
  for (let k = 0; k <= n; k++) { const t = 0.02 + (0.96 * k) / n, p = entre(A, B, t); m.con(MAT.hormigon, () => prisma(m, p[0], p[1], S.u[0], S.u[2], 0.3, 0.3, g(t) - 0.4, techo - 0.05, '#8f8d86')); }
  // La puerta azul de chapa queda en el primer vano, junto a la plazoleta; el resto lleva murete.
  const t0 = 0.02 + 0.96 / n, a = entre(A, B, t0), h = (t: number) => g(t) + 1.35; K.muro(a, B, g(t0) - 0.5, g(1) - 0.5, h(t0), h(1), '#a3a19b', 3, S.n); K.muro(B, a, g(1) - 0.5, g(t0) - 0.5, h(1), h(t0), '#8f8d87', 3, [-S.n[0], 0, -S.n[2]]); seg.push([a[0], a[1], B[0], B[1]]);
  m.con(MAT.metal, () => { const s = L * t0 - 0.2, y = suelo(...entre(A, B, 0.1)); m.quad(S.en(0.35, y + 0.08, 0.02), S.en(s, y + 0.08, 0.02), S.en(s, y + 1.9, 0.02), S.en(0.35, y + 1.9, 0.02), '#4f7fa8', S.n); }); seg.push([A[0], A[1], a[0], a[1]]);
  K.muro(E, A, suelo(...E) - 0.4, g(0) - 0.4, alto - 0.35, techo, '#a3a19b', 3, [0.6, 0, 0.8]);
  const f = 0.35, fuera = (p: P2, y: number): V3 => [p[0] + S.n[0] * f, y - 0.1, p[1] + S.n[2] * f];
  m.con(MAT.chapa, () => { m.quad(fuera(A, techo), fuera(B, techo), v(C, alto), v(E, alto - 0.3), '#8f9294', ARRIBA); m.quad(fuera(A, techo - 0.04), fuera(B, techo - 0.04), v(C, alto - 0.04), v(E, alto - 0.34), '#4d4b48', [0, -1, 0]); });
  m.con(MAT.madera, () => { const p = v(entre(A, B, 0), techo - 0.12), q = v(B, techo - 0.12); tubo(m, [p, q], 0.09, '#5a4636', 5); });
}

/** Chapado de piedra de la casa rehecha de El Saco 2, con los huecos que deja ver la fachada (Street View, abril de 2025). */
function chapado(m: Malla, suelo: Suelo) {
  const S = new Plano([-14.5, 26.2], [-14.8, 39.7], 0), W = 6.47, g = (s: number) => { const p = S.en(s, 0, 0.6); return suelo(p[0], p[2]); };
  const Y = Math.max(...[0, 0.25, 0.5, 0.75, 1].map((t) => suelo(...entre([-14.5, 26.2], [-14.8, 39.7], t)))), hu: P2[][] = CHAPADO.map(([s, w, h0, h1]) => cuadro(s - w / 2, s + w / 2, g(s) + h0 - (h0 ? 0 : 0.3), g(s) + h1));
  m.marco = { ox: S.a[0], oz: S.a[1], ux: S.u[0], uz: S.u[2], tipo: 2, L: S.L }; S.pano(m, cuadro(0.01, W, Math.min(g(0), g(W)) - 0.5, Y + 5.1), hu, 0.05, '#8a7f70', 0.05); m.marco = null;
  m.con(MAT.piedra, () => { S.caja(m, 0, W, Y + 5.1, Y + 5.15, 0, 0.06, '#8a7f70'); m.quad(S.en(W, g(W) - 0.3, 0), S.en(W, g(W) - 0.3, 0.05), S.en(W, Y + 5.1, 0.05), S.en(W, Y + 5.1, 0), '#8a7f70', S.dir(1, 0, 0)); });
}
/** Centro, ancho y alturas sobre la calle de cada hueco: los mismos de la ficha de fachada. */
const CHAPADO: number[][] = [[2.30, 1.60, 3.91, 4.84], [5.72, 1.47, 4.05, 4.94], [2.75, 2.97, 0.00, 2.65], [5.73, 1.13, 0.00, 2.81]];

/** Ruinas del este: muros de mampostería a medio caer, sin tejado y tomados por la hiedra. */
function ruina(m: Malla, d: Malla, suelo: Suelo, seg: Segmento[], r: P2[], alto: number, sem: number, hiedra = true) {
  const K = kit(m, d, seg); r.forEach((a, k) => { const b = r[(k + 1) % r.length], L = largo(a, b), n = Math.max(1, Math.round(L / 1.3)), h = (i: number) => alto * (0.45 + 0.55 * Math.abs(Math.sin(sem + k * 2.3 + i * 1.7)));
    const D: V3 = K.haciaFuera(r, k), l = Math.hypot(D[0], D[2]), ox = (-D[0] / l) * 0.5, oz = (-D[2] / l) * 0.5;
    for (let i = 0; i < n; i++) { const p = entre(a, b, i / n), q = entre(a, b, (i + 1) / n), yp = suelo(...p), yq = suelo(...q), p2: P2 = [p[0] + ox, p[1] + oz], q2: P2 = [q[0] + ox, q[1] + oz]; K.muro(p, q, yp - 0.4, yq - 0.4, yp + h(i), yq + h(i + 1), '#9c8d6e', 2, D); K.muro(q2, p2, yq - 0.4, yp - 0.4, yq + h(i + 1), yp + h(i), '#8d7f63', 2, [-D[0], 0, -D[2]]); m.con(MAT.piedra, () => m.quad([p[0], yp + h(i), p[1]], [q[0], yq + h(i + 1), q[1]], [q2[0], yq + h(i + 1), q2[1]], [p2[0], yp + h(i), p2[1]], '#a09274', ARRIBA));
      if (hiedra) for (let e = 0; e < 3; e++) { const az = Math.abs(Math.sin(sem * 7.1 + k * 3.7 + i * 5.3 + e * 2.9)); if (az < 0.55) continue; const t = (e + az) / 3; arbusto(d, p[0] + (q[0] - p[0]) * t - ox * 0.4, yp + (yq - yp) * t + h(i) * (0.25 + 0.75 * ((az * 7) % 1)), p[1] + (q[1] - p[1]) * t - oz * 0.4, 0.28 + 0.4 * ((az * 13) % 1), ['#33452a', '#466034', '#5b7540'], 0.55); } }
    seg.push([a[0], a[1], b[0], b[1]]); });
}

/** Muro de piedra de dos caras que sigue el suelo, con su tapa. */
function muroPiedra(m: Malla, d: Malla, suelo: Suelo, seg: Segmento[], l: P2[], alto: number, g: number, c = '#83745a') {
  const K = kit(m, d, seg); for (let k = 0; k + 1 < l.length; k++) { const n = Math.max(1, Math.round(largo(l[k], l[k + 1]) / 2)); for (let i = 0; i < n; i++) { const r = franja(entre(l[k], l[k + 1], i / n), entre(l[k], l[k + 1], (i + 1) / n), g), y = (p: P2) => suelo(p[0], p[1]);
    const y0 = Math.max(y(r[0]), y(r[3])), y1 = Math.max(y(r[1]), y(r[2])), cen: P2 = [(r[0][0] + r[2][0]) / 2, (r[0][1] + r[2][1]) / 2];
    for (const [a, b, ha, hb] of [[r[0], r[1], y0, y1], [r[1], r[2], y1, y1], [r[2], r[3], y1, y0], [r[3], r[0], y0, y0]] as [P2, P2, number, number][]) K.muro(a, b, y(a) - 0.5, y(b) - 0.5, ha + alto, hb + alto, c, 2, [(a[0] + b[0]) / 2 - cen[0], 0, (a[1] + b[1]) / 2 - cen[1]]);
    m.con(MAT.piedra, () => m.quad([r[0][0], y0 + alto, r[0][1]], [r[1][0], y1 + alto, r[1][1]], [r[2][0], y1 + alto, r[2][1]], [r[3][0], y0 + alto, r[3][1]], '#a4936f', ARRIBA)); seg.push([r[0][0], r[0][1], r[1][0], r[1][1]]); } }
}

/** Terraza del Lavadero 1: bajos abiertos de piedra con dintel de madera, forjado y barandilla con sus tres macetas. */
function terrazaLavadero(m: Malla, d: Malla, suelo: Suelo, seg: Segmento[]) {
  const A: P2 = [39.5, -48.3], B: P2 = [41.2, -53.2], C: P2 = [34.7, -51.3], D: P2 = [35.4, -48], T = suelo(43, -47.6) + 3.9, v = (p: P2, y: number): V3 => [p[0], y, p[1]], K = kit(m, d, seg);
  ([[A, B, 1.2, 4.05], [B, C, 0.9, 3.6]] as [P2, P2, number, number][]).forEach(([a, b, s0, s1]) => {
    const S = new Plano(a, b, 0), g = (s: number) => { const p = S.en(s, 0, 0.3); return suelo(p[0], p[2]); }, hueco = [[s0, g(s0) + 1.1], [s1, g(s1) + 1.1], [s1, T - 0.6], [s0, T - 0.6]] as P2[];
    m.marco = { ox: S.a[0], oz: S.a[1], ux: S.u[0], uz: S.u[2], tipo: 2, L: S.L }; S.pano(m, [[0, g(0) - 0.6], [S.L, g(S.L) - 0.6], [S.L, T - 0.2], [0, T - 0.2]], [hueco], 0, '#8f8064', 0.45, '#8f8064', MAT.piedra); m.marco = null;
    m.con(MAT.madera, () => { S.caja(m, s0 - 0.35, s1 + 0.35, T - 0.6, T - 0.36, -0.4, 0.03, '#3f2f25'); S.caja(m, -0.05, S.L + 0.05, T - 0.2, T, -0.1, 0.12, '#4a2f2c'); }); barandilla(m, d, a, b, T, T, 1, '#2b2b2d'); seg.push([a[0], a[1], b[0], b[1]]);
  });
  // Fondo de los bajos, con la puerta de arco que se ve dentro, y suelo de tierra.
  const y0 = suelo(...D) - 0.5; K.muro([35.47, -48.05], [34.78, -51.27], y0, y0, T, T, '#8a7a5c', 2, [1, 0, -0.2]); K.muro(D, A, y0, suelo(...A) - 0.5, T, T, '#8a7a5c', 2, [0, 0, -1]); K.muro([34.71, -51.26], [39.91, -52.86], suelo(...C) - 0.5, suelo(39.9, -52.9) - 0.5, T, T, '#8a7a5c', 2, [0.294, 0, 0.956]); // la torre, de piedra bajo la terraza: el enfoscado solo se ve por encima
 
  const F = new Plano(D, C, 0), f = suelo(38, -50) + 0.02, arco: P2[] = [[1.15, f], [2.05, f], [2.05, f + 1.5]]; for (let k = 1; k < 8; k++) arco.push([1.6 + 0.45 * Math.cos((Math.PI * k) / 8), f + 1.5 + 0.45 * Math.sin((Math.PI * k) / 8)]); arco.push([1.15, f + 1.5]); const q = F.n[0] > 0 ? 0.11 : -0.11; m.con(MAT.madera, () => F.pano(m, arco, [], q, '#2a201a'));
  m.con(MAT.hormigon, () => { m.quad(v(A, T), v(B, T), v(C, T), v(D, T), '#a9a093', ARRIBA); m.quad(v(A, T - 0.2), v(B, T - 0.2), v(C, T - 0.2), v(D, T - 0.2), '#8a5f3c', [0, -1, 0]); });
  for (const p of [entre(A, B, 0.1), entre(A, B, 0.93), entre(B, C, 0.45)]) { const c = entre(p, [37.6, -50.2], 0.12); prisma(m, c[0], c[1], 1, 0, 0.42, 0.42, T, T + 0.38, '#3a3b3d'); arbusto(d, c[0], T + 0.66, c[1], 0.4, ['#2f4a24', '#3f5f2e', '#54783c'], 0.85); }
}

/** Porche de la calle Lavadero: pies de bloque, murete, puerta de malla y chapa ondulada a dos aguas; y la cochera de chapa contigua. */
function porche(m: Malla, d: Malla, suelo: Suelo, seg: Segmento[]) {
  const A: P2 = [45.9, -59.2], B: P2 = [54.1, -68.3], S = new Plano(A, B, 0), L = S.L, g = (s: number) => { const p = S.en(s, 0, 0.2); return suelo(p[0], p[2]); }, K = kit(m, d, seg), YA = -6.45, YC = -5.5, v = (p: P2, y: number): V3 => [p[0], y, p[1]];
  bloque(m, K, franja(A, S2(S, 0.75), 0.6), g(0) - 0.5, YA - 0.15, '#877860'); // machón de piedra de la esquina, con el farol
  for (const s of [1.15, 5.1, L - 0.25]) { const p = S.en(s, 0, -0.2); m.con(MAT.hormigon, () => prisma(m, p[0], p[2], S.u[0], S.u[2], 0.42, 0.4, g(s) - 0.5, YA - 0.12, '#8d8b85')); }
  // Puerta de malla gris de dos hojas.
  m.con(MAT.metal, () => { for (const [a, b] of [[1.4, 3.12], [3.16, 4.86]]) { const y = Math.max(g(a), g(b)) + 0.1; tubo(m, [S.en(a, y, 0), S.en(b, y, 0), S.en(b, y + 1.45, 0), S.en(a, y + 1.45, 0), S.en(a, y, 0)], 0.03, '#8d979e', 5); } }); d.con(MAT.metal, () => { for (let s = 1.5; s < 4.85; s += 0.11) { const y = Math.max(g(s < 3.14 ? 1.4 : 3.16), g(s < 3.14 ? 3.12 : 4.86)) + 0.1; tubo(d, [S.en(s, y, 0), S.en(s, y + 1.45, 0)], 0.006, '#9aa3a9', 3); } });
  const a = S2(S, 5.3), b = S2(S, L - 0.45); for (const [p, q, n] of [[a, b, S.n], [b, a, [-S.n[0], 0, -S.n[2]]]] as [P2, P2, V3][]) { const y = (r: P2) => suelo(r[0], r[1]); K.muro(p, q, y(p) - 0.5, y(q) - 0.5, y(p) + 1.3, y(q) + 1.3, '#b7a88f', 3, n); } seg.push([A[0], A[1], B[0], B[1]]);
  // Cierre bajo de piedra por detrás y pies interiores.
  muroPiedra(m, d, suelo, seg, [[42.1, -66.5], [40.2, -70.3], [38.1, -80.6], [49.4, -81.8]], 1.5, 0.45); for (const p of [[42.6, -67], [48, -69.5], [53.2, -72], [38.7, -80], [44, -80.6], [49.3, -81.2], [40.4, -73.5]] as P2[]) m.con(MAT.hormigon, () => prisma(m, p[0], p[1], 1, 0, 0.42, 0.42, suelo(...p) - 0.4, p[1] < -72.5 ? -6.35 : -5.65, '#9a8d79'));
  const f = 0.45, fu = (p: P2): P2 => [p[0] + S.n[0] * f, p[1] + S.n[2] * f], c1: P2 = [41.9, -66.6], c2: P2 = [53.9, -72.2], cen: P2[] = [[53.4, -76], [49.4, -82], [38, -80.8]];
  m.con(MAT.chapa, () => { for (const [dy, n, c] of [[0, ARRIBA, '#b9bfc2'], [-0.05, [0, -1, 0], '#6d6a64']] as [number, V3, string][]) { m.quad(v(fu(A), YA + dy), v(fu(B), YA + dy), v(c2, YC + dy), v(c1, YC + dy), c, n); m.quad(v(c1, YC + dy), v(c2, YC + dy), v(cen[0], -5.95 + dy), v(cen[2], -6.2 + dy), c, n); m.tri(v(cen[0], -5.95 + dy), v(cen[1], -6.2 + dy), v(cen[2], -6.2 + dy), c, n); } });
  // Viguetas de hormigón que se ven desde la calle.
  m.con(MAT.hormigon, () => { for (const t of [0.05, 0.35, 0.65, 0.95]) { const y = YA + (YC - YA) * t - 0.13, p = entre(A, c1, t), q = entre(B, c2, t); tubo(m, [v(p, y), v(q, y)], 0.07, '#a79f8f', 4); } });
  // Cochera: frente de piedra con puerta de chapa. De la cubierta no hay foto.
  const G = new Plano([54.5, -68.4], [59.1, -69.3], 0), h0 = (s: number) => { const p = G.en(s, 0, 0.3); return suelo(p[0], p[2]); }, Y = h0(0) + 3.05, hu = [[0.55, h0(0.55) - 0.2], [3.25, h0(3.25) - 0.2], [3.25, h0(1.9) + 2.4], [0.55, h0(1.9) + 2.4]] as P2[];
  m.marco = { ox: G.a[0], oz: G.a[1], ux: G.u[0], uz: G.u[2], tipo: 2, L: G.L }; G.pano(m, [[0, h0(0) - 0.6], [G.L, h0(G.L) - 0.6], [G.L, Y - 0.5], [G.L - 0.7, Y], [0, Y]], [hu], 0, '#94866a', 0.35, '#94866a', MAT.piedra); m.marco = null;
  m.con(MAT.chapa, () => { G.rect(m, 0.55, 1.88, h0(1.9) - 0.15, h0(1.9) + 2.4, -0.12, '#7b8c96'); G.rect(m, 1.92, 3.25, h0(1.9) - 0.15, h0(1.9) + 2.4, -0.12, '#75868f'); }); m.con(MAT.metal, () => { for (const s of [0.57, 1.9, 3.23]) tubo(m, [G.en(s, h0(s), -0.08), G.en(s, h0(1.9) + 2.38, -0.08)], 0.03, '#7a4a34', 5); });
  muroPiedra(m, d, suelo, seg, [[59, -69.6], [57.6, -75.2]], 2.5, 0.4); seg.push([54.5, -68.4, 59.1, -69.3]);
}
const S2 = (S: Plano, s: number): P2 => { const p = S.en(s, 0, 0); return [p[0], p[2]]; };

/** Casa Viú (La Meca 2): fachada de la calle, de izquierda a derecha, y pared de enfrente, la del edificio auxiliar (de norte a sur).
 *  Referencias: Street View de abril de 2025, fotos del Catastro y dos fotos de 2021 de Chema Vías en el blog Historias de Palo. */
const VIU = new Plano([18, -20.3], [13.3, -37], 0), AUX: P2[] = [[15, -37.7], [18, -31.2], [19.9, -25.8]], URALITA = '#77736b';
/** Punto de la pared de enfrente que queda a escuadra de `s` metros de fachada. */
const enfrente = (s: number): P2 => { const p = VIU.en(s, 0, 0); for (const k of [0, 1]) { const a = AUX[k], b = AUX[k + 1], ex = b[0] - a[0], ez = b[1] - a[1], D = VIU.n[0] * -ez + VIU.n[2] * ex, t = ((a[0] - p[0]) * -ez + (a[1] - p[2]) * ex) / D, q: P2 = [p[0] + VIU.n[0] * t, p[2] + VIU.n[2] * t], u = ((q[0] - a[0]) * ex + (q[1] - a[1]) * ez) / (ex * ex + ez * ez); if (u <= 1 || k) return q; } return AUX[2]; };
/** Placa ondulada: dos bordes con los mismos puntos y la onda hecha en el canto. */
function ondas(m: Malla, a: (t: number) => V3, b: (t: number) => V3, L: number) {
  const n = Math.max(2, Math.round(L / 0.088)), o = (p: V3, k: number, y = 0): V3 => [p[0], p[1] + (k % 2 ? 0.045 : 0) + y, p[2]];
  m.con(MAT.hormigon, () => { for (let k = 0; k < n; k++) { const t = k / n, w = (k + 1) / n, c = tono(URALITA, al(Math.floor(k / 12) * 2.3), 0.08); m.quad(o(a(t), k), o(a(w), k + 1), o(b(w), k + 1), o(b(t), k), c, ARRIBA); for (const e of [a, b]) m.quad(o(e(t), k, -0.02), o(e(w), k + 1, -0.02), o(e(w), k + 1), o(e(t), k), '#4f4c47', [0, 0, e === a ? 1 : -1]); } m.quad(o(a(0), 0, -0.025), o(a(1), 0, -0.025), o(b(1), 0, -0.025), o(b(0), 0, -0.025), '#55514b', [0, -1, 0]); });
}
/** Paso elevado: arco rebajado, revoco rojizo, hueco ovalado al sur, dos aspilleras al norte y placa ondulada. Sin choque: se pasa por debajo. */
function paso(m: Malla, d: Malla) {
  const s0 = 12.15, s1 = 13.75, Y = 0.1, sa = -2.1, fl = 0.32, N = 12, w = (s: number): P2 => { const p = VIU.en(s, 0, -0.05); return [p[0], p[2]]; }, a = w(s0), b = enfrente(s0), c = enfrente(s1), e = w(s1), S = new Plano(a, b, 0), T = new Plano(c, e, 0);
  const cara = (P: Plano, col: string, h: P2[][]) => { const r: P2[] = []; for (let k = 0; k <= N; k++) r.push([(P.L * k) / N, sa + fl * Math.sin((Math.PI * k) / N)]); r.push([P.L, Y], [0, Y]); m.con(MAT.enfoscado, () => P.pano(m, r, h, 0, col, 0.3)); m.con(MAT.liso, () => h.forEach((q) => P.fondo(m, q, -0.3, '#17130f'))); };
  const oval = (x: number, y: number, rx: number, ry: number): P2[] => Array.from({ length: 14 }, (_, k) => [x + rx * Math.cos((k * Math.PI) / 7), y + ry * Math.sin((k * Math.PI) / 7)]), f = 0.54 * S.L;
  cara(S, '#a5765a', [oval(f, -0.56, 0.07, 0.115)]); cara(T, '#ad8260', [cuadro(0.19, 0.25, -0.69, -0.52), cuadro(T.L - 0.42, T.L - 0.35, -0.6, -0.35)]);
  // Recuadro claro del óvalo, piedra vista bajo la cubierta, hilada de ladrillo y madero del lado norte.
  m.con(MAT.enfoscado, () => { S.pano(m, cuadro(f - 0.21, f + 0.21, -0.85, -0.27), [oval(f, -0.56, 0.07, 0.115)], 0.018, '#b79c88', 0.02); });
  S.con(m, 2, () => S.rect(m, 0, S.L * 0.66, Y - 0.17, Y, 0.01, '#9c8265')); T.con(m, 4, () => T.rect(m, 0.25, T.L * 0.6, Y - 0.12, Y, 0.012, '#ad8068'));
  m.con(MAT.madera, () => T.caja(m, 0.95, 1.6, -1.56, -1.46, -0.02, 0.012, '#6b4a34', 0.01));
  m.con(MAT.enfoscado, () => { for (let k = 0; k < N; k++) { const y = (i: number) => sa + fl * Math.sin((Math.PI * i) / N), p = (i: number): V3 => S.en((S.L * i) / N, y(i), 0), q = (i: number): V3 => T.en(T.L * (1 - i / N), y(i), 0); m.quad(p(k), p(k + 1), q(k + 1), q(k), '#7d6250', [0, -1, 0]); } });
  ondas(m, (t) => S.en(S.L * t, Y + 0.05, 0.16), (t) => T.en(T.L * (1 - t), Y + 0.01, 0.16), S.L);
  // Cable fino que llega de la fachada y sube al óvalo.
  d.con(MAT.plastico, () => tubo(d, [S.en(0.05, -1.95, 0.02), S.en(0.25, -1.62, 0.02), S.en(f - 0.3, -1.6, 0.02), S.en(f + 0.24, -1.5, 0.02), S.en(f + 0.24, -0.35, 0.02)], 0.008, '#d8d2c6', 4));
}

/** Edificio auxiliar de enfrente: mampostería, dos aguas desiguales de placa ondulada, ventana verde, boca del pajar y portón. */
function auxiliar(m: Malla, d: Malla, suelo: Suelo, seg: Segmento[]) {
  const K = kit(m, d, seg), C = '#968769', yA = 0.35, yC = 1.3, S: P2 = [24.7, -26.9], M: P2 = [22.3, -31.9], Nn: P2 = [22.8, -39.7], G = new Plano(AUX[2], S, 0), v = (p: P2, y: number): V3 => [p[0], y, p[1]], g = (p: P2) => suelo(p[0], p[1]);
  const rC: P2[] = [S2(G, 1.4), [19.37, -31.6], entre(AUX[0], Nn, 0.19)], este: P2[] = [S, M, Nn], yE = (k: number) => yC - 0.085 * largo(rC[k], este[k]);
  // Piñón sur.
  const g0 = g([20, -25.3]), g1 = g([24.6, -26.5]), boca = [[1.35, 0.32], [2.95, 0.42], [2.95, 0.78], [1.35, 0.66]] as P2[], ven = cuadro(2, 2.88, -1.0, 0.1);
  G.con(m, 2, () => G.pano(m, [[0, g0 - 0.6], [G.L, g1 - 0.8], [G.L, yE(0)], [1.4, yC], [0, yA]], [boca, ven], 0, C, 0.22, '#8f8064', MAT.piedra));
  m.con(MAT.liso, () => G.fondo(m, boca, -0.22, '#15120f')); m.con(MAT.madera, () => { G.caja(m, 1.25, 3.05, 0.76, 0.88, -0.05, 0.02, '#8a7458', 0.01); G.rect(m, 2, 2.88, -1, 0.1, -0.16, '#5fb8a0'); });
  m.con(MAT.enfoscado, () => G.pano(m, cuadro(1.68, 3.2, -1.16, 0.26), [ven], 0.014, '#b79a78', 0.014)); d.con(MAT.metal, () => { for (let k = 1; k < 6; k++) tubo(d, [G.en(2 + k * 0.147, -1, -0.1), G.en(2 + k * 0.147, 0.1, -0.1)], 0.005, '#4b4f4a', 3); for (let k = 1; k < 6; k++) tubo(d, [G.en(2, -1 + k * 0.183, -0.1), G.en(2.88, -1 + k * 0.183, -0.1)], 0.005, '#4b4f4a', 3); });
  // Pared de la calle con el portón junto a la esquina.
  for (const k of [0, 1]) { const P = new Plano(AUX[k], AUX[k + 1], 0), z = (s: number) => { const q = P.en(s, 0, 0.35); return suelo(q[0], q[2]); }, p0 = 3.75, p1 = 5.15, zp = z(4.4), h = k ? [cuadro(p0, p1, zp - 0.1, zp + 2.05)] : [];
    P.con(m, 2, () => P.pano(m, [[0, z(0) - 0.7], [P.L, z(P.L) - 0.7], [P.L, yA], [0, yA]], h, 0, C, 0.3, '#8f8064', MAT.piedra));
    if (k) { m.con(MAT.madera, () => { P.caja(m, p0 - 0.25, p1 + 0.2, zp + 2.05, zp + 2.27, -0.1, 0.03, '#8b7558', 0.015); for (let i = 0; i < 7; i++) P.rect(m, p0 + 0.2 * i + 0.004, p0 + 0.2 * (i + 1) - 0.004, zp - 0.1, zp + 2.05, -0.27, tono('#7a4630', al(i * 3.1), 0.12)); P.rect(m, p0, p1, zp - 0.1, zp + 2.05, -0.28, '#3a2318'); }); } }
  // Paredes que asoman sobre los vecinos.
  K.muro(S, M, g(S) - 0.8, -6.6, yE(0), yE(1), C, 2, [0.9, 0, -0.43]); K.muro(M, Nn, -6.6, -6.6, yE(1), yE(2), C, 2, [1, 0, 0.06]); K.muro(Nn, rC[2], -6.6, -5, yE(2), yC, C, 2, [-0.25, 0, -0.97]); K.muro(rC[2], AUX[0], -5, -5, yC, yA, C, 2, [-0.25, 0, -0.97]);
  const R = [AUX[2], S, M, Nn, AUX[0], AUX[1]]; R.forEach((p, k) => { const q = R[(k + 1) % 6]; seg.push([p[0], p[1], q[0], q[1]]); });
  // Cubierta: del alero de la calle a la cumbrera y de ella al este, casi llana.
  const f: V3 = [-0.93, 0, 0.36], calle = [AUX[2], AUX[1], AUX[0]], fuera = (p: P2): P2 => [p[0] + f[0] * 0.3, p[1] + f[2] * 0.3];
  for (const k of [0, 1]) { const x = k ? 0 : -0.045, tr = (A: P2[], ya: (i: number) => number, fu = false) => (t: number): V3 => { const w = x + (1 - x) * t, a = fu ? fuera(A[k]) : A[k], b = fu ? fuera(A[k + 1]) : A[k + 1]; return v(entre(a, b, w), ya(k) + (ya(k + 1) - ya(k)) * w); }, L = largo(calle[k], calle[k + 1]);
    ondas(m, tr(rC, () => yC + 0.06), tr(calle, () => yA - 0.13, true), L); ondas(m, tr(rC, () => yC + 0.06), tr(este, (i) => yE(i) + 0.06), L);
    m.con(MAT.hormigon, () => { const r = tr(rC, () => yC + 0.13); tubo(m, [r(0), r(1)], 0.09, '#8a857b', 6); }); }
  d.con(MAT.madera, () => { for (const [s, y] of [[0.25, 0.5], [0.85, 0.92], [1.45, 1.27], [2.4, 1.19], [3.4, 1.1], [4.5, 1.02]]) G.caja(d, s - 0.05, s + 0.05, y - 0.1, y - 0.01, -0.1, 0.17, '#d6cfc0', 0.008); });
  m.con(MAT.hormigon, () => { const p = G.en(3.5, 0, -3.2); prisma(m, p[0], p[2], G.u[0], G.u[2], 0.55, 0.4, 0.9, 2.5, '#97958c'); });
}

/** Portada, escudo y número de Casa Viú. En el escudo se ven cuatro cuarteles (campana, estrella, torre y águila), dos niños que lo sujetan y una corona. */
function portada(m: Malla, d: Malla, suelo: Suelo) {
  const O = obra(m, d), s = 4.65, r = 0.675, q0 = VIU.en(s, 0, 0.35), g = suelo(q0[0], q0[2]), im = g + 2.15 - r, P = VIU, piedra = ['#b5a386', '#aa9778', '#bcab8f'];
  // Dovelas grandes y jambas de sillar.
  O.rosca(P, s, im, r, 0.5, 0.09, 9, piedra, { base: 0, tipo: LABRADA, junta: 0.006, bisel: 0.012 });
  for (const l of [-1, 1]) for (let k = 0; k < 3; k++) { const h0 = g - 0.1 + ((im - g + 0.1) * k) / 3, h1 = g - 0.1 + ((im - g + 0.1) * (k + 1)) / 3 - 0.012, an = k % 2 ? 0.3 : 0.42, a = l < 0 ? s - r - an : s + r; m.con(MAT.piedra, () => P.caja(m, a, a + an, h0, h1, 0, 0.09, tono(piedra[k], al(k + l), 0.06), 0.01)); }
  // Hoja de tablones claros con clavos, llamador y chapa gris al pie.
  const top = (x: number) => im + Math.sqrt(Math.max(0, (r - 0.01) ** 2 - (x - s) ** 2)); O.hojaTablas(P, s - r + 0.01, s + r - 0.01, g, top, 0.022, 8, ['#b97a3f', '#c08347', '#b27238']);
  m.con(MAT.metal, () => P.caja(m, s - r + 0.02, s + r - 0.02, g + 0.01, g + 0.76, 0.0, 0.036, '#8d9192', 0.004));
  d.con(MAT.metal, () => { for (const h of [0.95, 1.5, 1.9]) for (let k = 0; k < 8; k++) { const x = s - r + 0.09 + (k * (2 * r - 0.18)) / 7; if (g + h < top(x) - 0.06) P.caja(d, x - 0.013, x + 0.013, g + h - 0.013, g + h + 0.013, 0.0, 0.042, '#2b2a28', 0.005); } P.caja(d, s - 0.03, s + 0.03, g + 1.66, g + 1.84, 0.0, 0.07, '#1f1f20', 0.01); P.caja(d, s + 0.5, s + 0.53, g + 1.1, g + 1.36, 0.0, 0.055, '#1f1f20', 0.006); });
  // Número: placa blanca con el 2 (Catastro: La Meca 2; en la foto un cable tapa la mitad de arriba).
  const ne = 4.85, nh = g + 2.79; m.con(MAT.plastico, () => { P.caja(m, ne - 0.085, ne + 0.085, nh - 0.09, nh + 0.09, 0, 0.012, '#5d6a86'); P.rect(m, ne - 0.075, ne + 0.075, nh - 0.08, nh + 0.08, 0.014, '#f1efe8'); tubo(m, [[-0.03, 0.03], [-0.012, 0.052], [0.014, 0.05], [0.028, 0.028], [0.018, 0], [-0.032, -0.05], [0.034, -0.05]].map(([a, b]): V3 => P.en(ne + a, nh + b, 0.016)), 0.0065, '#26272c', 4); });
  // Escudo.
  const e = 4.85, y = nh + 0.62, c = '#b89a68', CL = '#c7ab7a', ov = (rx: number, ry: number, n = 20): P2[] => Array.from({ length: n }, (_, k) => { const a = (2 * Math.PI * k) / n; return [e + rx * Math.cos(a) * (1 - 0.12 * Math.max(0, -Math.sin(a))), y + ry * Math.sin(a)]; }), en = (a: number, b: number, z: number): V3 => P.en(e + a, y + b, z);
  m.con(MAT.piedra, () => { const o = ov(0.33, 0.47); P.pano(m, o, [], 0.08, c); o.forEach((q, k) => { const t = o[(k + 1) % o.length]; m.quad(P.en(...q, 0), P.en(...t, 0), P.en(...t, 0.08), P.en(...q, 0.08), '#97794c', P.dir(q[0] - e, q[1] - y, 0)); });
    for (const [a, b, h0, h1, k] of [[-0.2, 0, -0.02, 0.24, 0], [0, 0.2, -0.02, 0.24, 1], [-0.2, 0, -0.32, -0.02, 1], [0, 0.2, -0.32, -0.02, 0]]) P.caja(m, e + a + 0.008, e + b - 0.008, y + h0 + 0.008, y + h1 - 0.008, 0.08, 0.1, k ? '#a98b5a' : '#b3955f', 0.008);
    P.caja(m, e - 0.22, e + 0.22, y + 0.27, y + 0.34, 0.08, 0.15, CL, 0.02); });
  d.con(MAT.piedra, () => {
    const z = 0.115, t = (l: P2[], g_ = 0.012, col = CL) => tubo(d, l.map(([a, b]) => en(a, b, z)), g_, col, 5);
    t([[-0.16, 0.05], [-0.145, 0.1], [-0.13, 0.17], [-0.1, 0.2], [-0.07, 0.17], [-0.055, 0.1], [-0.04, 0.05], [-0.16, 0.05]]); esfera(d, en(-0.1, 0.035, z), 0.018, CL, 6); // campana
    for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 4; t([[0.1 - 0.07 * Math.cos(a), 0.11 - 0.07 * Math.sin(a)], [0.1 + 0.07 * Math.cos(a), 0.11 + 0.07 * Math.sin(a)]]); } // estrella de ocho puntas
    P.caja(d, e - 0.155, e - 0.045, y - 0.27, y - 0.1, 0.1, 0.12, CL, 0.006); for (const a of [-0.15, -0.1, -0.05]) P.caja(d, e + a - 0.015, e + a + 0.015, y - 0.1, y - 0.07, 0.1, 0.12, CL, 0.004); // torre
    t([[0.1, -0.08], [0.1, -0.2], [0.07, -0.27]], 0.022); t([[0.1, -0.12], [0.04, -0.09], [0.03, -0.17]]); t([[0.1, -0.12], [0.16, -0.09], [0.17, -0.17]]); t([[0.1, -0.2], [0.14, -0.27]]); // águila
    const cinta = ov(0.31, 0.44).slice(9).concat([ov(0.31, 0.44)[0]]).map((q): V3 => P.en(q[0], q[1], 0.09)); tubo(d, cinta, 0.035, c, 6);
    for (const [a, r_] of [[-0.2, 0.05], [-0.1, 0.06], [0, 0.075], [0.1, 0.06], [0.2, 0.05]]) esfera(d, en(a, 0.4 + (0.2 - Math.abs(a)) * 0.35, 0.07), r_, c, 8);
    for (const l of [-1, 1]) { esfera(d, en(l * 0.34, 0.27, 0.09), 0.06, CL, 8); tubo(d, [en(l * 0.36, 0.2, 0.07), en(l * 0.37, 0.05, 0.08)], 0.06, CL, 7); tubo(d, [en(l * 0.35, 0.17, 0.1), en(l * 0.27, 0.1, 0.13), en(l * 0.23, 0.12, 0.12)], 0.022, CL, 5); tubo(d, [en(l * 0.37, 0.03, 0.08), en(l * 0.33, -0.08, 0.11), en(l * 0.36, -0.17, 0.08)], 0.03, CL, 6); for (const h of [-0.25, -0.34]) esfera(d, en(l * 0.31, h, 0.06), 0.05, c, 7); } // niños y flores
  });
  // Tubo claro sobre las dovelas, agujero donde acaba y cable que sigue hasta el paso.
  const yt = g + 2.68, pu = (x: number, h: number, z = 0.03): V3 => P.en(x, h, z); m.con(MAT.plastico, () => tubo(m, [pu(0.3, yt - 0.06), pu(5.55, yt)], 0.018, '#dcd8ce', 6)); m.con(MAT.liso, () => P.rect(m, 5.42, 5.72, yt - 0.3, yt - 0.03, 0.012, '#15120f'));
  d.con(MAT.plastico, () => { const l: V3[] = []; for (const [a, b, h0, h1] of [[5.6, 9.3, yt - 0.22, yt - 0.35], [9.3, 12.1, yt - 0.35, -1.95]]) for (let k = 0; k < 7; k++) { const t = k / 6; l.push(pu(a + (b - a) * t, h0 + (h1 - h0) * t - 0.9 * t * (1 - t), 0.025)); } tubo(d, l, 0.008, '#d8d2c6', 4); });
}

/** Suelo del pasaje: solera de hormigón con canalillo, juntas y bordillos; delante, hilada de piedra, rejilla y adoquín hasta la calle Baja. */
function pasaje(m: Malla, d: Malla, suelo: Suelo) {
  const E = 0.05, pt = (p: P2, y = E): V3 => [p[0], suelo(p[0], p[1]) + y, p[1]], o = (s: number): P2 => S2(VIU, s), malla = (A: P2[], B: P2[], n: number, c: string, y = E) => { for (let k = 0; k + 1 < A.length; k++) for (let i = 0; i < n; i++) m.quad(pt(entre(A[k], B[k], i / n), y), pt(entre(A[k], B[k], (i + 1) / n), y), pt(entre(A[k + 1], B[k + 1], (i + 1) / n), y), pt(entre(A[k + 1], B[k + 1], i / n), y), tono(c, al(k * 1.7 + i), 0.03), ARRIBA); };
  const s0 = 6.4, s1 = VIU.L, n = 12, S = Array.from({ length: n + 1 }, (_, k) => s0 + ((s1 - s0) * k) / n), O = S.map(o), F = S.map((s, k) => (k ? enfrente(s) : ([19.9, -25.8] as P2)));
  m.con(MAT.hormigon, () => { malla(O, F, 4, '#a39a8d'); malla([[13.3, -37], [11.3, -36.35], [9.3, -35.65]], [[15, -37.7], [11.1, -39.3], [9.1, -38]], 4, '#a39a8d');
    // Canalillo del centro y juntas.
    malla(O.map((p, k) => entre(p, F[k], 0.488)), O.map((p, k) => entre(p, F[k], 0.507)), 1, '#4a443c', E + 0.012); for (const k of [3, 6, 9]) malla([O[k], entre(O[k], O[k + 1], 0.02)], [F[k], entre(F[k], F[k + 1], 0.02)], 4, '#6d655a', E + 0.01);
    // Bordillos estrechos a los dos lados.
    for (const [A, B] of [[O, F], [F, O]]) { const i = A.map((p, k) => entre(p, B[k], 0.22 / largo(p, B[k]))); for (let k = A === F ? 1 : 0; k < n; k++) { const c = tono('#8f8574', al(k * 2.9), 0.08); m.quad(pt(A[k], 0.13), pt(i[k], 0.13), pt(i[k + 1], 0.13), pt(A[k + 1], 0.13), c, ARRIBA); m.quad(pt(i[k], 0), pt(i[k + 1], 0), pt(i[k + 1], 0.13), pt(i[k], 0.13), c, [B[k][0] - A[k][0], 0, B[k][1] - A[k][1]]); } } });
  // Hilada de losas y rejilla en el arranque.
  const a = O[0], b = F[0], lado = (v: number): [P2, P2] => { const L = largo(a, b), x = (-(b[1] - a[1]) / L) * v, z = ((b[0] - a[0]) / L) * v; return [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z]]; }, tira = (v0: number, v1: number, N: number, c: string, y: number, mm = m) => { const [p, q] = lado(v0), [r, t] = lado(v1); for (let k = 0; k < N; k++) mm.quad(pt(entre(p, q, k / N + 0.002), y), pt(entre(p, q, (k + 1) / N - 0.002), y), pt(entre(r, t, (k + 1) / N - 0.002), y), pt(entre(r, t, k / N + 0.002), y), tono(c, al(k * 4.3), 0.1), ARRIBA); };
  m.con(MAT.piedra, () => tira(0, 0.26, 9, '#8f7f69', E + 0.012)); m.con(MAT.metal, () => tira(0.27, 0.42, 4, '#3a3b3c', E + 0.012)); d.con(MAT.metal, () => { const [p, q] = lado(0.29), [r, t] = lado(0.4); for (let k = 0; k < 60; k++) d.quad(pt(entre(p, q, k / 60), E + 0.018), pt(entre(p, q, (k + 0.5) / 60), E + 0.018), pt(entre(r, t, (k + 0.5) / 60), E + 0.018), pt(entre(r, t, k / 60), E + 0.018), '#85878a', ARRIBA); });
  // Adoquín entre la casa y la calle Baja, con dos tapas de registro.
  const z: number[] = [-15.2, -16.5, -17.8, -19, -20.3, -21.6, -22.9, -24.2, -25.7], izq = (w: number): P2 => (w > -20.3 ? [18, w] : o((-20.3 - w) / 0.9626)), der = (w: number): P2 => [w > -21.6 ? 20.1 + ((-15.2 - w) / 6.4) * 2.5 : 22.6 + ((-21.6 - w) / 4.1) * 3, w];
  m.con(MAT.adoquin, () => { malla(z.map(izq), z.map(der), 5, '#a19d97', 0.04); const w = lado(0.42); malla([o(5.61), entre(o(5.61), w[0], 0.5), w[0]], [[19.9, -25.7], entre([19.9, -25.7], w[1], 0.5), w[1]], 4, '#a19d97', 0.04); });
  m.con(MAT.metal, () => { for (const [x, w] of [[19.7, -23.6], [18.6, -23.2]]) { const c = pt([x, w], 0.055); for (let k = 0; k < 16; k++) { const p = (i: number): V3 => pt([x + 0.3 * Math.cos((i * Math.PI) / 8), w + 0.3 * Math.sin((i * Math.PI) / 8)], 0.055); m.tri(c, p(k), p(k + 1), '#6e5a4e', ARRIBA); } } });
}

/** Templete del parque de la fuente: cuatro pilares de piedra, tejado a dos aguas con canes, gradas hacia la plaza, pilares con copa y jardineras del muro.
 *  El suelo del parque (cota 2,45), su muro y la barandilla los hace la zona de suelos. */
function templete(m: Malla, d: Malla, seg: Segmento[]) {
  const K = kit(m, d, seg), O = obra(m, d), x0 = -11.7, x1 = -8.5, z0 = 5.5, z1 = 8.6, S = 2.47, H = S + 2.45, C = H + 0.85, p = 0.56, cx = (x0 + x1) / 2, R = (a: number, b: number, c: number, e: number): P2[] => [[a, b], [c, b], [c, e], [a, e]];
  bloque(m, K, R(x0 - 0.12, z0 - 0.12, x1 + 0.12, z1 + 0.12), S - 1.9, S + 0.02, PIEDRA, '#9d968a');
  [1, 2].forEach((k) => bloque(m, K, R(x0 - 0.12 - 0.34 * k, z0 + 0.3, x0 - 0.12 - 0.34 * (k - 1), z1 - 0.3), S - 1.1, S - 0.17 * k, '#a89c84', '#b3a994'));
  for (const x of [x0, x1 - p]) for (const z of [z0, z1 - p]) { bloque(m, K, R(x, z, x + p, z + p), S, H, '#988464'); seg.push([x, z, x + p, z + p]); }
  m.con(MAT.madera, () => { for (const x of [x0 + p / 2, x1 - p / 2]) tubo(m, [[x, H + 0.08, z0 - 0.35], [x, H + 0.08, z1 + 0.35]], 0.1, MAD, 6); for (const z of [z0 + p / 2, z1 - p / 2]) tubo(m, [[x0 - 0.1, H + 0.08, z], [x1 + 0.1, H + 0.08, z]], 0.09, MAD, 6); });
  const v = 0.5, za = z0 - 0.4, zb = z1 + 0.4, W = (x1 - x0) / 2 + v, y = (x: number) => C - (C - H - 0.12) * (Math.abs(x - cx) / (W - v)) + 0.02;
  for (const s of [-1, 1]) { const e = cx + s * W, ye = y(e); m.con(MAT.teja, () => m.quad([e, ye, za], [e, ye, zb], [cx, C + 0.02, zb], [cx, C + 0.02, za], '#c39c7b', ARRIBA)); m.con(MAT.madera, () => m.quad([e, ye - 0.08, za], [e, ye - 0.08, zb], [cx, C - 0.06, zb], [cx, C - 0.06, za], '#6a4630', [0, -1, 0]));
    d.con(MAT.madera, () => { for (let k = 0; k <= 7; k++) { const z = za + 0.15 + ((zb - za - 0.3) * k) / 7; tubo(d, [[e - s * 0.05, ye - 0.13, z], [cx, C - 0.12, z]], 0.045, '#74452c', 4); } }); O.faldon((a, h) => { const x = e - s * h; return [x, y(x) + 0.03, za + a]; }, 0, zb - za, W * 0.96, TEJA, 0.22, 0.42);
    m.con(MAT.barro, () => { for (const [z, n] of [[za, -1], [zb, 1]]) m.quad([e, ye - 0.09, z], [cx, C - 0.07, z], [cx, C + 0.03, z], [e, ye + 0.02, z], '#a98065', [0, 0, n]); }); }
  d.con(MAT.barro, () => tubo(d, [[cx, C + 0.05, za], [cx, C + 0.05, zb]], 0.11, TEJA[0], 6));
  // Pilares del muro con copa de piedra y planta.
  for (const [x, z] of [[-12.1, 9.95], [-5.3, 6.5]]) { bloque(m, K, R(x - 0.26, z - 0.26, x + 0.26, z + 0.26), S - 2.2, S + 1.12, '#988464', '#b7ab93'); m.con(MAT.piedra, () => { prisma(m, x, z, 1, 0, 0.24, 0.24, S + 1.12, S + 1.2, '#b9ae98'); tubo(m, [[x, S + 1.2, z], [x, S + 1.32, z]], 0.09, '#b9ae98', 8); tubo(m, [[x, S + 1.3, z], [x, S + 1.5, z]], 0.25, '#b9ae98', 10); }); arbusto(d, x, S + 1.6, z, 0.24, ['#58703a', '#7d8f4a', '#9a9a5a'], 0.6); }
  // Jardineras de barro colgadas de la barandilla, hacia la calle Baja.
  for (const [x, z, a] of [[-3.9, 5.92, 0.58], [-1, 3.95, 0.62], [1, 2.48, 0.62], [3.75, -0.2, 1.1], [4.1, -1.75, 1.57], [3.7, -4, 1.86]]) { const ux = Math.cos(a), uz = -Math.sin(a); m.con(MAT.barro, () => prisma(m, x + uz * -0.14, z + ux * 0.14, ux, uz, 0.62, 0.2, S + 0.72, S + 0.9, '#b5583a')); arbusto(d, x + uz * -0.14, S + 0.96, z + ux * 0.14, 0.2, ['#5b7a3a', '#6f8f47'], 0.5); }
}

export function mallaNorte(m: Malla, d: Malla, suelo: Suelo): Segmento[] {
  const seg: Segmento[] = [];
  lavadero(m, d, suelo, seg); terraza(m, d, suelo, seg); cobertizo(m, d, suelo, seg); chapado(m, suelo); terrazaLavadero(m, d, suelo, seg); porche(m, d, suelo, seg); paso(m, d); auxiliar(m, d, suelo, seg); portada(m, d, suelo); pasaje(m, d, suelo); templete(m, d, seg);
  muroPiedra(m, d, suelo, seg, [[41.2, -53.2], [43.4, -54.4], [46.05, -59.35]], 2.25, 0.5);
  const R = (r: number[], alto: number, sem: number, hiedra = true) => ruina(m, d, suelo, seg, r.reduce<P2[]>((l, x, i) => (i % 2 ? l : [...l, [x, r[i + 1]]]), []), alto, sem, hiedra);
  R([156, -13.4, 155.7, -6.2, 162.1, -4.9, 161.9, -19.9, 157.6, -19.8], 2.6, 1); R([176.4, -9.9, 172.4, -9.9, 171.4, -4.9, 175.4, -4.8], 1.8, 2); R([135.1, -0.4, 125.2, -2.1, 124.8, 1.6, 130.2, 2.6, 135.4, 5.1], 2.3, 3);
  R([122.8, 4.2, 121.9, 9, 126.9, 9.4, 127.8, 4.7], 2, 4); R([100, 8.8, 92.6, 8.6, 92.3, 12.8, 99.9, 12.9], 1.6, 5); R([216.3, -111.1, 216.2, -120.3, 210.4, -119.9, 209.6, -114.7, 209.9, -109.4], 2.4, 6); R([104.6, -83.6, 106.2, -83.7, 106.2, -88, 104.5, -88], 1.2, 7);
  R([1.9, -60.3, 2, -57.2, 6.2, -58.4, 4.6, -65.2, 0.7, -64.1], 2.6, 8);
  return seg;
}

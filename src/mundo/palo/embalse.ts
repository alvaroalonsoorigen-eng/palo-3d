// Embalse de Mediano, cola del de El Grado y Cinca entre los dos, con la presa y la torre de la iglesia sumergida.
// La forma sale de OpenStreetMap y las cotas, del relieve del IGN (Instituto Geográfico Nacional). Se levanta al abrir la página, con el monte: no pesa en los datos cocidos.
import { Color } from 'three';
import FORMA from './embalse.json';
import type { Malla, V3 } from '../malla';
import { MAT } from '../malla';

/** Cotas de cada lámina respecto al origen del pueblo (706,1 m): 525,4 m en Mediano y 450 m en El Grado. */
const MEDIANO = -180.7, GRADO = -256.1, CORONA = 529.5 - 706.1;
/** Al este de aquí no hay agua que mirar. */
const ESTE = -1300, ALCANCE = 25, C = 50, MARGEN = 150;
type Tramo = [ax: number, az: number, bx: number, bz: number, ya: number, yb: number, radio: number];

const TRAMOS: Tramo[] = [], FRANJAS = new Map<number, number[]>(), CERCA = new Map<number, number[]>();
const llave = (i: number, j: number) => (i + 500) * 1000 + j + 500;
function prepara() {
  if (TRAMOS.length) return;
  const orilla = (l: number[][], y: number) => { for (const p of l) for (let k = 0; k + 3 < p.length; k += 2) TRAMOS.push([p[k], p[k + 1], p[k + 2], p[k + 3], y, y, 0]); };
  orilla(FORMA.mediano, MEDIANO); orilla(FORMA.grado, GRADO);
  // El cauce, con el ancho medio que tiene en la foto aérea, y la charca al pie del aliviadero.
  const R = FORMA.rio; for (let k = 0; k + 1 < R.length; k++) TRAMOS.push([R[k][0], R[k][1], R[k + 1][0], R[k + 1][1], R[k][2], R[k + 1][2], 19]);
  TRAMOS.push([-2570, 1178, -2563, 1222, -252.6, -252.6, 38]);
  TRAMOS.forEach((t, n) => {
    if (!t[6]) for (let j = Math.floor(Math.min(t[1], t[3]) / C); j <= Math.floor(Math.max(t[1], t[3]) / C); j++) { const l = FRANJAS.get(j); if (l) l.push(n); else FRANJAS.set(j, [n]); }
    const L = Math.hypot(t[2] - t[0], t[3] - t[1]), pasos = Math.max(1, Math.ceil(L / C)), r = Math.ceil(MARGEN / C), vistos = new Set<number>();
    for (let s = 0; s <= pasos; s++) { const i = Math.floor((t[0] + ((t[2] - t[0]) * s) / pasos) / C), j = Math.floor((t[1] + ((t[3] - t[1]) * s) / pasos) / C); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) vistos.add(llave(i + a, j + b)); }
    for (const k of vistos) { const l = CERCA.get(k); if (l) l.push(n); else CERCA.set(k, [n]); }
  });
}
const dentro = (x: number, z: number) => { let s = 0, y = 0; for (const n of FRANJAS.get(Math.floor(z / C)) ?? []) { const [ax, az, bx, bz, h] = TRAMOS[n]; if (az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax)) { s ^= 1; y = h; } } return s ? y : 0; };

/** Metros hasta la orilla (negativo dentro del agua) y cota de esa agua. */
export function agua(x: number, z: number): [number, number] {
  // Cada punto se pregunta varias veces (vecinos, orilla y color): se recuerda y en el móvil cuesta la mitad.
  const k = Math.round(x * 20) * 1e6 + Math.round(z * 20), v = YA.get(k); if (v) return v;
  if (YA.size > 60000) YA.clear(); const r = mideAgua(x, z); YA.set(k, r); return r;
}
const YA = new Map<number, [number, number]>();
function mideAgua(x: number, z: number): [number, number] {
  prepara();
  let m = 1e9, y = 0; const h = dentro(x, z);
  for (const n of CERCA.get(llave(Math.floor(x / C), Math.floor(z / C))) ?? []) {
    const [ax, az, bx, bz, ya, yb, r] = TRAMOS[n]; if (h && r) continue;
    const ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))), q = Math.hypot(ax + ex * t - x, az + ez * t - z) - r;
    if (q < m) { m = q; y = ya + (yb - ya) * t; }
  }
  return h ? [-Math.max(0.01, m), h] : [m, y];
}

/** Junto a la presa no hay playa: el agua llega al hormigón. */
const enPresa = (x: number, z: number) => x > -2830 && x < -2575 && z > 1015 && z < 1300;
/** Altura del terreno lejano con la orilla del agua a su cota: se une al relieve en veinticinco metros. */
export function conOrilla(x: number, z: number, y: number): number {
  if (x > ESTE) return y;
  const [q, h] = agua(x, z); if (q <= 0) return h;
  if (q >= ALCANCE) return y;
  const t = q / ALCANCE; return h + (y - h) * t * t * (3 - 2 * t);
}

type P = [x: number, y: number, z: number, d: number];
/** Se queda con el lado de `u` en adelante (signo 1) o hasta `u` (signo -1). */
const corta = (l: P[], u: number, s: 1 | -1) => { const o: P[] = []; l.forEach((a, i) => { const b = l[(i + 1) % l.length], p = (a[3] - u) * s, q = (b[3] - u) * s; if (p >= 0) o.push(a); if (p * q < 0) { const t = p / (p - q); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, u]); } }); return o; };
const ARRIBA: V3 = [0, 1, 0], HONDA = new Color('#14575a'), RIBERA = new Color('#358680'), RIO = new Color('#478378'), PLAYA = new Color('#b3a588'), tono = new Color();
const colorAgua = (x: number, z: number, d: number, y: number) => (y > GRADO + 0.5 && y < MEDIANO - 1 ? tono.copy(RIO) : tono.copy(RIBERA).lerp(HONDA, Math.min(1, -d / 25)).multiplyScalar(0.97 + 0.03 * Math.sin(x * 0.004 + z * 0.006)));

/** Cuadro del terreno lejano que toca el agua. Devuelve false si no le afecta y lo dibuja quien llama. */
export function cuadroConAgua(m: Malla, x0: number, z0: number, L: number, y: (x: number, z: number) => number, color: (a: V3, b: V3, c: V3) => Color): boolean {
  if (x0 > ESTE) return false;
  const [q, h] = agua(x0 + L / 2, z0 + L / 2), lejos = L * 0.72;
  if (q > ALCANCE + lejos) return false;
  if (q < -Math.max(lejos, 60)) { const p = (a: number, b: number): V3 => [x0 + a * L, h, z0 + b * L]; m.con(MAT.lago, () => m.quad(p(0, 0), p(1, 0), p(1, 1), p(0, 1), colorAgua(x0, z0, q, h), ARRIBA)); return true; }
  const N = 4, s = L / N; // los mismos cortes en todos los cuadros: con menos en algunos se abrían rendijas entre vecinos
  const v: P[][] = Array.from({ length: N + 1 }, (_, j) => Array.from({ length: N + 1 }, (_, i): P => { const x = x0 + i * s, z = z0 + j * s; return [x, conOrilla(x, z, y(x, z)), z, agua(x, z)[0]]; }));
  const echa = (l: P[], c: (a: V3, b: V3, e: V3) => Color, mat: number) => { if (l.length < 3) return; const w = l.map((p): V3 => [p[0], p[1], p[2]]); m.con(mat, () => { for (let k = 1; k + 1 < w.length; k++) m.tri(w[0], w[k], w[k + 1], c(w[0], w[k], w[k + 1]), ARRIBA); }); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) for (const t of [[v[j][i], v[j][i + 1], v[j + 1][i]], [v[j][i + 1], v[j + 1][i + 1], v[j + 1][i]]]) {
    const playa = t[0][1] > MEDIANO - 30 ? 7 : 3, gx = (t[0][0] + t[1][0] + t[2][0]) / 3, gz = (t[0][2] + t[1][2] + t[2][2]) / 3, cota = agua(gx, gz)[1];
    const w = corta(t, 0, -1), hex = (p: P) => '#' + colorAgua(gx, gz, Math.min(0, p[3]), cota).getHexString();
    if (w.length > 2) m.con(MAT.lago, () => { const e = w.map((p): V3 => [p[0], p[1], p[2]]), h = w.map(hex); for (let k = 1; k + 1 < w.length; k++) m.triC(e[0], e[k], e[k + 1], h[0], h[k], h[k + 1], ARRIBA); });
    if (t.some((p) => p[3] > 0)) { if (t.some((p) => p[3] < playa)) echa(corta(corta(t, 0, 1), playa, -1), () => (enPresa(gx, gz) ? tono.set(HORM) : PLAYA), MAT.liso); echa(corta(t, playa, 1), color, MAT.tierra); }
  }
  return true;
}

/** Eje de la coronación, de la ladera norte a la sur, medido en la foto aérea y en OpenStreetMap. */
const EJE = [[-2567, 1001], [-2578, 1030], [-2592, 1043], [-2703, 1047], [-2724, 1054], [-2752, 1080], [-2764, 1101], [-2774, 1170], [-2782, 1230], [-2785, 1289], [-2800, 1385]];
const HORM = '#8b897f', CLARO = '#a09d93', SOMBRA = '#77756c', PIEDRA = '#8d8470', TEJADO = '#776f5f', HUECO = '#2b2723';

/** Presa de Mediano: coronación a 529,5 m, pretiles, cara de aguas abajo inclinada y tajamares del aliviadero. */
function presa(m: Malla, y: (x: number, z: number) => number) {
  const A = 4.5, n = EJE.map((_, k) => { const a = EJE[Math.max(0, k - 1)], b = EJE[Math.min(EJE.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }); // hacia aguas abajo (este y sur)
  const en = (k: number, f: number, h: number): V3 => [EJE[k][0] + n[k][0] * f * SENT, h, EJE[k][1] + n[k][1] * f * SENT], SENT = n[7][0] > 0 ? 1 : -1, T = CORONA;
  m.con(MAT.hormigon, () => { for (let k = 0; k + 1 < EJE.length; k++) {
    m.quad(en(k, -A, T), en(k + 1, -A, T), en(k + 1, A, T), en(k, A, T), CLARO, ARRIBA);
    const fuera: V3 = [n[k][0] * SENT, 0.3, n[k][1] * SENT], agua_: V3 = [-fuera[0], 0, -fuera[2]];
    m.quad(en(k, -A, T + 1.1), en(k + 1, -A, T + 1.1), en(k + 1, -A, MEDIANO - 8), en(k, -A, MEDIANO - 8), HORM, agua_);
    for (const f of [-A, A]) { m.quad(en(k, f, T), en(k + 1, f, T), en(k + 1, f, T + 1.1), en(k, f, T + 1.1), SOMBRA, f < 0 ? fuera : agua_); m.quad(en(k, f - 0.25, T + 1.1), en(k + 1, f - 0.25, T + 1.1), en(k + 1, f + 0.25, T + 1.1), en(k, f + 0.25, T + 1.1), CLARO, ARRIBA); }
    m.quad(en(k, A, T + 1.1), en(k + 1, A, T + 1.1), en(k + 1, A, T - 5), en(k, A, T - 5), HORM, fuera);
    // Talud de 0,75 en horizontal por cada metro que baja, hasta meterse en el terreno.
    const pie = (q: number) => { let f = A; while (f < 60 && T - 5 - (f - A) / 0.75 > y(en(q, f, 0)[0], en(q, f, 0)[2]) - 3) f += 2; return en(q, f, T - 5 - (f - A) / 0.75); };
    m.quad(en(k, A, T - 5), en(k + 1, A, T - 5), pie(k + 1), pie(k), HORM, fuera);
  }
  // Tajamares que se ven en la foto aérea hacia el agua.
  for (const z of [1168, 1184, 1199, 1215, 1231]) { const x1 = -2774 - ((z - 1170) * 8) / 60 - A + 0.4, x0 = x1 - 17, a = z - 1.5, b = z + 1.5, h = T + 0.6, q = MEDIANO - 8;
    m.quad([x0, h, a], [x1, h, a], [x1, h, b], [x0, h, b], CLARO, ARRIBA); m.quad([x0, h, a], [x1, h, a], [x1, q, a], [x0, q, a], HORM, [0, 0, -1]); m.quad([x0, h, b], [x1, h, b], [x1, q, b], [x0, q, b], HORM, [0, 0, 1]); m.quad([x0, h, a], [x0, h, b], [x0, q, b], [x0, q, a], SOMBRA, [-1, 0, 0]); }
  });
}

/** Lo que asoma de la torre de la iglesia de la Asunción de Mediano. Sitio: foto aérea; proporciones: fotografía del embalse lleno. */
function torre(m: Malla) {
  const cx = -3275, cz = 422.5, g = Math.atan2(10, 23) * 0.35, c = Math.cos(g), s = Math.sin(g), Y = MEDIANO;
  const p = (a: number, h: number, b: number): V3 => [cx + a * c - b * s, Y + h, cz + a * s + b * c];
  const caja = (r: number, h0: number, r1: number, h1: number, t: string) => { for (const [ux, uz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const q = (e: number, k: number, h: number): V3 => p(ux * k - uz * e * k, h, uz * k + ux * e * k), a = p(ux, 0, uz), o = p(0, 0, 0); m.quad(q(-1, r, h0), q(1, r, h0), q(1, r1, h1), q(-1, r1, h1), t, [a[0] - o[0], 0.2, a[2] - o[2]]); } };
  const tapa = (r: number, h: number, t: string) => m.quad(p(-r, h, -r), p(r, h, -r), p(r, h, r), p(-r, h, r), t, ARRIBA);
  m.con(MAT.piedra, () => { caja(3.7, -6, 3.7, 5, PIEDRA); caja(3.7, 5, 4.1, 5.3, PIEDRA); caja(4.1, 5.3, 4.1, 5.7, PIEDRA); tapa(4.1, 5.7, TEJADO); caja(4.0, 5.7, 2.4, 6.6, TEJADO); caja(2.3, 6.5, 2.3, 7.4, PIEDRA); caja(2.6, 7.4, 0.25, 9.3, TEJADO); caja(0.25, 9.2, 0.2, 9.9, PIEDRA); tapa(0.2, 9.9, PIEDRA); });
  // La parte alta del hueco de campanas, que queda sobre el agua.
  m.con(MAT.liso, () => { for (const [ux, uz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const q = (e: number, h: number): V3 => p(ux * 3.73 - uz * e, h, uz * 3.73 + ux * e), a = p(ux, 0, uz); m.quad(q(-0.5, -1), q(0.5, -1), q(0.5, 1.7), q(-0.5, 1.7), HUECO, [a[0] - cx, 0, a[2] - cz]); m.tri(q(-0.5, 1.7), q(0.5, 1.7), q(0, 2.2), HUECO, [a[0] - cx, 0, a[2] - cz]); } });
}

export function obrasEmbalse(m: Malla, y: (x: number, z: number) => number) { presa(m, (x, z) => conOrilla(x, z, y(x, z))); torre(m); }

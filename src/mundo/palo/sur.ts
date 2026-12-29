/** Zona sur de Palo: casas de piedra y madera de la calle Nueva, sus porches y vallas, y la piscina municipal.
 *  Planta del Catastro, cornisas del láser del IGN y huecos leídos en la foto de fachada. Lo que no sale en ninguna foto queda ciego. */
import { Color } from 'three';
import { azar } from '../../datos';
import { MAT, matiz, type Malla, type V3 } from '../malla';
import { Pared } from '../pared';
import { ventanaR, type Hueco } from '../carpinteria';
import { torno, tubo } from '../taller';
import { hojas, prisma } from '../piezas';
import type { Segmento } from '../edificios';
import { BARRIO_SUSTITUIDAS, mallaBarrio } from './surBarrio';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
const ARRIBA: V3 = [0, 1, 0], NEGRA = '#2a211c', FORJA = '#26272a';

/** Hueco medido desde la izquierda de quien mira: centro, ancho, y alto desde el suelo de la casa. t: c contraventana cerrada, p puerta, g portón, v cristal, a contraventanas abiertas. */
type H = { s: number; w: number; y0?: number; y1: number; t: 'c' | 'p' | 'g' | 'v' | 'a'; k?: string; din?: string };
type Muro = { mat: number; c: string };

export function taller(m: Malla, d: Malla, suelo: Suelo, segs: Segmento[]) {
  /** Casa con sus ejes: `o` es la esquina izquierda del hastial visto desde la calle, `a` corre hacia la derecha y `b` hacia dentro. */
  const casa = (o: P2, der: P2, Y: number, muro: Muro, madera: string, teja: string) => {
    const L = Math.hypot(der[0] - o[0], der[1] - o[1]), u: P2 = [(der[0] - o[0]) / L, (der[1] - o[1]) / L], w: P2 = [u[1], -u[0]];
    const xz = (a: number, b: number): P2 => [o[0] + u[0] * a + w[0] * b, o[1] + u[1] * a + w[1] * b];
    const en = (a: number, b: number, y: number): V3 => { const [x, z] = xz(a, b); return [x, Y + y, z]; };
    const dir = (a: number, b: number, y = 0): V3 => [u[0] * a + w[0] * b, y, u[1] * a + w[1] * b];
    /** Pared de p a q, de izquierda a derecha vista desde fuera, con la cabeza `alto(s)`; `quiebros` son los metros donde cambia de pendiente. */
    const pared = (p: P2, q: P2, alto: (s: number) => number, hs: H[] = [], quiebros: number[] = [], mu: Muro = muro) => {
      const A = xz(...p), B = xz(...q), l = Math.hypot(B[0] - A[0], B[1] - A[1]), P = new Pared(B[0], B[1], (A[0] - B[0]) / l, (A[1] - B[1]) / l, l);
      const pie = (s: number) => { const [x, , z] = P.en(s, 0, 0.35); return suelo(x, z); };
      const g0 = pie(l), g1 = pie(0), cor: (Hueco & { h: H })[] = hs.map((h) => { const s = l - h.s, y0 = h.y0 === undefined ? pie(s) + 0.1 : Y + h.y0; return { a: s - h.w / 2, b: s + h.w / 2, y0, y1: h.y0 === undefined ? Math.max(Y, pie(s)) + h.y1 : Y + h.y1, h }; });
      const xs = [0, l, ...quiebros.map((s) => l - s), ...cor.flatMap((h) => [h.a, h.b])].filter((s) => s >= 0 && s <= l).sort((x, y) => x - y);
      m.marco = { ox: B[0], oz: B[1], ux: P.ux, uz: P.uz, tipo: mu.mat, L: l, g: Math.min(g0, g1) };
      const bajo = Math.min(g0, g1, Y) - 0.9;
      for (let i = 0; i + 1 < xs.length; i++) {
        const [s0, s1] = [xs[i], xs[i + 1]]; if (s1 - s0 < 1e-3) continue;
        const mid = (s0 + s1) / 2, t0 = Y + alto(l - s0), t1 = Y + alto(l - s1); let y = bajo;
        const tapa = (y0: number, a: number, b: number) => { if (Math.max(a, b) > y0 + 1e-3) m.quad(P.en(s0, y0, 0), P.en(s1, y0, 0), P.en(s1, Math.max(b, y0), 0), P.en(s0, Math.max(a, y0), 0), mu.c, [P.nx, 0, P.nz]); };
        for (const h of cor.filter((h) => mid > h.a && mid < h.b).sort((x, z) => x.y0 - z.y0)) { tapa(y, h.y0, h.y0); y = h.y1; }
        tapa(y, t0, t1);
      }
      m.marco = null;
      // Casa de tablas: la junta de cada tabla tumbada, cada 15 cm, salvo donde hay hueco.
      if (mu.mat === 44 && mu.c !== madera) d.con(MAT.madera, () => { for (let y = Math.min(g0, g1, Y); y < Y + 6; y += 0.15) for (let i = 0; i + 1 < xs.length; i++) {
        let [s0, s1] = [xs[i], xs[i + 1]]; const mid = (s0 + s1) / 2; if (s1 - s0 < 0.02 || cor.some((h) => mid > h.a && mid < h.b && y > h.y0 - 0.02 && y < h.y1 + 0.02)) continue;
        const f = (s: number) => Y + alto(l - s) - y, f0 = f(s0), f1 = f(s1); if (f0 < 0.02 && f1 < 0.02) continue; if (f0 < 0) s0 += ((s1 - s0) * -f0) / (f1 - f0); else if (f1 < 0) s1 -= ((s1 - s0) * -f1) / (f0 - f1);
        P.plano(d, s0, s1, y, y + 0.014, 0.008, '#4a2114');
      } });
      for (const c of cor) hueco(P, c, c.h, mu);
      segs.push([A[0], A[1], B[0], B[1]]);
    };
    const hueco = (P: Pared, q: Hueco, h: H, mu: Muro) => {
      const k = h.k ?? madera, osc = new Color(k).multiplyScalar(0.55), { a, b, y0, y1 } = q, din = h.din ?? madera;
      if (h.t === 'v') ventanaR(m, d, P, q, { carp: k, pared: mu.c, sem: a * 7 + y0, prof: 0.18 });
      else {
        const D = h.t === 'g' || h.t === 'p' ? 0.16 : 0.05, e = P.en.bind(P);
        m.con(MAT.enfoscado, () => { for (const [s, n] of [[a, 1], [b, -1]]) m.quad(e(s, y0, 0), e(s, y0, -D), e(s, y1, -D), e(s, y1, 0), mu.c, [P.ux * n, 0, P.uz * n]); m.quad(e(a, y1, 0), e(b, y1, 0), e(b, y1, -D), e(a, y1, -D), osc, [0, -1, 0]); m.quad(e(a, y0, 0), e(b, y0, 0), e(b, y0, -D), e(a, y0, -D), '#9b9488', ARRIBA); });
        if (h.t === 'a') { m.con(MAT.vidrio, () => P.plano(m, a, b, y0, y1, -D, '#20262b')); d.con(MAT.madera, () => { for (const [s0, s1] of [[a - (b - a) / 2, a - 0.02], [b + 0.02, b + (b - a) / 2]]) P.caja(d, s0, s1, y0, y1, 0.015, 0.055, k); P.caja(d, (a + b) / 2 - 0.03, (a + b) / 2 + 0.03, y0, y1, -D, -D + 0.05, k); }); }
        else {
          // Tablas verticales, una junta oscura entre cada dos; el portón de la casa de madera las lleva tumbadas.
          m.con(MAT.madera, () => P.plano(m, a, b, y0, y1, -D, osc));
          const n = h.t === 'g' ? Math.max(4, Math.round((b - a) / 0.28)) : Math.max(3, Math.round((b - a) / 0.17));
          d.con(MAT.madera, () => { for (let i = 0; i < n; i++) P.plano(d, a + ((b - a) * i) / n + 0.006, a + ((b - a) * (i + 1)) / n - 0.006, y0 + 0.02, y1 - 0.02, -D + 0.018, matiz(k, azar(i * 3.1 + a + y0), 0.1)); });
          if (h.t === 'p') d.con(MAT.metal, () => P.caja(d, a + 0.09, a + 0.13, y0 + 0.98, y0 + 1.12, -D + 0.018, -D + 0.06, '#8f8c84'));
          if (h.t === 'c') d.con(MAT.madera, () => P.caja(d, (a + b) / 2 - 0.012, (a + b) / 2 + 0.012, y0, y1, -D + 0.018, -D + 0.028, osc));
        }
        if (h.t === 'c' || h.t === 'a') d.con(MAT.madera, () => P.caja(d, a - 0.06, b + 0.06, y0 - 0.09, y0, -0.02, 0.05, din));
      }
      if (h.t !== 'g') m.con(MAT.madera, () => P.caja(m, a - 0.14, b + 0.14, y1, y1 + 0.17, -0.02, 0.035, din));
    };
    /** Faldón de cuatro puntos [a, b, y] (alero izquierdo y derecho, cumbre derecha e izquierda) con su canto y su bajo de madera. */
    const faldon = (q: V3[], bordes = [true, true, false, true]) => {
      const p = q.map(([a, b, y]) => en(a, b, y)), g = 0.15, c = new Color(teja);
      m.con(MAT.teja, () => m.quad(p[0], p[1], p[2], p[3], c, ARRIBA));
      m.con(MAT.madera, () => { const r = p.map(([x, y, z]): V3 => [x, y - g, z]); m.quad(r[0], r[1], r[2], r[3], madera, [0, -1, 0]);
        const cx = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, cz = (p[0][2] + p[1][2] + p[2][2] + p[3][2]) / 4;
        for (let i = 0; i < 4; i++) if (bordes[i]) { const j = (i + 1) % 4; m.quad(r[i], r[j], p[j], p[i], madera, [(p[i][0] + p[j][0]) / 2 - cx, 0, (p[i][2] + p[j][2]) / 2 - cz]); } });
      // Hilera de piezas de remate sobre cada borde inclinado y boca de las tejas en el alero.
      d.con(MAT.barro, () => {
        const pieza = (A: V3, B: V3, r: number, i: number) => tubo(d, [A, B], r, matiz(teja, azar(i * 1.7 + A[0]), 0.12).multiplyScalar(0.92), 5);
        for (const [i, j] of [[1, 2], [3, 0]]) if (bordes[i]) { const A = p[i], B = p[j], l = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), n = Math.max(1, Math.round(l / 0.36)), t = (f: number): V3 => [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f + 0.02, A[2] + (B[2] - A[2]) * f]; for (let k = 0; k < n; k++) pieza(t(k / n), t((k + 1) / n), 0.085, k); }
        if (bordes[0]) { const A = p[0], B = p[1], l = Math.hypot(B[0] - A[0], B[2] - A[2]), n = Math.max(1, Math.round(l / 0.3)), h = (f: number, s: number): V3 => { const e = [0, 1, 2].map((z) => A[z] + (B[z] - A[z]) * f), D = [0, 1, 2].map((z) => p[3][z] - A[z]), dl = Math.hypot(...D) || 1; return [e[0] + (D[0] / dl) * s, e[1] + (D[1] / dl) * s + 0.015, e[2] + (D[2] / dl) * s]; }; for (let k = 0; k < n; k++) pieza(h((k + 0.5) / n, -0.05), h((k + 0.5) / n, 0.3), 0.075, k + 40); }
      });
    };
    /** Cumbre: una fila de tejas a lo largo. */
    const cumbre = (a: number, b0: number, b1: number, y: number) => d.con(MAT.barro, () => { const n = Math.round(Math.abs(b1 - b0) / 0.38); for (let k = 0; k < n; k++) tubo(d, [en(a, b0 + ((b1 - b0) * k) / n, y + 0.03), en(a, b0 + ((b1 - b0) * (k + 1)) / n, y + 0.03)], 0.11, matiz(teja, azar(k * 2.3 + a), 0.12), 6); });
    /** Tejado a dos aguas con la cumbre hacia dentro. `ai` y `ad` son los aleros, `yc` la cumbre y `pe` la pendiente. */
    const tejado = (ai: number, ac: number, ad: number, b0: number, b1: number, yc: number, pe: number) => {
      faldon([[ai, b1, yc - (ac - ai) * pe], [ai, b0, yc - (ac - ai) * pe], [ac, b0, yc], [ac, b1, yc]]);
      faldon([[ad, b0, yc - (ad - ac) * pe], [ad, b1, yc - (ad - ac) * pe], [ac, b1, yc], [ac, b0, yc]]);
      cumbre(ac, b0, b1, yc);
    };
    /** Buhardilla en un faldón: frente de madera a `a` metros del eje, con su tejadillo. */
    const buhardilla = (ac: number, yc: number, pe: number, a: number, b: number) => {
      const s = Math.sign(a - ac), t = (x: number) => yc - Math.abs(x - ac) * pe, y0 = t(a), y1 = y0 + 0.95, w2 = 0.62, yr = y1 + 0.36, aE = ac + s * Math.max(0, (yc - y1) / pe), aR = ac + s * Math.max(0, (yc - yr) / pe), v = 0.28;
      m.con(MAT.madera, () => {
        m.quad(en(a, b - w2, y0 - 0.1), en(a, b + w2, y0 - 0.1), en(a, b + w2, y1), en(a, b - w2, y1), madera, dir(s, 0)); m.tri(en(a, b - w2, y1), en(a, b + w2, y1), en(a, b, yr), madera, dir(s, 0));
        for (const k of [-1, 1]) m.tri(en(a, b + k * w2, y0), en(a, b + k * w2, y1), en(aE, b + k * w2, y1), madera, dir(0, k));
      });
      m.con(MAT.vidrio, () => m.quad(en(a + s * 0.02, b - 0.36, y0 + 0.22), en(a + s * 0.02, b + 0.36, y0 + 0.22), en(a + s * 0.02, b + 0.36, y1 - 0.06), en(a + s * 0.02, b - 0.36, y1 - 0.06), '#20262b', dir(s, 0)));
      for (const k of [-1, 1]) { const p = [en(a + s * v, b + k * (w2 + 0.2), y1 - 0.11), en(aE - s * 0.1, b + k * (w2 + 0.2), y1 - 0.11), en(aR, b, yr), en(a + s * v, b, yr)], r = p.map(([x, y, z]): V3 => [x, y + 0.08, z]); m.con(MAT.teja, () => m.quad(r[0], r[1], r[2], r[3], teja, ARRIBA)); m.con(MAT.madera, () => { m.quad(p[0], p[1], p[2], p[3], madera, [0, -1, 0]); m.quad(p[0], p[3], r[3], r[0], madera, dir(s, 0)); m.quad(p[0], p[1], r[1], r[0], madera, dir(0, k)); }); }
    };
    const pilar = (a: number, b: number, y1: number, g = 0.18) => { const [x, z] = xz(a, b); m.con(MAT.madera, () => prisma(m, x, z, u[0], u[1], g, g, suelo(x, z) - 0.2, Y + y1, madera)); segs.push([x - g / 2, z, x + g / 2, z]); };
    const viga = (p: V3, q: V3, g = 0.16) => { const A = en(...p), B = en(...q); m.con(MAT.madera, () => tubo(m, [A, B], g * 0.62, madera, 4)); };
    /** Chimenea de piedra con su sombrerete sobre cuatro patas. */
    const chimenea = (a: number, b: number, y0: number, y1: number, g = 0.62) => {
      const [x, z] = xz(a, b); m.con(MAT.piedra, () => prisma(m, x, z, u[0], u[1], g, g, Y + y0, Y + y1, muro.mat === 2 ? muro.c : '#a8987c'));
      m.con(MAT.piedra, () => { prisma(m, x, z, u[0], u[1], g + 0.14, g + 0.14, Y + y1, Y + y1 + 0.07, '#8f8778'); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const [px, pz] = xz(a + i * (g / 2 - 0.07), b + j * (g / 2 - 0.07)); prisma(m, px, pz, u[0], u[1], 0.12, 0.12, Y + y1 + 0.07, Y + y1 + 0.33, '#8a7d68'); } });
      m.con(MAT.teja, () => { const h = g / 2 + 0.16, q = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([i, j]) => en(a + i, b + j, y1 + 0.33)), c = en(a, b, y1 + 0.58); for (let i = 0; i < 4; i++) m.tri(q[i], q[(i + 1) % 4], c, teja, ARRIBA); m.quad(q[0], q[1], q[2], q[3], teja, [0, -1, 0]); });
    };
    const tubo_ = (a: number, b: number, y0: number, y1: number, c = '#8d9092') => { m.con(MAT.metal, () => { tubo(m, [en(a, b, y0), en(a, b, y1)], 0.1, c, 8); tubo(m, [en(a, b, y1 + 0.06), en(a, b, y1 + 0.2)], 0.17, c, 8, 0.04); }); };
    return { L, u, w, xz, en, dir, pared, faldon, tejado, cumbre, buhardilla, pilar, viga, chimenea, tubo: tubo_, Y };
  };

  /** Recorre una línea a paso corto y da cada tramo con su suelo. */
  const tramos = (l: P2[], paso: number, f: (a: V3, b: V3, k: number) => void) => { let k = 0; for (let i = 0; i + 1 < l.length; i++) { const [a, b] = [l[i], l[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / paso)); for (let j = 0; j < n; j++) { const p = (t: number): V3 => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x, suelo(x, z), z]; }; f(p(j / n), p((j + 1) / n), k++); } segs.push([...a, ...b]); } };
  /** Cerca de tablones redondeados sobre postes de madera. `malla`: tela verde al pie. */
  const cerca = (l: P2[], c: string, filas: number[], alto: number, malla?: string) => tramos(l, 1.9, (a, b, k) => m.con(MAT.madera, () => {
    const q = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, ux = (b[0] - a[0]) / q, uz = (b[2] - a[2]) / q;
    for (const p of k ? [b] : [a, b]) prisma(m, p[0], p[2], ux, uz, 0.12, 0.12, p[1] - 0.3, p[1] + alto, matiz(c, azar(k * 3.3 + p[0]), 0.1));
    for (const h of filas) { const t = matiz(c, azar(k * 1.9 + h * 7 + a[2]), 0.12), n: V3 = [uz, 0, -ux], e = (p: V3, y: number, s: number): V3 => [p[0] + n[0] * s, p[1] + h + y, p[2] + n[2] * s]; for (const s of [1, -1]) m.quad(e(a, -0.06, s * 0.03), e(b, -0.06, s * 0.03), e(b, 0.06, s * 0.03), e(a, 0.06, s * 0.03), t, [n[0] * s, 0, n[2] * s]); m.quad(e(a, 0.06, 0.03), e(b, 0.06, 0.03), e(b, 0.06, -0.03), e(a, 0.06, -0.03), t, ARRIBA); m.quad(e(a, -0.06, 0.03), e(b, -0.06, 0.03), e(b, -0.06, -0.03), e(a, -0.06, -0.03), t, [0, -1, 0]); }
    if (malla) m.con(MAT.tela, () => { for (const s of [1, -1]) m.quad([a[0], a[1] + 0.02, a[2]], [b[0], b[1] + 0.02, b[2]], [b[0], b[1] + filas[filas.length - 2], b[2]], [a[0], a[1] + filas[filas.length - 2], a[2]], malla, [uz * s, 0, -ux * s]); });
  }));
  /** Verja de barrotes en `hojas` hojas, a nivel de suelo. */
  const verja = (a: P2, b: P2, alto: number, nh: number, c = FORJA) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, y = (t: number) => suelo(a[0] + ux * t, a[1] + uz * t), P = (t: number, h: number): V3 => [a[0] + ux * t, y(t) + h, a[1] + uz * t];
    m.con(MAT.metal, () => { for (let k = 0; k <= nh; k++) { const t = (L * k) / nh, p = P(t, 0); prisma(m, p[0], p[2], ux, uz, 0.07, 0.07, p[1] - 0.3, p[1] + alto + 0.08, c); } });
    m.con(MAT.metal, () => { for (const h of [0.1, alto]) tubo(m, [P(0, h), P(L, h)], 0.022, c, 4); });
    const n = Math.round(L / 0.13); d.con(MAT.metal, () => { for (let k = 1; k < n; k++) tubo(d, [P((L * k) / n, 0.1), P((L * k) / n, alto)], 0.008, c, 4); });
    segs.push([...a, ...b]);
  };
  /** Seto recortado: caja de hojas con la cara rugosa. */
  const seto = (l: P2[], ancho: number, alto: number, tonos: string[]) => tramos(l, 1.2, (a, b, k) => {
    const q = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, n: V3 = [(b[2] - a[2]) / q, 0, -(b[0] - a[0]) / q], g = ancho / 2, h0 = alto + 0.12 * (azar(k * 3.1 + a[2]) - 0.5), h1 = alto + 0.12 * (azar((k + 1) * 3.1 + a[2]) - 0.5), e = (p: V3, s: number, y: number): V3 => [p[0] + n[0] * s, p[1] + y, p[2] + n[2] * s];
    m.con(MAT.hoja, () => { for (const s of [1, -1]) m.quad(e(a, s * g, -0.2), e(b, s * g, -0.2), e(b, s * g * 0.92, h1), e(a, s * g * 0.92, h0), matiz(tonos[0], azar(k + s), 0.1), [n[0] * s, 0.2, n[2] * s]); m.quad(e(a, g * 0.92, h0), e(b, g * 0.92, h1), e(b, -g * 0.92, h1), e(a, -g * 0.92, h0), tonos[0], ARRIBA);
      for (const [p, h] of [[a, h0], [b, h1]] as [V3, number][]) for (const s of [1]) m.quad(e(p, g * s, -0.2), e(p, -g * s, -0.2), e(p, -g * s * 0.92, h), e(p, g * s * 0.92, h), tonos[0], p === a ? [a[0] - b[0], 0, a[2] - b[2]] : [b[0] - a[0], 0, b[2] - a[2]]); });
    d.con(MAT.hoja, () => hojas(d, 300, k * 17 + a[0], 0.13, tonos, (r, t) => { const s = r < 0.36 ? 1 : r < 0.72 ? -1 : 0, f = azar(r * 91 + t * 7), p: V3 = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; return s ? { p: e(p, s * g * 0.98, t * alto), n: [n[0] * s, 0.15, n[2] * s] } : { p: e(p, (t - 0.5) * ancho, alto), n: ARRIBA }; }));
  });
  /** Caseta de contadores: murete de piedra con puerta clara de chapa y tejadillo a dos aguas. */
  const caseta = (o: P2, u: P2) => {
    const w: P2 = [u[1], -u[0]], g = suelo(...o), c = casa([o[0] - u[0] * 0.6, o[1] - u[1] * 0.6], [o[0] + u[0] * 0.6, o[1] + u[1] * 0.6], g, PIEDRA, NEGRA, TEJA_G);
    void w; const t = (s: number) => 1.65 - Math.abs(s - 0.6) * 0.5;
    c.pared([0, 0], [1.2, 0], t, [{ s: 0.6, w: 0.76, y0: 0.2, y1: 1.2, t: 'g', k: '#d5d7d6' }], [0.6]); c.pared([1.2, 0], [1.2, 0.7], () => 1.35); c.pared([1.2, 0.7], [0, 0.7], t, [], [0.6]); c.pared([0, 0.7], [0, 0], () => 1.35); c.tejado(-0.18, 0.6, 1.38, -0.2, 0.85, 1.8, 0.5);
  };
  return { casa, cerca, verja, seto, caseta };
}

// Losas pardas y grises tomadas con mortero (casas del este), piedra amarilla (oeste) y tablas rojizas.
const PIEDRA: Muro = { mat: 2, c: '#a39d92' }, AMARILLA: Muro = { mat: 2, c: '#c4b594' }, ROJA: Muro = { mat: 44, c: '#94573d' };
const TEJA_A = '#b59f74', TEJA_G = '#9d8c72';

export const SUR_SUSTITUIDAS = ['3092301BG7839S', '3092302BG7839S', '3092303BG7839S', '3092304BG7839S', '3092305BG7839S_part2', '3092305BG7839S_part3', '3092305BG7839S_part4', '3092305BG7839S_part5', '3092305BG7839S_part6', '3092305BG7839S_part7', '3092306BG7839S',
  '2992501BG7829S', '2992502BG7829S_part2', '2992503BG7829S_part2', '2992503BG7829S_part3', '2992503BG7829S_part4', '2992503BG7829S_part5', '2992504BG7829S', '3093101BG7829S_part2', ...BARRIO_SUSTITUIDAS];

export function mallaSur(m: Malla, d: Malla, suelo: Suelo): Segmento[] {
  const segs: Segmento[] = [], T = taller(m, d, suelo, segs);
  const bajo = (p: P2, q: P2) => (suelo(...p) + suelo(...q)) / 2 + 0.08;
  const agua2 = (ac: number, yc: number, pe: number) => (s: number) => yc - Math.abs(s - ac) * pe;

  // Número 1: hastial a la calle, buhardilla al sur y tubo de acero.
  {
    const o: P2 = [25.85, 222.35], r: P2 = [26.4, 233.5], c = T.casa(o, r, bajo(o, r), PIEDRA, NEGRA, TEJA_A), L = c.L, F = 6.95, ac = L / 2, yc = 6.1, pe = 0.68, t = agua2(ac, yc - 0.16, pe);
    c.pared([0, 0], [L, 0], t, [{ s: 2.3, w: 1.3, y0: 1, y1: 2.15, t: 'c' }, { s: 5.0, w: 0.8, y0: 1, y1: 2.2, t: 'c' }, { s: 6.6, w: 1.15, y0: 3.05, y1: 4.25, t: 'c' }, { s: L - 0.8, w: 0.9, y1: 2.05, t: 'p' }], [ac]);
    c.pared([L, 0], [L, F], () => t(L), [{ s: 4.2, w: 1.1, y0: 0.95, y1: 1.95, t: 'c' }]); c.pared([L, F], [0, F], t, [], [ac]); c.pared([0, F], [0, 0], () => t(0));
    c.tejado(-0.5, ac, L + 0.5, -0.45, F + 0.35, yc, pe);
    c.buhardilla(ac, yc, pe, ac + 3.0, 4.0); c.buhardilla(ac, yc, pe, ac - 3.0, 2.4); c.buhardilla(ac, yc, pe, ac - 3.0, 5.6);
    c.tubo(L - 1.3, 6.2, 2.6, 6.4);
    // Cuerpo bajo de atrás: sale en el Catastro y en la foto aérea, sin foto de sus paredes.
    c.pared([7.9, F], [7.9, F + 2.1], (s) => 2.6 - s * 0.2); c.pared([7.9, F + 2.1], [2.7, F + 2.1], () => 2.18); c.pared([2.7, F + 2.1], [2.7, F], (s) => 2.18 + s * 0.2); c.faldon([[8.1, F + 2.35, 2.28], [2.5, F + 2.35, 2.28], [2.5, F, 2.75], [8.1, F, 2.75]].map((q) => q as V3));
    T.cerca([[24.35, 219.6], [25.02, 232.35]], '#a39272', [0.3, 0.58, 0.86], 0.98); T.verja([25.02, 232.35], [25.08, 233.55], 1, 1); T.cerca([[25.08, 233.55], [25.2, 236.2]], '#a39272', [0.3, 0.58, 0.86], 0.98);
    T.caseta([25.9, 236.5], [0.03, 1]);
  }
  // Número 3: puerta con tejadillo, dos buhardillas al sur y leñera bajo el faldón.
  {
    const o: P2 = [26.75, 240.8], r: P2 = [27.2, 250.4], c = T.casa(o, r, bajo(o, r), PIEDRA, NEGRA, TEJA_A), L = c.L, F = 9.65, ac = L / 2, yc = 6.2, pe = 0.78, t = agua2(ac, yc - 0.17, pe);
    c.pared([0, 0], [L, 0], t, [{ s: 3.9, w: 1.35, y0: 3.05, y1: 4.35, t: 'c' }, { s: 4.05, w: 0.95, y0: 0.95, y1: 2.2, t: 'c' }, { s: 5.4, w: 0.95, y1: 2.05, t: 'p' }, { s: 8.1, w: 1.35, y0: 0.85, y1: 2.0, t: 'c' }], [ac]);
    c.pared([L, 0], [L, F], () => t(L)); c.pared([L, F], [0, F], t, [], [ac]); c.pared([0, F], [0, 0], () => t(0));
    c.tejado(-0.5, ac, L + 0.45, -0.5, F + 0.35, yc, pe);
    for (const b of [3.7, 7.0]) c.buhardilla(ac, yc, pe, ac + 2.6, b); for (const b of [3.2, 6.9]) c.buhardilla(ac, yc, pe, ac - 2.6, b);
    c.chimenea(ac + 0.3, 8.3, 5.2, 7.0);
    // Tejadillo a dos aguas de la puerta.
    c.faldon([[4.55, 0, 2.42], [4.55, -0.85, 2.42], [5.4, -0.85, 3.02], [5.4, 0, 3.02]]); c.faldon([[6.25, -0.85, 2.42], [6.25, 0, 2.42], [5.4, 0, 3.02], [5.4, -0.85, 3.02]]); for (const a of [4.7, 6.1]) c.viga([a, 0, 1.85], [a, -0.6, 2.35], 0.1);
    // Leñera al sur: faldón más tendido, costado de tablas.
    c.faldon([[L + 1.75, 2.6, 1.75], [L + 1.75, 6.9, 1.75], [L + 0.1, 6.9, 2.5], [L + 0.1, 2.6, 2.5]]); const TB: Muro = { mat: 44, c: NEGRA }; c.pared([L, 2.8], [L + 1.5, 2.8], (s) => 2.35 - s * 0.4, [], [], TB); c.pared([L + 1.5, 6.7], [L, 6.7], (s) => 1.75 + s * 0.4, [], [], TB); c.pilar(L + 1.5, 4.75, 1.72, 0.14);
    c.pared([7.0, F], [7.0, F + 2], (s) => 2.6 - s * 0.2); c.pared([7.0, F + 2], [0, F + 2], () => 2.2); c.pared([0, F + 2], [0, F], (s) => 2.2 + s * 0.2); c.faldon([[7.2, F + 2.25, 2.3], [-0.2, F + 2.25, 2.3], [-0.2, F, 2.75], [7.2, F, 2.75]]);
    T.cerca([[25.35, 239.4], [25.65, 245.4]], '#a39272', [0.3, 0.58, 0.86], 0.98); T.verja([25.65, 245.4], [25.72, 246.7], 1, 1); T.cerca([[25.72, 246.7], [26.15, 254.6]], '#a39272', [0.3, 0.58, 0.86], 0.98);
  }
  // Números 5 y 7, y 9 y 11: dos parejas iguales, cada casa el espejo de la otra.
  for (const [o, r, F, azul, quien] of [[[27.8, 260.9], [28.05, 269.0], 8.75, true, 0], [[28.7, 278.95], [28.95, 286.7], 8.75, false, 1]] as [P2, P2, number, boolean, number][]) {
    const c = T.casa(o, r, bajo(o, r), quien ? { mat: 3, c: '#eceae3' } : PIEDRA, quien ? '#6b4a38' : NEGRA, TEJA_G), L = c.L, ac = L / 2, yc = 6.75, pe = 0.42, t = agua2(ac, yc - 0.16, pe), RE = 3.0, SA = 1.6;
    const v = (s: number, w: number, y0: number, y1: number): H => ({ s, w, y0, y1, t: 'c' });
    c.pared([0, 0], [L, 0], t, [v(1.75, 1.35, 0.85, 2.05), v(L - 1.75, 1.35, 0.85, 2.05), v(1.75, 1.3, 3.25, 4.45), v(L - 1.75, 1.3, 3.25, 4.45), ...(quien ? [v(3.25, 0.45, 1.6, 1.95)] : [])], [ac]);
    c.pared([L, F], [0, F], t, [], [ac]);
    for (const s of [0, 1]) {
      // s = 0, casa del norte (se entra por su izquierda); s = 1, la del sur.
      const A = (a: number) => (s ? L + a : -a), par = (p: P2, q: P2, al: (x: number) => number, hs: H[] = []) => { if (s) c.pared(p, q, al, hs); else { const l = Math.hypot(p[0] - q[0], p[1] - q[1]); c.pared(q, p, (x) => al(l - x), hs.map((h) => ({ ...h, s: l - h.s }))); } };
      const azulP = azul && !s ? '#4f7f9c' : undefined, hE = t(0), hS = hE - SA * pe;
      par([A(0), 0], [A(0), RE], () => hE, [{ s: 2.3, w: 0.85, y1: 2.05, t: 'p', k: azulP }, ...(s && !quien ? [v(2.1, 0.9, 3.15, 4.1)] : [])]);
      par([A(0), RE], [A(SA), RE], (x) => hE - x * pe);
      par([A(SA), RE], [A(SA), F], () => hS, [s ? { s: 1.2, w: 0.8, y0: 2.95, y1: 3.8, t: 'a' } : v(0.9, 0.7, 2.75, 3.8), v(s ? 3.6 : 2.9, 0.8, 1.0, 2.05)]);
      par([A(SA), F], [A(0), F], (x) => hS + x * pe);
      // El faldón baja más sobre el cuerpo que sale; delante, el alero queda recogido.
      const y = (a: number) => yc - (ac + a) * pe, q0 = s ? [-0.45, RE - 0.35] : [RE - 0.35, -0.45], q1 = s ? [RE - 0.35, F + 0.35] : [F + 0.35, RE - 0.35], x0 = [ac, q0[1], yc] as V3, x1 = [ac, q0[0], yc] as V3;
      c.faldon([[A(0.45), q0[0], y(0.45)], [A(0.45), q0[1], y(0.45)], x0, x1], s ? [true, false, false, true] : [true, true, false, false]);
      c.faldon([[A(SA + 0.45), q1[0], y(SA + 0.45)], [A(SA + 0.45), q1[1], y(SA + 0.45)], [ac, q1[1], yc], [ac, q1[0], yc]]);
      // Porche de la entrada: tejadillo a un agua sobre un pie derecho.
      const f0 = s ? [1.1, RE] : [RE, 1.1]; c.faldon([[A(SA + 0.15), f0[0], 2.4], [A(SA + 0.15), f0[1], 2.4], [A(0), f0[1], 2.95], [A(0), f0[0], 2.95]]); c.pilar(A(SA - 0.05), 1.3, 2.35, 0.2); c.viga([A(SA - 0.05), 1.2, 2.3], [A(SA - 0.05), RE, 2.3]);
      c.chimenea(ac + (s ? 0.35 : -0.35), s ? 1.6 : 7.4, 6.0, 7.55);
    }
    c.cumbre(ac, -0.45, F + 0.35, yc);
    // Cuerpo bajo de atrás (leñera), abierto por el costado en la foto del número 11.
    const a0 = quien ? -SA : L / 2, a1 = L + SA, b1 = F + 2; c.faldon([[a1 + 0.2, b1 + 0.2, 2.0], [a0, b1 + 0.2, 2.0], [a0, F, 2.75], [a1 + 0.2, F, 2.75]]); c.pared([a1, b1], [a0, b1], () => 1.85); c.pared([a0, b1], [a0, F], (s) => 1.85 + s * 0.34); c.pilar(a1 - 0.1, b1 - 0.1, 1.9, 0.14);
    // Cercas y verjas del frente.
    const X = (z: number) => 26.2 + (z - 255.5) * 0.0497, l = (z: number): P2 => [X(z), z], CL = '#b3a685', fi = [0.3, 0.58, 0.86];
    if (!quien) { T.cerca([l(261.2), l(264.9)], CL, fi, 0.98); T.cerca([l(265.1), l(269.0)], CL, fi, 0.98); T.verja(l(269.0), l(272.4), 0.95, 2); T.caseta([X(273) + 0.35, 273.1], [0.05, 1]); T.verja(l(274.4), l(277.5), 0.95, 2); }
    else { T.cerca([l(277.6), l(282.8)], CL, fi, 0.98); T.cerca([l(283), l(287.0)], CL, fi, 0.98); T.verja(l(287.0), l(289.6), 0.95, 2); T.cerca([l(289.6), l(292.3), [35.5, 291], [43, 289.6]], CL, fi, 0.98); }
  }
  // Número 6: casa de tablas rojizas con garaje, y porche a dos aguas sobre dos pies derechos.
  {
    const o: P2 = [8.7, 229.4], r: P2 = [8.2, 218.3], Y = suelo(9.6, 227.6) + 0.05, c = T.casa(o, r, Y, ROJA, '#64402f', TEJA_A), L = c.L, F = 5.2, ac = 7.2, yc = 5.0, pe = 0.39, t = agua2(ac, yc - 0.16, pe), k = '#8a5038';
    c.pared([0, 0], [L, 0], t, [{ s: 1.65, w: 2.55, y1: 2.0, t: 'g', k }, { s: 5.55, w: 1.4, y0: 1.1, y1: 2.25, t: 'c', k }, { s: 7.95, w: 0.8, y1: 2.1, t: 'p', k: '#a8705c' }, { s: 9.95, w: 1.0, y0: 0.9, y1: 2.1, t: 'c', k }, { s: 6.3, w: 1.0, y0: 3.15, y1: 4.05, t: 'c', k }, { s: 7.75, w: 0.7, y0: 3.2, y1: 3.95, t: 'c', k }], [ac]);
    c.pared([L, 0], [L, F], () => t(L)); c.pared([L, F], [0, F], t, [], [ac]); c.pared([0, F], [0, 0], () => t(0));
    c.tejado(-0.5, ac, L + 0.45, -0.6, F + 0.5, yc, pe);
    const a0 = 7.05, a1 = L + 0.1, am = (a0 + a1) / 2; c.tejado(a0 - 0.35, am, a1 + 0.35, -2.5, 0.0, 3.35, 0.42);
    for (const a of [a0, a1]) { c.pilar(a, -2.05, 2.3); c.viga([a, 0, 2.38], [a, -2.2, 2.38]); c.viga([a, -2.05, 1.7], [a + (a < am ? 0.6 : -0.6), -2.05, 2.36], 0.1); } c.viga([a0, -2.05, 2.38], [a1, -2.05, 2.38]);
    T.seto([[13.75, 216.8], [12.35, 229.3]], 0.9, 1.6, ['#3f5230', '#54693a', '#33452a']); T.seto([[12.5, 233.2], [12.65, 236.4]], 0.9, 1.5, ['#46582f', '#5a6c38', '#374a2a']);
  }
  // Número 8: piedra amarilla, contraventana ancha y porche al sur.
  {
    const o: P2 = [10.6, 246.95], r: P2 = [10.2, 239.5], Y = bajo([10.9, 247], [10.5, 239.5]), M = '#5f4a3a', c = T.casa(o, r, Y, AMARILLA, M, TEJA_G), L = c.L, F = 6.75, ac = 3.75, yc = 3.95, pe = 0.29, t = agua2(ac, yc - 0.16, pe);
    c.pared([0, 0], [L, 0], t, [{ s: 3.75, w: 1.8, y0: 0.95, y1: 2.3, t: 'c', k: '#6a5340' }], [ac]);
    c.pared([L, 0], [L, 2.85], () => t(L), [{ s: 1.2, w: 0.75, y0: 0.9, y1: 2.15, t: 'c' }]); c.pared([L, 2.85], [L + 2.45, 2.85], (s) => t(L + s), [{ s: 1.35, w: 1.2, y0: 0.7, y1: 1.7, t: 'v', k: M }]);
    c.pared([L + 2.45, 2.85], [L + 2.45, F], () => t(L + 2.45)); c.pared([L + 2.45, F], [-1.5, F], (s) => t(L + 2.45 - s), [], [L + 2.45 - ac]); c.pared([-1.5, F], [-1.5, 2.9], () => t(-1.5)); c.pared([-1.5, 2.9], [0, 2.9], (s) => t(-1.5 + s)); c.pared([0, 2.9], [0, 0], () => t(0));
    c.faldon([[-2, F + 0.4, yc - (ac + 2) * pe], [-2, -0.5, yc - (ac + 2) * pe], [ac, -0.5, yc], [ac, F + 0.4, yc]]);
    c.faldon([[L + 0.4, -0.5, yc - (L + 0.4 - ac) * pe], [L + 0.4, 2.4, yc - (L + 0.4 - ac) * pe], [ac, 2.4, yc], [ac, -0.5, yc]], [true, false, false, true]);
    c.faldon([[L + 2.9, 2.4, yc - (L + 2.9 - ac) * pe], [L + 2.9, F + 0.4, yc - (L + 2.9 - ac) * pe], [ac, F + 0.4, yc], [ac, 2.4, yc]]);
    c.cumbre(ac, -0.5, F + 0.4, yc); c.pilar(-1.6, -0.1, 2.05); c.viga([-1.6, -0.3, 2.12], [-1.6, 2.9, 2.12]); c.tubo(5.6, 2.6, 3.2, 5.7, '#5d4a40');
    T.seto([[12.75, 237.2], [13.4, 246.2]], 1.0, 1.35, ['#3b4a2c', '#4d5e35', '#2f3d25']); T.seto([[13.4, 246.2], [13.9, 254.3]], 1.0, 1.45, ['#2f3f2a', '#435434', '#26331f']);
  }
  // Número 10: piedra, garaje de tablas y gran porche de madera a dos aguas con barandilla.
  {
    const o: P2 = [9.0, 269.05], r: P2 = [8.4, 257.6], Y = bajo([9.4, 269], [8.9, 257.6]), M = '#6f5240', c = T.casa(o, r, Y, { mat: 2, c: '#9b958a' }, M, TEJA_A), L = c.L, F = 5.8, ac = 7.9, yc = 5.55, pe = 0.43, t = agua2(ac, yc - 0.16, pe), k = '#8a6145';
    c.pared([0, 0], [L, 0], t, [{ s: 1.75, w: 2.4, y1: 2.0, t: 'g', k: '#7f4c3a' }, { s: 6.1, w: 0.95, y0: 0.9, y1: 2.1, t: 'c', k }, { s: 9.05, w: 0.85, y1: 2.1, t: 'p', k }, { s: 10.35, w: 1.0, y0: 0.85, y1: 2.1, t: 'c', k }, { s: 7.0, w: 0.75, y0: 3.35, y1: 4.15, t: 'c', k: '#5f4636' }], [ac]);
    c.pared([L, 0], [L, F], () => t(L), [{ s: 2.0, w: 0.9, y0: 0.9, y1: 2.0, t: 'c', k: '#5f4636' }]); c.pared([L, F], [0, F], t, [], [ac]); c.pared([0, F], [0, 0], () => t(0));
    c.tejado(-0.5, ac, L + 0.45, -0.55, F + 0.4, yc, pe); for (const b of [1.9, 4.6]) c.buhardilla(ac, yc, pe, ac + 1.9, b);
    const a0 = 7.2, a1 = L + 0.05, am = (a0 + a1) / 2; c.tejado(a0 - 0.75, am, a1 + 0.75, -2.7, 0, 4.4, 0.62);
    for (const a of [a0, a1]) { c.pilar(a, -2.0, 2.75, 0.24); c.viga([a, 0, 2.8], [a, -2.5, 2.8], 0.2); c.viga([a, -2, 1.95], [a + (a < am ? 0.8 : -0.8), -2, 2.75], 0.15); } c.viga([a0, -2, 2.8], [a1, -2, 2.8], 0.2); c.viga([am, -2, 2.8], [am, -2, 4.2], 0.15);
    // Losa del porche a ras de la puerta y barandilla de forja.
    const s0 = c.xz(am, -1.05); m.con(MAT.losa, () => prisma(m, s0[0], s0[1], c.u[0], c.u[1], a1 - a0 + 0.3, 2.1, Math.min(suelo(...s0), Y) - 0.7, Math.max(Y, suelo(...s0)) + 0.06, '#8f897c')); T.verja(c.xz(a0 + 0.15, -2.0), c.xz(a1 - 0.15, -2.0), 0.95, 1);
    // Jardineras de obra blanca al pie de la fachada y coníferas enanas delante del porche.
    for (const [a, l] of [[2.4, 1.0], [5.2, 0.8]] as P2[]) maceta(m, d, c.xz(a, -0.4), c.u, l, suelo, a);
    m.con(MAT.hoja, () => { for (let i = 0; i < 6; i++) { const q = c.xz(a0 + 0.3 + i * 0.68, -2.75), g = suelo(...q), h = 1.05 + 0.25 * azar(i * 5.1); torno(m, [q[0], g - 0.05, q[1]], [[0.26, 0], [0.3, 0.25], [0.2, h * 0.65], [0.02, h]], 8, '#4f6633'); hojas(d, 90, i * 13, 0.1, ['#5c7539', '#6f8743', '#47602f'], (r, t) => { const f = r * 6.283, R = 0.31 * (1 - t * 0.9); return { p: [q[0] + Math.cos(f) * R, g + t * h, q[1] + Math.sin(f) * R], n: [Math.cos(f), 0.5, Math.sin(f)] }; }); } });
    T.cerca([[14.05, 255.2], [15.35, 273.6]], '#8b7a5e', [0.42, 0.85], 1.02);
  }
  // Número 12: hastial de piedra clara, garaje de tablas retranqueado y verja de dos hojas.
  {
    const o: P2 = [14.2, 289.8], r: P2 = [13.8, 280.9], Y = bajo([14.5, 289.8], [14.2, 281]), M = '#705443', c = T.casa(o, r, Y, { mat: 2, c: '#a49f94' }, M, TEJA_G), L = c.L, F = 7.8, ac = 5.4, yc = 4.05, pe = 0.29, t = agua2(ac, yc - 0.16, pe), k = '#8a6248', E = L + 3;
    c.pared([0, 0], [L, 0], t, [{ s: 5.6, w: 1.6, y0: 0.85, y1: 2.15, t: 'c', k, din: '#cbbda0' }], [ac]);
    c.pared([L, 0], [L, 1.95], () => t(L), [{ s: 0.95, w: 1.0, y0: 0.85, y1: 2.1, t: 'c', k: '#5f4434' }]); c.pared([L, 1.95], [E, 1.95], (s) => t(L + s), [{ s: 1.2, w: 1.95, y1: 1.95, t: 'g', k: '#5c4233' }, { s: 2.6, w: 0.7, y1: 1.95, t: 'p', k }]);
    c.pared([E, 1.95], [E, F], () => t(E)); c.pared([E, F], [-1.2, F], (s) => t(E - s), [], [E - ac]); c.pared([-1.2, F], [-1.2, 3.65], () => t(-1.2)); c.pared([-1.2, 3.65], [0, 3.65], (s) => t(-1.2 + s)); c.pared([0, 3.65], [0, 0], () => t(0));
    c.faldon([[-1.6, F + 0.4, yc - (ac + 1.6) * pe], [-1.6, -0.5, yc - (ac + 1.6) * pe], [ac, -0.5, yc], [ac, F + 0.4, yc]]);
    c.faldon([[L + 0.4, -0.5, yc - (L + 0.4 - ac) * pe], [L + 0.4, 1.5, yc - (L + 0.4 - ac) * pe], [ac, 1.5, yc], [ac, -0.5, yc]], [true, false, false, true]);
    c.faldon([[E + 0.4, 1.5, yc - (E + 0.4 - ac) * pe], [E + 0.4, F + 0.4, yc - (E + 0.4 - ac) * pe], [ac, F + 0.4, yc], [ac, 1.5, yc]]);
    c.cumbre(ac, -0.5, F + 0.4, yc); c.tubo(7.2, 3.2, 3.3, 4.6);
    maceta(m, d, c.xz(1.6, -0.45), c.u, 1.1, suelo, 77);
    const CL = '#c3a067', fi = [0.28, 0.58, 0.88]; T.cerca([[15.6, 276.2], [15.85, 279.3]], CL, fi, 1.0); T.verja([15.85, 279.3], [16.1, 283.3], 1.05, 2, '#4b4d50'); T.cerca([[16.1, 283.3], [16.95, 294.4]], CL, fi, 1.0);
  }
  piscina(m, suelo);
  return [...segs, ...mallaBarrio(m, d, suelo)];
}

/** Piscina municipal: vaso de adultos e infantil, con el borde a ras de la playa de losa. Contorno de la foto aérea. */
function piscina(m: Malla, suelo: Suelo) {
  const Y = Math.max(suelo(-11, 173.5), suelo(-2, 173.5), suelo(-8.5, 186), suelo(0, 183.5), suelo(-5, 192)) + 0.06, vaso = (c: P2, u: P2, l: number, a: number, b: number) => {
    const v: P2 = [-u[1], u[0]], p = (s: number, t: number, y: number): V3 => [c[0] + u[0] * s + v[0] * t, Y + y, c[1] + u[1] * s + v[1] * t], q = (h: number, k: number, y: number) => ([[-h, -k], [h, -k], [h, k], [-h, k]] as P2[]).map(([s, t]) => p(s, t, y));
    const I = q(l / 2, a / 2, 0), W = q(l / 2, a / 2, -0.12), E = q(l / 2 + b, a / 2 + b, 0), B = q(l / 2 + b, a / 2 + b, -2.2);
    m.con(MAT.agua, () => m.quad(W[0], W[1], W[2], W[3], '#58b4cf', ARRIBA));
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n: V3 = [E[i][0] + E[j][0] - 2 * c[0], 0, E[i][2] + E[j][2] - 2 * c[1]]; m.con(MAT.losa, () => m.quad(I[i], I[j], E[j], E[i], '#cfc6b4', ARRIBA)); m.con(MAT.enfoscado, () => { m.quad(I[i], I[j], W[j], W[i], '#d9e6e8', [-n[0], 0, -n[2]]); m.quad(E[i], E[j], B[j], B[i], '#b9b0a0', n); }); }
  };
  vaso([-6, 178.8], [0.3, 0.954], 12, 6.1, 1.7);
  vaso([-3.2, 191.6], [0.958, -0.287], 4.2, 3.4, 1.1);
}

/** Jardinera de hormigón blanco con repisa, tierra y mata baja. */
export function maceta(m: Malla, d: Malla, [x, z]: P2, u: P2, l: number, suelo: Suelo, sem: number, flor?: string, y = suelo(x, z)) {
  m.con(MAT.hormigon, () => { prisma(m, x, z, u[0], u[1], l * 0.9, 0.3, y - 0.05, y + 0.26, '#d9d6cd'); prisma(m, x, z, u[0], u[1], l, 0.38, y + 0.26, y + 0.34, '#e2dfd7'); });
  m.con(MAT.tierra, () => prisma(m, x, z, u[0], u[1], l * 0.86, 0.26, y + 0.33, y + 0.345, '#5b4838'));
  d.con(MAT.hoja, () => hojas(d, Math.round(l * 110), sem * 9, 0.09, flor ? ['#55703a', flor, flor] : ['#55703a', '#6a8445', '#475f31'], (a, b) => ({ p: [x + u[0] * (a - 0.5) * l * 0.85 - u[1] * (b - 0.5) * 0.26, y + 0.34 + 0.16 * azar(a * 53 + b), z + u[1] * (a - 0.5) * l * 0.85 + u[0] * (b - 0.5) * 0.26], n: [u[1] * (b - 0.5), 1, -u[0] * (b - 0.5)] })));
}

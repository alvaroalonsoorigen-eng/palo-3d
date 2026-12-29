/** Pórtico de San Martín de Palo, con su portada, sus bancos y el cuerpo de piedra que asoma tras el arco norte.
 *  Medidas: rayos desde la cámara resuelta de la foto libre de 2010, contrastados con la planta del Catastro; colores y desconchados, foto del Catastro de 2015.
 *  Puerta de 1804: foto de detalle de la ficha SIPCA 1-INM-HUE-003-168-003; el eje de la puerta sale de la planta de esa ficha.
 *  SIN FOTO: la cara norte por fuera (se deja sin pilastras), la mitad norte de la portada (se repite la del sur). Techo liso con rosetón: foto de septiembre de 2021. */
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { al, ARRIBA, arco, cuadro, obra, type P2, Plano, TABLON, tono } from '../obra';
import { CAL, faldon, lima, TEJA_B, TEJAS, Y0 } from './iglesia';

const AMARILLO = '#e0cda9', ROJO = '#a88482', FILO = '#94706f', PELADO = '#c4b7a3', PELADO_B = '#aea08c', MADERA = '#59413a', LILA = '#b3a6a4', PIEDRA_G = '#a39c8c', BANCO = '#a7a8a6';

export function mallaPorticoIglesia(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [], O = obra(m, d), xz = (v: V3): P2 => [v[0], v[2]], pl = (a: P2, b: P2) => new Plano(a, b, 0, Math.min(suelo(...a), suelo(...b)));
  const choca = (...r: P2[]) => r.forEach((p, k) => { const q = r[(k + 1) % r.length]; seg.push([p[0], p[1], q[0], q[1]]); });
  const xE = -103.1, zS = 24, zN = 18.45, xO = -106.85, G = 0.5, YI = 23.8, YB = 25.43, YC = 28.05, YK = 28.24, YT = 25.4;
  const S = pl([xO, zS], [xE, zS]), E = pl([xE, zS], [xE, zN]), N = pl([xE, zN], [xO, zN]), W = pl([xO, zS], [xO, zN]);
  const cE = zS - 21.24, cS = -105.15 - xO, cN = xE + 105.15, oc = arco(cE, 27.68, 0.53, 0, Math.PI * 2, 32).slice(0, 32);
  const cabeza = (s: number, a: number, b: number, n = 28): P2[] => Array.from({ length: n + 1 }, (_, k): P2 => { const t = (Math.PI * k) / n; return [s + Math.cos(t) * a, YI + Math.sin(t) * b]; });
  /** Revoco caído al pie: franja de borde roto, en tiras que comparten vértice. */
  const pelado = (P: Plano, s0: number, s1: number, h0: number, alto: number, amp: number, v: number, sem: number, c = PELADO) => m.con(MAT.enfoscado, () => {
    const n = Math.max(3, Math.round((s1 - s0) / 0.035)), L = s1 - s0, on = (x: number, q: number) => { const k = Math.floor(x), f = x - k, g = f * f * (3 - 2 * f); return (al(k * 3.7 + q) * (1 - g) + al((k + 1) * 3.7 + q) * g - 0.5) * 2; }, s = (k: number) => s0 + (L * k) / n;
    const t = (k: number) => { const x = s(k); return Math.max(h0 + 0.02, alto + amp * (0.62 * on(x * 5.5, sem) + 0.3 * on(x * 15, sem + 4) + 0.12 * on(x * 41, sem + 9))); };
    for (let k = 0; k < n; k++) { const c2 = tono(c, 0.5 + 0.5 * on(s(k) * 6, sem + 2), 0.05); m.quad(P.en(s(k), h0, v), P.en(s(k + 1), h0, v), P.en(s(k + 1), t(k + 1), v), P.en(s(k), t(k), v), c2, P.n); }
  });

  // ==================== muros y arcos ====================
  const pared = (P: Plano, s: number, a: number, mas: P2[][], sem: number, rincon: [number, number]) => {
    const b = 0.99, q: P2[] = [[s - a, Y0 - 0.3], [s + a, Y0 - 0.3], ...cabeza(s, a, b)];
    O.comun(P, 3, cuadro(0, P.L, Y0 - 0.6, 28.7), [q, ...mas], LILA);
    const I = pl(xz(P.en(P.L, 0, -G)), xz(P.en(0, 0, -G))); O.comun(I, 3, cuadro(0, P.L, Y0 - 0.3, YT), [q.map(([x, y]): P2 => [P.L - x, y])], LILA);
    m.con(MAT.enfoscado, () => {
      // Intradós encalado con filete granate en los dos bordes.
      const cu = cabeza(s, a, b, 32), rev = [...cu].reverse(); for (let k = 0; k < 32; k++) { const [p, r] = [cu[k], cu[k + 1]], f = ([x, y]: P2, q: number): P2 => [s + (x - s) * q, YI + (y - YI) * q], n = P.dir(s - p[0], YI - p[1], 0), tira = (v0: number, v1: number, q: number, c: string) => m.quad(P.en(...f(p, q), v0), P.en(...f(r, q), v0), P.en(...f(r, q), v1), P.en(...f(p, q), v1), c, n); tira(0.004, -G - 0.004, 1, CAL); tira(0.022, -0.03, 0.995, FILO); tira(-G + 0.03, -G - 0.006, 0.995, FILO); }
      // Rosca de tres fajas, cada una un poco más saliente.
      P.moldura(m, rev, [[0, 0.004], [0.03, 0.004], [0.03, 0.09], [0.05, 0.1], [0.05, 0.18], [0.075, 0.2], [0.085, 0.235], [0.075, 0.27], [0, 0.285]], AMARILLO, { suave: true });
      P.moldura(m, rev, [[0.004, 0.283], [0.01, 0.285], [0.004, 0.302]], FILO, { suave: true });
      for (const g of [1, -1]) {
        const x = s - g * a, lim = g > 0 ? Math.max(0.005, x - 0.33) : Math.min(P.L - 0.005, x + 0.33);
        m.quad(P.en(x + g * 0.006, Y0 - 0.3, 0), P.en(x + g * 0.006, Y0 - 0.3, -G), P.en(x + g * 0.006, YI - 0.2, -G), P.en(x + g * 0.006, YI - 0.2, 0), LILA, P.dir(g, 0, 0));
        // Imposta: faja lisa y bocel, que da la vuelta por la jamba.
        const pieza = (v: number, h0: number, h1: number, bi: number, c = AMARILLO) => P.caja(m, Math.min(x + g * v, lim), Math.max(x + g * v, lim), h0, h1, -G, v, c, bi);
        const rin = rincon[g > 0 ? 0 : 1], u0 = P.L - Math.max(rin, x + g * 0.085), u1 = P.L - Math.min(rin, x + g * 0.085);
        if ((x - rin) * g > 0.02) for (const [v, h0, h1, bi, c] of [[0.012, YI - 0.265, YI - 0.25, 0, FILO], [0.03, YI - 0.25, YI - 0.11, 0.004, AMARILLO], [0.055, YI - 0.11, YI - 0.075, 0.012, AMARILLO], [0.085, YI - 0.075, YI - 0.005, 0.025, AMARILLO]] as [number, number, number, number, string][]) I.caja(m, u0, u1, h0, h1, 0, v, c, bi);
        pieza(0.03, YI - 0.25, YI - 0.11, 0.004); pieza(0.055, YI - 0.11, YI - 0.075, 0.012); pieza(0.085, YI - 0.075, YI - 0.005, 0.025); pieza(0.012, YI - 0.265, YI - 0.25, 0, FILO);
        // Jamba desconchada por la cara y por el canto.
        const J = g > 0 ? pl(xz(P.en(x + 0.008, 0, 0)), xz(P.en(x + 0.008, 0, -G))) : pl(xz(P.en(x - 0.008, 0, -G)), xz(P.en(x - 0.008, 0, 0)));
        pelado(J, 0, G, Y0 - 0.1, (P === E && g < 0 ? 22.18 : 22.42) + 0.2 * al(sem + g), 0.24, 0.002, sem + g * 2);
        pelado(P, Math.min(x, lim), Math.max(x, lim), Y0 - 0.1, (P === E && g < 0 ? 22.22 : 22.5) + 0.3 * al(sem * 3 + g), 0.26, 0.006, sem + g * 5);
      }
    });
  };
  pared(S, cS, 1.09, [], 1.3, [0, S.L - G]); pared(E, cE, 1.74, [oc], 4.1, [G, E.L - G]); pared(N, cN, 1.09, [], 7.7, [G, N.L]);

  // ==================== pilastras ====================
  // Amarillas abajo, con pedestal; rojizas de siete estrías arriba, sobre basa de dos boceles.
  const pil = (P: Plano, a: number, b: number, ra: number, rb: number, sem: number, roto: boolean) => {
    m.con(MAT.enfoscado, () => {
      P.caja(m, a, b, Y0 - 0.1, YB + 0.01, 0, 0.055, AMARILLO, 0.006); for (const s of [a - 0.014, b]) P.rect(m, s, s + 0.014, 22.9, YB, 0.005, FILO);
      P.caja(m, ra - 0.02, rb + 0.02, 25.91, YC - 0.02, 0, 0.022, ROJO, 0.003);
      P.caja(m, ra - 0.09, rb + 0.09, YB + 0.3, YB + 0.37, 0, 0.1, ROJO, 0.008); P.caja(m, ra - 0.08, rb + 0.08, YB + 0.37, YB + 0.41, 0, 0.09, ROJO, 0.018); P.caja(m, ra - 0.045, rb + 0.045, YB + 0.41, YB + 0.48, 0, 0.065, ROJO, 0.022);
    });
    d.con(MAT.enfoscado, () => { const n = 7, p = (rb - ra) / n; for (let k = 0; k < n; k++) P.caja(d, ra + p * (k + 0.2), ra + p * (k + 0.8), 25.95, YC - 0.05, 0.02, 0.036, ROJO, 0.006); });
    pelado(P, a, b, Y0, 22.85, 0.26, 0.058, sem); pelado(P, a, b, Y0, 22.5, 0.1, 0.0605, sem + 3, PELADO_B);
    // Juntas del sillar que asoma bajo el revoco.
    d.con(MAT.liso, () => { P.rect(d, a, b, 22.366, 22.374, 0.062, '#8b7c66'); P.rect(d, a, b, 22.7, 22.707, 0.062, '#94866f'); });
    m.con(MAT.enfoscado, () => { const c = tono('#a99aa6', al(sem), 0.05); P.caja(m, a - 0.03, b + 0.05, Y0 - 0.15, 22.24, 0, 0.17, c, 0.02); P.caja(m, a - 0.015, b + 0.035, 22.235, 22.285, 0, 0.15, '#c9bcc4', 0.03); });
    if (roto) m.con(MAT.enfoscado, () => { P.caja(m, b - 0.17, b + 0.052, 22.05, 22.29, 0.1, 0.176, '#7a6f60', 0.05); });
  };
  pil(S, S.L - 0.61, S.L - 0.18, S.L - 0.53, S.L - 0.21, 2.2, true); pil(E, 0.28, 0.71, 0.31, 0.63, 5.4, false); pil(E, E.L - 0.5, E.L - 0.08, E.L - 0.44, E.L - 0.12, 8.6, false);

  // ==================== bandas, cornisa y escocia ====================
  const PA: [Plano, number, number][] = [[S, 0, 1], [E, 1, 1], [N, 1, 0]], corrida = (h: number, pf: P2[], c: string) => m.con(MAT.enfoscado, () => { for (const [P, a, b] of PA) P.moldura(m, [[0, h], [P.L, h]], pf, c, { esq0: a, esq1: b }); });
  const BANDA: P2[] = [[0, 0], [0.03, 0], [0.03, 0.13], [0.05, 0.15], [0.055, 0.19], [0.09, 0.215], [0.115, 0.25], [0.125, 0.29], [0, 0.31]], CORNISA: P2[] = [[0, 0], [0.03, 0.005], [0.03, 0.07], [0.055, 0.09], [0.07, 0.13], [0.085, 0.17], [0, 0.195]];
  const resalto = (P: Plano, a: number, b: number, h: number, pf: P2[], v: number) => m.con(MAT.enfoscado, () => P.moldura(m, [[a, h], [b, h]], pf.map(([x, y]): P2 => [x ? x + v : 0, y]), AMARILLO, { tapas: true }));
  corrida(YB, BANDA, AMARILLO); corrida(YC, CORNISA, AMARILLO); corrida(YC - 0.028, [[0, 0], [0.012, 0], [0.012, 0.03]], FILO); corrida(YB - 0.016, [[0, 0], [0.008, 0], [0.008, 0.018]], FILO);
  for (const [P, a, b] of [[S, S.L - 0.72, S.L - 0.2], [E, 0.22, 0.8], [E, E.L - 0.6, E.L - 0.06]] as [Plano, number, number][]) resalto(P, a, b, YB, BANDA, 0.045);
  for (const [P, a, b] of [[S, S.L - 0.57, S.L - 0.19], [E, 0.27, 0.67], [E, E.L - 0.48, E.L - 0.1]] as [Plano, number, number][]) resalto(P, a, b, YC, CORNISA, 0.03);
  const COVE: P2[] = [[0.02, 0], [0.028, 0.05], [0.055, 0.11], [0.1, 0.17], [0.165, 0.22], [0.245, 0.25], [0.275, 0.255], [0.285, 0.27], [0.31, 0.285], [0.325, 0.38]];
  corrida(YK, COVE, '#e9e4da');
  // Escocia caída: junto a la torre y encima del óculo.
  const cov = (t: number): P2 => { const x = Math.max(0, Math.min(5.999, t * 6)), k = Math.floor(x), f = x - k; return [COVE[k][0] + (COVE[k + 1][0] - COVE[k][0]) * f + 0.006, YK + COVE[k][1] + (COVE[k + 1][1] - COVE[k][1]) * f]; };
  m.con(MAT.enfoscado, () => { for (const [P, a, b, sem, bajo, sube] of [[S, 0.02, 1.0, 1, 0, 0.75], [S, 1.2, 1.8, 5, 0.25, 0.5], [E, cE - 0.95, cE - 0.3, 9, 0.35, 0.6], [E, cE - 0.42, cE + 0.5, 12, 0, 1]] as [Plano, number, number, number, number, number][]) {
    const n = 26, on = (x: number, q: number) => { const k = Math.floor(x), f = x - k; return al(k * 3.7 + q) * (1 - f) + al((k + 1) * 3.7 + q) * f; }, e = (k: number) => Math.max(0, Math.sin((Math.PI * k) / n)) ** 0.6, lo = (k: number) => bajo + (1 - e(k)) * sube * 0.5 + 0.12 * on(k * 0.8, sem), hi = (k: number) => Math.max(lo(k), bajo + sube * e(k) * (0.45 + 0.55 * on(k * 0.45, sem + 3)));
    for (let k = 0; k < n; k++) for (let i = 0; i < 4; i++) { const q = (c: number, f: number): V3 => { const l = lo(c), [v, h] = cov(l + (hi(c) - l) * f); return P.en(a + ((b - a) * c) / n, h, v); }, w = (k + 0.5) / n; m.quad(q(k, i / 4), q(k + 1, i / 4), q(k + 1, (i + 1) / 4), q(k, (i + 1) / 4), tono(P === E ? '#a98268' : '#bda086', on(w * 9, sem), 0.12), P.dir(0, -0.6, 1)); }
  } });

  // ==================== óculo ====================
  m.con(MAT.enfoscado, () => { const r = [...oc].reverse(); E.derrame(m, oc, 0, -0.3, '#efece4'); E.fondo(m, oc, -0.3, '#dfe4e0'); E.moldura(m, r, [[0, -0.004], [0.1, -0.004], [0.115, 0.03], [0.105, 0.07], [0.085, 0.095], [0, 0.1]], AMARILLO, { cerrado: true, suave: true }); E.moldura(m, r, [[0, 0.095], [0.06, 0.097], [0.05, 0.125], [0, 0.13]], FILO, { cerrado: true, suave: true }); });
  // Veteado gris del fondo, como se ve en la foto.
  d.con(MAT.liso, () => { for (let k = 0; k < 9; k++) { let s = cE - 0.36 + 0.72 * al(k * 3.1), h = 27.3 + 0.72 * al(k * 5.3); for (let i = 0; i < 4; i++) { const a = 0.9 + 1.6 * (al(k * 2.3 + i * 1.7) - 0.3), s1 = s + Math.cos(a) * 0.12, h1 = h + Math.sin(a) * 0.12; if (Math.hypot(s1 - cE, h1 - 27.68) > 0.5 || Math.hypot(s - cE, h - 27.68) > 0.5) break; const w = 0.006; d.quad(E.en(s - w, h, -0.297), E.en(s + w, h, -0.297), E.en(s1 + w, h1, -0.297), E.en(s1 - w, h1, -0.297), '#a9b4ae', E.n); s = s1; h = h1; } } });

  // ==================== interior y portada ====================
  const p0 = 1.9, p1 = 3.62, alto = 24.6, F = 0.03, fr = (P: Plano, a: number, b: number, v: number) => m.con(MAT.enfoscado, () => { P.caja(m, a, b, 24.9, YT, v, v + 0.05, AMARILLO); P.caja(m, a, b, 24.86, 24.9, v, v + 0.02, FILO); });
  O.comun(W, 3, cuadro(G - 0.02, W.L - G + 0.02, Y0 - 0.2, YT), [cuadro(p0, p1, Y0 - 0.1, alto)], LILA, 0, F);
  fr(W, G, W.L - G, F);
  for (const P of [pl([xO, zN + G], [xE - G, zN + G]), pl([xE - G, zS - G], [xO, zS - G]), pl([xE - G, zN + G], [xE - G, zS - G])]) fr(P, 0, P.L, 0);
  m.con(MAT.enfoscado, () => {
    m.quad([xO, YT, zS], [xE, YT, zS], [xE, YT, zN], [xO, YT, zN], CAL, [0, -1, 0]);
    // Cerco encalado del hueco y su derrame.
    W.derrame(m, cuadro(p0, p1, Y0 - 0.1, alto), F, -0.1, '#ece7dc'); for (const [a, b, h0, h1] of [[p0 - 0.15, p0, 22.42, alto + 0.26], [p1, p1 + 0.15, 22.42, alto + 0.26], [p0, p1, alto, alto + 0.26]]) W.caja(m, a, b, h0, h1, F, F + 0.015, '#ece7dc', 0.003);
    for (const a of [p0 - 0.36, p1 + 0.16]) {
      const b = a + 0.2, e = (w: number, h0: number, h1: number, v: number, c: string, bi: number) => W.caja(m, a - w, b + w, h0, h1, F, F + v, c, bi);
      e(0.015, 22.72, 24.44, 0.045, FILO, 0); e(0, 22.72, 24.44, 0.075, AMARILLO, 0.006);
      e(0.02, 24.42, 24.46, 0.1, AMARILLO, 0.01); e(0.05, 24.46, 24.54, 0.13, AMARILLO, 0.025); e(0.085, 24.54, 24.61, 0.165, AMARILLO, 0.015); e(0, 24.61, 24.9, 0.075, AMARILLO, 0.006);
      e(0.03, 22.64, 22.73, 0.11, ROJO, 0.03); e(0.06, 22.57, 22.64, 0.14, ROJO, 0.012); e(0.08, 22.46, 22.57, 0.165, ROJO, 0.045); e(0.05, 22.4, 22.46, 0.13, ROJO, 0.01);
    }
  });
  m.con(MAT.piedra, () => { for (const a of [p0 - 0.4, p1 + 0.12]) W.caja(m, a, a + 0.29, Y0 - 0.1, 22.4, F, F + 0.12, PIEDRA_G, 0.015); W.caja(m, p0 - 0.05, p1 + 0.05, Y0 - 0.1, Y0 + 0.045, -0.1, 0.2, '#9a9284', 0.015); });
  // Rosetón granate pintado en el centro del techo (foto de usuario de septiembre de 2021; tamaño estimado).
  m.con(MAT.enfoscado, () => { const n = 24, c: V3 = [(xO + xE - G) / 2, YT - 0.004, 21.24]; for (let k = 0; k < n; k++) { const q = (i: number): V3 => [c[0] + Math.cos((i * Math.PI * 2) / n) * 0.34, c[1], c[2] + Math.sin((i * Math.PI * 2) / n) * 0.34]; m.tri(c, q(k), q(k + 1), '#6e3a31', [0, -1, 0]); } });
  // Bancos corridos: losa gris de canto redondo sobre murete.
  for (const [a, b] of [[G, p0 - 0.42], [p1 + 0.43, W.L - G]]) { W.con(m, 49, () => W.caja(m, a, b, Y0 - 0.1, 22.24, F, 0.36, PIEDRA_G)); m.con(MAT.hormigon, () => W.caja(m, a, b, 22.24, 22.33, F, 0.42, BANCO, 0.035)); }
  pelado(W, G, p0 - 0.4, 22.33, 22.6, 0.14, F + 0.004, 12); pelado(W, p1 + 0.42, W.L - G, 22.33, 22.55, 0.14, F + 0.004, 15);
  // Dos hojas de tres tablones, con clavos de venera en las juntas, la cruz y la cartela «AÑO:1804» en resalte.
  {
    const c = (p0 + p1) / 2, w = (p1 - p0) / 6, V = -0.055, NEGRO = '#17110e';
    W.con(m, TABLON, () => { m.quad(W.en(p0, Y0, -0.1), W.en(p1, Y0, -0.1), W.en(p1, alto, -0.1), W.en(p0, alto, -0.1), NEGRO, W.n); for (let k = 0; k < 6; k++) W.caja(m, p0 + w * k + 0.002, p0 + w * (k + 1) - (k === 2 ? 0.007 : 0.002), Y0 + 0.05, alto - 0.01, -0.1, V, tono(MADERA, al(k * 3.1), 0.08), 0.003); });
    // Venera: nueve gajos en abanico, alternando cresta y valle.
    const venera = (s: number, h: number, sem: number) => { const n = 9, R = 0.03, g = (al(sem) - 0.5) * 0.5; for (let k = 0; k < n * 2; k++) { const q = (i: number): V3 => { const a = g + (Math.PI * i) / n, b = i % 2 ? 0.86 : 1; return W.en(s + Math.cos(a) * R * b, h + Math.sin(a) * R * b, V + (i % 2 ? 0.002 : 0.006)); }, a = g + (Math.PI * (k + 0.5)) / n; d.tri(q(k), q(k + 1), W.en(s, h - 0.006, V + 0.019), k % 2 ? '#5c544a' : '#71675b', W.dir(Math.cos(a), Math.sin(a), 1.6)); } };
    const x7 = [-3, -2, -1, 0, 1, 2, 3].map((k) => c + k * w * 0.955);
    d.con(MAT.metal, () => { for (let k = 0; k < 9; k++) x7.forEach((s, i) => venera(s, Y0 + 0.22 + k * 0.275, k * 7 + i)); });
    // Trazos en resalte: cordón de sección triangular, medido sobre la foto (1 unidad = 1 píxel; el tablón mide 255).
    const e = w / 255, hR = Y0 + 0.22 + 5 * 0.275, T = (x: number, y: number): P2 => [c + (x - 278) * e, hR - (y - 272) * e];
    const trazo = (q: P2[], g = 5) => { for (let k = 0; k + 1 < q.length; k++) { const [a, b] = [T(...q[k]), T(...q[k + 1])], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / L) * g * e * 0.6, ny = ((b[0] - a[0]) / L) * g * e * 0.6; for (const o of [1, -1]) d.quad(W.en(a[0] + nx * o, a[1] + ny * o, V + 0.0005), W.en(b[0] + nx * o, b[1] + ny * o, V + 0.0005), W.en(b[0], b[1], V + 0.007), W.en(a[0], a[1], V + 0.007), ny * o > 0 || nx * o < 0 ? '#8a7466' : '#38271f', W.dir(nx * o, ny * o, 0.006)); } };
    const ov = (x: number, y: number, a: number, b: number, t0 = 0, t1 = 360, n = 12): P2[] => Array.from({ length: n + 1 }, (_, k): P2 => { const t = ((t0 + ((t1 - t0) * k) / n) * Math.PI) / 180; return [x + Math.cos(t) * a, y + Math.sin(t) * b]; });
    d.con(MAT.liso, () => {
      // Cruz de remates trebolados sobre peana.
      trazo([[410, 330], [410, 238], [378, 238]]); trazo([[423, 330], [423, 238], [455, 238]]); trazo([[378, 222], [407, 222], [407, 212]]); trazo([[455, 222], [426, 222], [426, 212]]);
      trazo(ov(416, 202, 12, 11, 130, 410, 8)); trazo(ov(374, 230, 10, 9, 60, 300, 7)); trazo(ov(459, 230, 10, 9, -120, 120, 7)); trazo([[416, 191], [416, 182]]); trazo([[364, 230], [358, 230]]); trazo([[469, 230], [475, 230]]);
      trazo(ov(416, 346, 21, 17, 180, 360, 8)); trazo([[393, 346], [440, 346]]); trazo([[393, 346], [382, 343], [374, 352]]); trazo([[440, 346], [450, 344], [457, 354]]);
      // Cartela con volutas en los extremos.
      trazo([[122, 390], [652, 390]], 6); trazo([[120, 459], [656, 459]], 7);
      trazo([[122, 390], [122, 402], [112, 414], [101, 420], [112, 432], [120, 446], [120, 459]]); trazo([[652, 390], [654, 404], [664, 416], [678, 420], [666, 432], [657, 446], [656, 459]]);
      trazo([[101, 420], [106, 406], [94, 396], [78, 398], [71, 408], [82, 408]]); trazo([[101, 420], [100, 436], [84, 440], [76, 430]]); trazo([[678, 420], [672, 410], [682, 402], [696, 406], [700, 414]]); trazo([[678, 420], [690, 424], [704, 420], [718, 426]]); trazo([[690, 424], [688, 438], [698, 442]]);
      // Letras: la A no lleva travesaño y la N va inclinada, como en la puerta.
      trazo([[144, 456], [176, 398], [206, 456]], 7); trazo([[228, 456], [246, 398], [268, 456], [290, 398]], 7); trazo([[263, 366], [272, 362], [284, 369], [298, 364]]);
      trazo(ov(346, 424, 22, 23), 7); for (const y of [408, 442]) trazo(ov(390, y, 3, 3, 0, 360, 5), 4); trazo([[414, 406], [422, 398], [422, 456]], 7);
      trazo(ov(487, 412, 14, 14), 7); trazo(ov(487, 440, 17, 15), 7); trazo(ov(546, 424, 19, 24), 7); trazo([[618, 456], [618, 396], [582, 438], [626, 438]], 7);
      // Ojo de la cerradura, en la junta de las dos hojas.
      { const [s, h] = T(276, 190); W.rect(d, s - 0.005, s + 0.005, h - 0.016, h + 0.012, V + 0.002, NEGRO); }
    });
  }

  // ==================== cuerpo de piedra tras el arco norte ====================
  {
    const x = -106.1, z = 16.2, KE = pl([x, zN + 0.02], [x, z]), KN = pl([x, z], [xO - 0.05, z]), top = 28.3;
    for (const P of [KE, KN]) P.con(m, 49, () => P.pano(m, cuadro(0, P.L, Y0 - 1.4, top), [], 0, '#a8a08f'));
    m.con(MAT.piedra, () => m.quad([xO - 0.05, top, zN], [x + 0.03, top, zN], [x + 0.03, top, z - 0.03], [xO - 0.05, top, z - 0.03], '#8d8576', ARRIBA)); choca([xO, zN], [x, zN], [x, z], [xO, z]);
    // Peldaño de piedra del arco norte.
    m.con(MAT.piedra, () => N.caja(m, cN - 1.09, N.L - 0.75, Y0 - 0.2, Y0 + 0.13, -0.12, 0.3, '#b5ab99', 0.02));
  }

  // ==================== tejado ====================
  {
    const v = 0.43, y = 28.64, yr = 29.5, a: V3 = [xO, y, zS + v], b: V3 = [xE + v, y, zS + v], c: V3 = [xE + v, y, zN - v], e: V3 = [xO, y, zN - v], r1: V3 = [xO + 0.02, yr, 21.8], r2: V3 = [xO + 0.02, yr, 20.65];
    faldon(m, d, a, b, r1, r1, TEJAS, TEJA_B, 11); faldon(m, d, b, c, r2, r1, TEJAS, TEJA_B, 12); faldon(m, d, c, e, r2, r2, TEJAS, TEJA_B, 13); lima(m, b, r1); lima(m, c, r2);
    // Mortero bajo la boca de las tejas y remate pardo del alero.
    m.con(MAT.barro, () => { for (const [p, q, n] of [[a, b, [0, 0, 1]], [b, c, [1, 0, 0]], [c, e, [0, 0, -1]]] as [V3, V3, V3][]) m.quad([p[0], y - 0.05, p[2]], [q[0], y - 0.05, q[2]], q, p, '#8b7358', n); });
    m.con(MAT.enfoscado, () => m.quad([a[0], y - 0.05, a[2]], [b[0], y - 0.05, b[2]], [c[0], y - 0.05, c[2]], [e[0], y - 0.05, e[2]], '#a08a6c', [0, -1, 0]));
  }
  // Se puede entrar: solo chocan los machones.
  const cho = (P: Plano, s0: number, s1: number) => choca(xz(P.en(s0, 0, 0)), xz(P.en(s1, 0, 0)), xz(P.en(s1, 0, -G)), xz(P.en(s0, 0, -G)));
  cho(S, 0, cS - 1.09); cho(S, cS + 1.09, S.L); cho(E, 0, cE - 1.74); cho(E, cE + 1.74, E.L); cho(N, 0, cN - 1.09); cho(N, cN + 1.09, N.L);
  return seg;
}

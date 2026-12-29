/** Pórtico de San Martín de Palo: arcos, puerta, cornisas y tejado. Lo lleva palo-iglesia-2. */
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { al, arco, cuadro, obra, type P2, Plano, TABLON, tono } from '../obra';

import { faldon, lima, TEJAS, TEJA_B, Y0, LAJA, LILA, AMARILLO, CAL, ROJO, NOGAL } from './iglesia';

export function mallaPorticoIglesia(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [], O = obra(m, d), xz = (v: V3): P2 => [v[0], v[2]];
  const pl = (a: P2, b: P2) => new Plano(a, b, 0, Math.min(suelo(...a), suelo(...b)));
  const choca = (...r: P2[]) => r.forEach((p, k) => { const q = r[(k + 1) % r.length]; seg.push([p[0], p[1], q[0], q[1]]); });
  // ==================== pórtico ====================
  {
    const xE = -103, zS = 24, zN = 18.28, xO = -106.85, H = 0.36, G = 0.5, YA = 25.5, YC = 28.2, YI = 23.86;
    // Las dos esquinas de fuera van en chaflán.
    const p: P2[] = [[xO, zS], [xE - H, zS], [xE, zS - H], [xE, zN + H], [xE - H, zN], [xO, zN]], S = pl(p[0], p[1]), cS = pl(p[1], p[2]), E = pl(p[2], p[3]), cN = pl(p[3], p[4]), N = pl(p[4], p[5]), W = pl([xO, zS], [xO, zN]);
    const elipse = (s: number, a: number, b: number, n = 24): P2[] => Array.from({ length: n + 1 }, (_, k): P2 => { const t = (Math.PI * k) / n; return [s + Math.cos(t) * a, YI + Math.sin(t) * b]; });
    const cE = zS - H - 20.97, sS = -104.85 - xO, sN = N.L - sS, oc = arco(cE, 27.75, 0.58, 0, Math.PI * 2, 28).slice(0, 28);
    const pared = (P: Plano, s: number, a: number, b: number, mas: P2[][]) => {
      const q: P2[] = [[s - a, Y0 - 0.3], [s + a, Y0 - 0.3], ...elipse(s, a, b)];
      O.comun(P, 3, cuadro(0, P.L, Y0 - 0.6, 28.75), [q, ...mas], LILA);
      m.con(MAT.enfoscado, () => {
        P.derrame(m, q, 0, -G, CAL);
        // Jambas lilas por debajo de la línea de imposta (el intradós va encalado).
        for (const g of [1, -1]) {
          const x = s - g * a, pieza = (v: number, h0: number, w: number) => P.caja(m, Math.min(x + g * v, x - g * w), Math.max(x + g * v, x - g * w), h0, YI, -G - v, v + 0.01, AMARILLO, 0.012);
          m.quad(P.en(x + g * 0.006, Y0 - 0.3, 0), P.en(x + g * 0.006, Y0 - 0.3, -G), P.en(x + g * 0.006, 23.64, -G), P.en(x + g * 0.006, 23.64, 0), LILA, P.dir(g, 0, 0));
          pieza(0.05, 23.62, 0.42); pieza(0.075, YI - 0.07, 0.445);
        }
        const c = [...elipse(s, a, b, 28)].reverse();
        P.moldura(m, c, [[-0.02, 0], [0.03, 0], [0.03, 0.09], [0.055, 0.11], [0.055, 0.19], [0.03, 0.21], [0, 0.22]], AMARILLO, { suave: true });
        P.moldura(m, c, [[0.004, -0.004], [0.034, -0.004], [0.034, 0.03]], ROJO, { suave: true });
      });
      // Cara de dentro.
      const I = pl(xz(P.en(P.L, 0, -G)), xz(P.en(0, 0, -G))); O.comun(I, 3, cuadro(0, P.L, Y0 - 0.3, YA), [q.map(([x, y]): P2 => [P.L - x, y])], LILA);
    };
    pared(S, sS, 0.86, 0.98, []); pared(E, cE, 1.76, 0.96, [oc]); pared(N, sN, 0.86, 0.98, []);
    for (const P of [cS, cN]) O.comun(P, 3, cuadro(0, P.L, Y0 - 0.6, 28.75), [], LILA);
    // Pilastras amarillas abajo con pedestal lila, y rojizas estriadas arriba.
    const pil = (P: Plano, s0: number, s1: number) => {
      const c = (s0 + s1) / 2, w = 0.15;
      m.con(MAT.enfoscado, () => { P.caja(m, s0, s1, 22.38, YA, 0, 0.055, AMARILLO, 0.008); P.caja(m, s0 - 0.03, s1 + 0.03, Y0 - 0.1, 22.32, 0, 0.12, LILA, 0.015); P.caja(m, s0 - 0.015, s1 + 0.015, 22.32, 22.38, 0, 0.09, LILA, 0.02); P.caja(m, c - w, c + w, 25.98, YC, 0, 0.03, ROJO, 0.004); P.caja(m, c - w - 0.07, c + w + 0.07, 25.82, 25.91, 0, 0.1, ROJO, 0.012); P.caja(m, c - w - 0.045, c + w + 0.045, 25.91, 25.98, 0, 0.075, AMARILLO, 0.012); });
      d.con(MAT.enfoscado, () => { for (let k = 0; k < 5; k++) P.caja(d, c - w + 0.025 + k * 0.055, c - w + 0.055 + k * 0.055, 26.04, YC - 0.06, 0.03, 0.045, ROJO, 0.008); });
    };
    pil(S, S.L - 0.47, S.L - 0.02); pil(E, 0.02, 0.47); pil(E, E.L - 0.47, E.L - 0.02); pil(N, 0.02, 0.47);
    // Imposta, cornisa y escocia encalada, corridas por los cinco paños.
    const CC = Math.tan(Math.PI / 8), corrida = (h: number, pf: P2[], c: string) => m.con(MAT.enfoscado, () => { for (const [P, a, b] of [[S, 0, CC], [cS, CC, CC], [E, CC, CC], [cN, CC, CC], [N, CC, 0]] as [Plano, number, number][]) P.moldura(m, [[0, h], [P.L, h]], pf, c, { esq0: a, esq1: b }); });
    corrida(YA, [[0, 0], [0.06, 0], [0.06, 0.09], [0.09, 0.1], [0.12, 0.17], [0.16, 0.2], [0.16, 0.28], [0, 0.32]], AMARILLO);
    corrida(YC, [[0, 0], [0.05, 0], [0.09, 0.06], [0.09, 0.12], [0, 0.13]], AMARILLO);
    corrida(YC + 0.12, Array.from({ length: 7 }, (_, k): P2 => { const t = (k / 6) * 1.5708; return [0.03 + 0.42 * (1 - Math.cos(t)), 0.42 * Math.sin(t)]; }), CAL);
    // Óculo con aro amarillo y nicho encalado.
    m.con(MAT.enfoscado, () => { E.derrame(m, oc, 0, -0.22, CAL); E.fondo(m, oc, -0.22, '#dedad2'); E.moldura(m, [...oc].reverse(), [[-0.02, 0], [0.05, 0], [0.09, 0.03], [0.09, 0.09], [0.06, 0.12], [0, 0.13]], AMARILLO, { cerrado: true, suave: true }); });
    // Techo y muro de la iglesia bajo el pórtico: portada adintelada con pilastras amarillas, puerta de madera y banco.
    m.con(MAT.enfoscado, () => m.quad([xO, YA, zS], [xE - 0.05, YA, zS], [xE - 0.05, YA, zN], [xO, YA, zN], CAL, [0, -1, 0]));
    const cP = zS - 20.97; O.comun(W, 3, cuadro(0.5, W.L - 0.5, Y0 - 0.2, YA), [], LILA, 0, 0.03);
    m.con(MAT.enfoscado, () => { for (const s of [cP - 1.18, cP + 0.96]) { W.caja(m, s, s + 0.22, 22.75, 24.62, 0.03, 0.12, AMARILLO, 0.01); W.caja(m, s - 0.04, s + 0.26, 22.62, 22.75, 0.03, 0.17, ROJO, 0.03); W.caja(m, s - 0.02, s + 0.24, Y0, 22.62, 0.03, 0.15, LILA, 0.01); } W.caja(m, cP - 1.28, cP + 1.28, 24.62, 24.86, 0.03, 0.2, AMARILLO, 0.03); W.caja(m, 0.5, cP - 1.25, Y0, Y0 + 0.42, 0.03, 0.42, CAL, 0.02); });
    W.con(m, TABLON, () => { for (let k = 0; k < 10; k++) W.caja(m, cP - 0.95 + k * 0.19 + 0.004, cP - 0.95 + (k + 1) * 0.19 - 0.004, Y0 + 0.03, 24.6, 0.02, 0.055, tono(NOGAL, al(k * 3.1), 0.16), 0.004); });
    for (let k = 0; k < 6; k++) for (const s of [-0.85, -0.47, -0.1, 0.1, 0.47, 0.85]) O.clavo(W, cP + s, Y0 + 0.3 + k * 0.42, 0.056, 0.8);
    m.con(MAT.piedra, () => W.caja(m, cP - 1, cP + 1, Y0, Y0 + 0.05, 0, 0.4, LAJA, 0.01));
    // Tejado a tres aguas contra el muro de la iglesia.
    const v = 0.5, y = 28.8, yr = 29.72, a: V3 = [xO, y, zS + v], b: V3 = [xE + v, y, zS + v], c: V3 = [xE + v, y, zN - v], e: V3 = [xO, y, zN - v], r1: V3 = [xO + 0.02, yr, 21.7], r2: V3 = [xO + 0.02, yr, 20.5];
    faldon(m, d, a, b, r1, r1, TEJAS, TEJA_B, 11); faldon(m, d, b, c, r2, r1, TEJAS, TEJA_B, 12); faldon(m, d, c, e, r2, r2, TEJAS, TEJA_B, 13); lima(m, b, r1); lima(m, c, r2);
    m.con(MAT.barro, () => { for (const [p0, q0, n] of [[a, b, [0, 0, 1]], [b, c, [1, 0, 0]], [c, e, [0, 0, -1]]] as [V3, V3, V3][]) m.quad([p0[0], y - 0.07, p0[2]], [q0[0], y - 0.07, q0[2]], q0, p0, '#9a7a5e', n); });
    m.con(MAT.enfoscado, () => m.quad([a[0], y - 0.07, a[2]], [b[0], y - 0.07, b[2]], [c[0], y - 0.07, c[2]], [e[0], y - 0.07, e[2]], CAL, [0, -1, 0]));
    // Se puede entrar: solo chocan los machones.
    const cho = (P: Plano, s0: number, s1: number) => choca(xz(P.en(s0, 0, 0)), xz(P.en(s1, 0, 0)), xz(P.en(s1, 0, -G)), xz(P.en(s0, 0, -G)));
    cho(S, 0, sS - 0.86); cho(S, sS + 0.86, S.L + 0.3); cho(E, -0.3, cE - 1.76); cho(E, cE + 1.76, E.L + 0.3); cho(N, 0, sN - 0.86); cho(N, sN + 0.86, N.L);
  }
  return seg;
}

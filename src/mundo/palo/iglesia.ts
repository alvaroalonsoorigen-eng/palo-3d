/** Iglesia parroquial de San Martín de Palo.
 *  Referencias: foto del Catastro de 2015 (2994201BG7829S), dos fotos libres de Commons de 2010, planta del Catastro, vuelos PNOA de 2018, 2021 y 2024 y láser del IGN.
 *  Medidas: cámaras de las tres fotos resueltas sobre la planta (error de unos 20 cm) y alturas contrastadas con el láser.
 *  Cuerpos bajos: sacristía y capillas del sur, y capillas del norte. Planta, del Catastro (partes 2 y 3); alturas, del láser. El alero de las capillas del sur asoma en la foto de 2010.
 *  ESTIMADO: alturas de la sacristía y de las capillas del norte, teja de los tres cuerpos y altura de los contrafuertes del norte (se ven desde el aire).
 *  DEDUCIDO: hueco de campanas del norte (lo cita la ficha de patrimonio; sin foto). */
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { hojas } from '../piezas';
import { teja } from '../carpinteria';
import { al, APLANTILLADO, ARRIBA, arco, cuadro, HIERRO, LABRADA, obra, type P2, Plano, tono, torno, tubo, vano } from '../obra';

export const TEJAS = ['#b89a78', '#c2a684', '#a98a6b', '#b48c68', '#c9b08e'], TEJA_B = '#a5876a';
export const PIEDRA = '#b3a487', PIEDRA_B = '#bbad92', PIEDRA_O = '#9d9282', LAJA = '#8d8576', LILA = '#b3a6a4', AMARILLO = '#dcc887', CAL = '#e6dfd4', ROJO = '#a88482', NOGAL = '#5f3a28', BRONCE = '#4d5a4c', OSCURO = '#2b2622';
/** Cota de la explanada. */
export const Y0 = 22;

/** Faldón cualquiera (triángulo o trapecio): plano de base y tejas una a una. `a` y `b`, extremos del alero; `c` y `e`, los de arriba (sobre b y sobre a). */
export function faldon(m: Malla, d: Malla, a: V3, b: V3, c: V3, e: V3, cs = TEJAS, base = TEJA_B, sem = 0) {
  m.con(MAT.teja, () => m.quad(a, b, c, e, base, ARRIBA));
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), u = [(b[0] - a[0]) / L, (b[2] - a[2]) / L], pr = (p: V3) => (p[0] - a[0]) * u[0] + (p[2] - a[2]) * u[1], sE = pr(e), sC = pr(c);
  // Sentido de subida, a escuadra con el alero.
  const mx = (c[0] + e[0]) / 2 - a[0], mz = (c[2] + e[2]) / 2 - a[2], t0 = mx * u[0] + mz * u[1], vx = mx - u[0] * t0, vz = mz - u[1] * t0, H = Math.hypot(vx, vz), n = [vx / H, vz / H], sube = ((c[1] + e[1]) / 2 - a[1]) / H, F = Math.max(1, Math.round((H * Math.hypot(1, sube)) / 0.4)), g = H / F, N = Math.round(L / 0.215), p = L / N;
  const en = (s: number, q: number): V3 => [a[0] + u[0] * s + n[0] * q, a[1] + ((b[1] - a[1]) * s) / L + sube * q + 0.045, a[2] + u[1] * s + n[1] * q];
  d.con(MAT.barro, () => { for (let k = 0; k < N; k++) for (let i = 0; i < F; i++) {
    const s = (k + 0.5) * p, q0 = i * g - (i ? 0.05 : 0.06), q1 = (i + 1) * g, f = q1 / H; if (s < sE * f - 0.06 || s > L + (sC - L) * f + 0.06) continue;
    const r = al(k * 7.31 + i * 3.17 + sem), w = 0.02 * (r - 0.5); teja(d, en(s + w, q0), en(s, q1), 0.094, tono(cs[Math.floor(al(k * 3.3 + i * 5.7 + sem) * cs.length)], r, 0.2), 3, i === 0);
  } });
}
/** Limatesa o cumbrera: fila de tejas tomadas con mortero. */
export function lima(m: Malla, a: V3, b: V3, r = 0.13) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.ceil(L / 0.42), p = (t: number, k = 0): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.05 + k, a[2] + (b[2] - a[2]) * t];
  m.con(MAT.barro, () => { for (let k = 0; k < n; k++) teja(m, p(Math.max(0, k / n - 0.05 / L), k % 2 ? 0.012 : 0), p((k + 1) / n), r, tono(TEJAS[k % TEJAS.length], al(k * 2.3 + a[0]), 0.16), 4, k === 0); });
}
/** Muro exento de sección rectangular, con las cotas de abajo (y) y de arriba (h) en cada extremo. */
export function tapia(m: Malla, seg: Segmento[], a: P2, b: P2, y: [number, number], h: [number, number], g: number, tipo: number, c: string, choca = true) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / L) * g / 2, nz = ((b[0] - a[0]) / L) * g / 2;
  for (const s of [1, -1]) { const p: P2 = [a[0] + nx * s, a[1] + nz * s], q: P2 = [b[0] + nx * s, b[1] + nz * s]; m.marco = { ox: p[0], oz: p[1], ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L, tipo, L, g: Math.max(...y) }; m.quad([p[0], y[0], p[1]], [q[0], y[1], q[1]], [q[0], h[1], q[1]], [p[0], h[0], p[1]], c, [nx * s, 0, nz * s]); m.marco = null; if (choca) seg.push([p[0], p[1], q[0], q[1]]); }
  m.con(MAT.piedra, () => m.quad([a[0] + nx, h[0], a[1] + nz], [b[0] + nx, h[1], b[1] + nz], [b[0] - nx, h[1], b[1] - nz], [a[0] - nx, h[0], a[1] - nz], c, ARRIBA));
  for (const [p, i, s] of [[a, 0, -1], [b, 1, 1]] as [P2, number, number][]) { m.marco = { ox: p[0], oz: p[1], ux: nx / g * 2, uz: nz / g * 2, tipo, L: g, g: y[i] }; m.quad([p[0] + nx, y[i], p[1] + nz], [p[0] - nx, y[i], p[1] - nz], [p[0] - nx, h[i], p[1] - nz], [p[0] + nx, h[i], p[1] + nz], c, [(b[0] - a[0]) * s, 0, (b[1] - a[1]) * s]); m.marco = null; }
}

export function mallaIglesia(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [], O = obra(m, d), piedra = (P: Plano, borde: P2[], huecos: P2[][], c: string, fondo = 0) => P.con(m, 49, () => P.pano(m, borde, huecos, 0, c, fondo)), v3 = (p: P2, y: number): V3 => [p[0], y, p[1]];
  const pl = (a: P2, b: P2) => new Plano(a, b, 0, Math.min(suelo(...a), suelo(...b)));
  const choca = (...r: P2[]) => r.forEach((p, k) => { const q = r[(k + 1) % r.length]; seg.push([p[0], p[1], q[0], q[1]]); });
  const negro = (P: Plano, q: P2[], v: number) => m.con(MAT.liso, () => P.fondo(m, q, v, OSCURO));

  // ==================== nave ====================
  const NO: P2 = [-127.3, 15.4], SO: P2 = [-127.4, 25.1], SE: P2 = [-107.15, 25.3], NE: P2 = [-106.85, 16.2], AL = 30.62, BAJO = 20.6;
  {
    const W = pl(NO, SO), S = pl(SO, SE), E = pl(SE, NE), N = pl(NE, NO), ve = cuadro(5.7, 6.13, 29.93, 30.38), sa = cuadro(6.5, 6.64, 29.6, 30.15), oc = arco(2.95, 29.82, 0.42, 0, Math.PI * 2, 20).slice(0, 20), oN = arco(5.5, 29.82, 0.42, 0, Math.PI * 2, 20).slice(0, 20);
    piedra(W, cuadro(0, W.L, BAJO, AL), [ve], PIEDRA_O, 0.35); piedra(S, cuadro(0, S.L, BAJO, AL), [sa], PIEDRA, 0.35); piedra(E, cuadro(0, E.L, BAJO, AL), [oc, oN], PIEDRA_B, 0.4); piedra(N, cuadro(0, N.L, BAJO, AL), [], PIEDRA_O);
    negro(W, ve, -0.34); negro(S, sa, -0.34); m.con(MAT.vidrio, () => { for (const q of [oc, oN]) E.fondo(m, q, -0.38, '#57606a'); }); // el del norte se ve desde dentro en la ficha SIPCA
    // Medio cerco de ladrillo sobre el óculo.
    E.con(m, LABRADA, () => { for (const o of [2.95, 5.5]) for (let k = 0; k < 11; k++) E.moldura(m, arco(o, 29.82, 0.42, (Math.PI * (k + 1)) / 11 - 0.02, (Math.PI * k) / 11 + 0.02, 2), [[0, 0], [0.02, 0], [0.02, 0.24], [0, 0.24]], tono('#9d7c5c', al(k * 3.1), 0.14)); });
    // Cornisa moldurada de la fachada este; en los demás lados el alero apoya en una hilada saliente.
    E.con(m, APLANTILLADO, () => E.moldura(m, [[1.2, AL - 0.42], [E.L, AL - 0.42]], [[0, 0], [0.05, 0], [0.05, 0.09], [0.1, 0.12], [0.16, 0.22], [0.16, 0.27], [0.24, 0.3], [0.3, 0.38], [0.3, 0.46], [0, 0.48]], '#96805f', { esq1: 1, tapas: true }));
    for (const P of [W, S, N]) P.con(m, LABRADA, () => P.caja(m, 0, P.L, AL - 0.12, AL + 0.05, 0, 0.14, LAJA));
    const v = 0.36, y = AL + 0.12, a: V3 = [NO[0] - v, y, NO[1] - v], b: V3 = [SO[0] - v, y, SO[1] + v], c: V3 = [SE[0] + v, y, SE[1] + v], e: V3 = [NE[0] + v, y, NE[1] - v], r1: V3 = [-121.8, 32.95, 20.25], r2: V3 = [-111.7, 32.95, 20.75];
    faldon(m, d, a, b, r1, r1, TEJAS, TEJA_B, 1); faldon(m, d, b, c, r2, r1, TEJAS, TEJA_B, 2); faldon(m, d, c, e, r2, r2, TEJAS, TEJA_B, 3); faldon(m, d, e, a, r1, r2, TEJAS, TEJA_B, 4);
    for (const p of [a, b]) lima(m, p, r1); for (const p of [c, e]) lima(m, p, r2); lima(m, r1, r2, 0.14);
    m.con(MAT.barro, () => { for (const [p, q, n] of [[a, b, [-1, 0, 0]], [b, c, [0, 0, 1]], [c, e, [1, 0, 0]], [e, a, [0, 0, -1]]] as [V3, V3, V3][]) m.quad([p[0], y - 0.08, p[2]], [q[0], y - 0.08, q[2]], q, p, '#8d705a', n); m.quad([a[0], y - 0.08, a[2]], [b[0], y - 0.08, b[2]], [c[0], y - 0.08, c[2]], [e[0], y - 0.08, e[2]], '#8d705a', [0, -1, 0]); });
    choca(NO, SO, SE, NE);
    // Contrafuertes: dos al sur, vistos en foto, con albardilla de lajas inclinada; tres al norte, vistos desde el aire.
    const contra = (x: number, z: number, s: 1 | -1, vuelo: number, w: number, h0: number, h1: number, c: string) => {
      const z1 = z + s * vuelo, y0 = Math.min(suelo(x, z1), suelo(x, z)) - 0.6, P = s > 0 ? pl([x - w / 2, z1], [x + w / 2, z1]) : pl([x + w / 2, z1], [x - w / 2, z1]);
      piedra(P, cuadro(0, w, y0, h1), [], c);
      for (const k of [-1, 1]) { const X = x + (k * w) / 2, Q = (k > 0) === (s > 0) ? pl([X, z1], [X, z]) : pl([X, z], [X, z1]), fl = Q.a[1] === z1; piedra(Q, [[0, y0], [vuelo, y0], [vuelo, fl ? h0 : h1], [0, fl ? h1 : h0]], [], c); }
      const n = 7; m.con(MAT.piedra, () => { for (let k = 0; k < n; k++) { const A = k / n, B = (k + 1) / n + 0.03, p = (t: number, dy: number, q: number): V3 => [x + q * (w / 2 + 0.07), h1 + (h0 - h1) * t + dy, z1 + s * 0.08 - s * (vuelo + 0.08) * t], c2 = tono(LAJA, al(k * 3.1 + x), 0.2), up = 0.09; m.quad(p(A, up, -1), p(A, up, 1), p(B, up - 0.02, 1), p(B, up - 0.02, -1), c2, ARRIBA); m.quad(p(A, 0, -1), p(A, 0, 1), p(A, up, 1), p(A, up, -1), c2, [0, 0, s]); for (const q of [-1, 1]) m.quad(p(A, 0, q), p(B, 0, q), p(B, up - 0.02, q), p(A, up, q), c2, [q, 0, 0]); } });
      choca([x - w / 2, z], [x - w / 2, z1], [x + w / 2, z1], [x + w / 2, z]);
    };
    contra(-122.8, 25.15, 1, 1.75, 0.75, 29.65, 28.35, PIEDRA); contra(-118.9, 25.2, 1, 1.55, 0.75, 29.65, 28.35, PIEDRA);
    for (const [x, z] of [[-120.5, 15.67], [-115.8, 15.85], [-111.2, 16.03]]) contra(x, z, -1, 1.3, 0.9, 29.65, 28.7, PIEDRA_O);
    // Cuerpos bajos a un agua, apoyados en la nave. x0 y x1, extremos; s, lado; z0 y z1, muro de fuera en cada extremo; h0, tejado contra la nave; h1, en el muro de fuera; t0 y t1, extremo libre.
    const cuerpo = (x0: number, x1: number, s: 1 | -1, z0: number, z1: number, h0: number, h1: number, t0: boolean, t1: boolean, c: string, sem: number) => {
      const zn = (x: number) => (s > 0 ? 25.1 + ((x + 127.4) * 0.2) / 20.25 : 15.4 + ((x + 127.3) * 0.8) / 20.45), A: P2 = [x0, z0], B: P2 = [x1, z1], A0: P2 = [x0, zn(x0)], B0: P2 = [x1, zn(x1)], y0 = Math.min(...[A, B, A0, B0].map((p) => suelo(...p))) - 0.7;
      const F = s > 0 ? pl(A, B) : pl(B, A); piedra(F, cuadro(0, F.L, y0, h1), [], c); F.con(m, LABRADA, () => F.caja(m, 0, F.L, h1 - 0.1, h1 + 0.03, 0, 0.1, LAJA));
      for (const [p, q, o] of [[A0, A, 0], [B, B0, 1]] as [P2, P2, number][]) { const Q = s > 0 ? pl(p, q) : pl(q, p), alto0 = (o === 0) === (s > 0); piedra(Q, [[0, y0], [Q.L, y0], [Q.L, alto0 ? h1 : h0], [0, alto0 ? h0 : h1]], [], c); }
      // Tejado con vuelo al frente y en los extremos libres; mete el borde alto en el muro y lo remata una junta de mortero.
      const v = 0.2, a0 = x0 - (t0 ? 0.14 : 0), a1 = x1 + (t1 ? 0.14 : 0), k = (h0 - h1) / Math.abs(z0 - zn(x0)), up = 0.05, e0: V3 = [a0, h1 - k * v + up, z0 + s * v], e1: V3 = [a1, h1 - k * v + up, z1 + s * v], n0: V3 = [a0, h0 + up, zn(a0) - s * 0.02], n1: V3 = [a1, h0 + up, zn(a1) - s * 0.02], b = (p: V3): V3 => [p[0], p[1] - 0.07, p[2]];
      if (s > 0) faldon(m, d, e0, e1, n1, n0, TEJAS, TEJA_B, sem); else faldon(m, d, e1, e0, n0, n1, TEJAS, TEJA_B, sem);
      m.con(MAT.barro, () => { m.quad(b(e0), b(e1), e1, e0, '#8d705a', [0, 0, s]); m.quad(b(e0), b(e1), b(n1), b(n0), '#8d705a', [0, -1, 0]); for (const [p, q, g] of [[e0, n0, -1], [e1, n1, 1]] as [V3, V3, number][]) m.quad(b(p), b(q), q, p, '#8d705a', [g, 0, 0]); });
      m.con(MAT.enfoscado, () => { const j = (p: V3, dz: number, dy: number): V3 => [p[0], p[1] + dy, p[2] + s * (0.02 + dz)]; m.quad(j(n0, 0.2, 0.1 - k * 0.2), j(n1, 0.2, 0.1 - k * 0.2), j(n1, 0.005, 0.24), j(n0, 0.005, 0.24), '#a89a85', [0, 0.7, s]); });
      choca(A0, A, B, B0);
    };
    cuerpo(-127.4, -121.45, 1, 27.4, 27.5, 27.4, 26.7, true, true, PIEDRA, 5); // sacristía
    cuerpo(-121.45, -112.8, 1, 26.8, 26.9, 28.1, 27.2, true, false, PIEDRA, 6); // capillas del sur, hasta la torre
    cuerpo(-121.1, -106.87, -1, 14.2, 14.77, 28.6, 27.9, true, true, PIEDRA_O, 7); // capillas del norte
  }

  // ==================== torre ====================
  const X0 = -112.8, X1 = -107.05, Z0 = 24, Z1 = 30, C1 = 32.35, C2 = 36.2, C3 = 40.7, TOP = 43.05;
  {
    const lado = (g: number): [P2, P2, P2, P2] => [[X0 + g, Z0 + g], [X0 + g, Z1 - g], [X1 - g, Z1 - g], [X1 - g, Z0 + g]];
    const caras = (g: number) => { const [no, so, se, ne] = lado(g); return { W: pl(no, so), S: pl(so, se), E: pl(se, ne), N: pl(ne, no) }; };
    type Cara = 'W' | 'S' | 'E' | 'N';
    const CARAS: Cara[] = ['W', 'S', 'E', 'N'];
    const tramo = (g: number, y0: number, y1: number, H: Partial<Record<Cara, P2[][]>>, fondo: number, cs: string[]) => { const K = caras(g); CARAS.forEach((k, i) => piedra(K[k], cuadro(0, K[k].L, y0, y1), H[k] ?? [], cs[i], fondo)); return K; };
    const col = [PIEDRA_O, PIEDRA, PIEDRA, PIEDRA_O];
    // Cuerpo bajo, con las aspilleras, la ventanita y sus remiendos en la cara este.
    const v1 = cuadro(3.05, 3.27, 26.5, 27.24), a1 = cuadro(3, 3.1, 29.7, 30.12), a2 = cuadro(2.96, 3.06, 33.35, 33.82);
    const B = tramo(0, 20.8, C1, { E: [v1, a1] }, 0.4, col); negro(B.E, v1, -0.39); negro(B.E, a1, -0.39);
    B.E.con(m, LABRADA, () => { B.E.caja(m, 3.29, 3.62, 26.46, 27.22, 0, 0.012, '#a18a66', 0.004); B.E.caja(m, 0.98, 1.16, 29.02, 29.3, 0, 0.02, '#d8d2c6', 0.005); B.E.caja(m, 1.0, 1.15, 28.72, 28.92, 0, 0.02, '#d2cbbd', 0.005); B.E.caja(m, 0, B.E.L, 21.7, Y0 + 0.14, 0, 0.16, LAJA, 0.02); });
    const M = tramo(0.03, C1, C2, { E: [a2] }, 0.4, col); negro(M.E, a2, -0.39);
    // Cuerpo de campanas: huecos de verdad y cámara por dentro.
    const G = 0.95, ho: Partial<Record<Cara, P2[][]>> = { E: [vano(1.72, 1.35, 36.78, 40.42), vano(4.15, 1.35, 36.78, 40.42)], S: [vano(1.82, 1.15, 36.78, 40.3), vano(3.9, 1.15, 36.78, 40.3)], W: [vano(3.04, 1.03, 36.72, 39.5)], N: [vano(2.94, 1.35, 36.78, 40.42)] };
    tramo(0.06, C2, C3, ho, G, col); // por dentro, dovelas y campanas: iglesiaCampanario.ts
    // Antepecho: mechinales en hilera y dos saeteras a poniente.
    const mech = (n: number, s0: number, s1: number, h: number) => Array.from({ length: n }, (_, k) => { const s = s0 + ((s1 - s0) * k) / (n - 1), w = 0.09 + 0.05 * al(k * 3.7 + h); return cuadro(s - w, s + w, h - 0.02, h + 0.11 + 0.04 * al(k * 1.7)); });
    const mW = mech(8, 0.62, 5.1, 42), mE = mech(7, 0.85, 5.35, 41.95), A = tramo(0.09, C3, TOP, { W: [...mW, cuadro(1.27, 1.35, 42.62, 42.85), cuadro(4.5, 4.62, 42.62, 42.88)], E: mE }, 0.3, ['#978a76', PIEDRA_O, '#a99a80', '#978a76']);
    mW.forEach((q) => negro(A.W, q, -0.28)); mE.forEach((q) => negro(A.E, q, -0.28));
    A.W.con(m, LABRADA, () => A.W.caja(m, 0.4, 5.35, 41.93, 41.98, 0, 0.05, '#857c6c'));
    {
      const r = lado(0.45), f = lado(0.06), [no, so, se, ne] = r;
      // Por dentro, las saeteras de poniente siguen caladas.
      for (const [k, P] of [pl(so, no), pl(se, so), pl(ne, se), pl(no, ne)].entries()) piedra(P, cuadro(0, P.L, C3 + 0.1, TOP), k ? [] : [cuadro(P.L + 0.36 - 1.35, P.L + 0.36 - 1.27, 42.62, 42.85), cuadro(P.L + 0.36 - 4.62, P.L + 0.36 - 4.5, 42.62, 42.88)], '#978a76');
      m.con(MAT.piedra, () => { r.forEach((p, k) => { const q = r[(k + 1) % 4], P = f[k], Q = f[(k + 1) % 4]; m.quad(v3(P, TOP + 0.05), v3(Q, TOP + 0.05), v3(q, TOP + 0.05), v3(p, TOP + 0.05), '#a39b8b', ARRIBA); m.quad(v3(P, TOP - 0.03), v3(Q, TOP - 0.03), v3(Q, TOP + 0.05), v3(P, TOP + 0.05), '#9b9383', [P[0] + Q[0] - X0 - X1, 0, P[1] + Q[1] - Z0 - Z1]); }); m.quad(v3(no, C3 + 0.2), v3(so, C3 + 0.2), v3(se, C3 + 0.2), v3(ne, C3 + 0.2), '#94897a', ARRIBA); });
    }
    // Chapitel de lajas sobre dado, con la veleta de hierro.
    {
      const cx = (X0 + X1) / 2, cz = 27, q = (r: number): [P2, P2, P2, P2] => [[cx - r, cz - r], [cx - r, cz + r], [cx + r, cz + r], [cx + r, cz - r]], D = q(0.8);
      D.forEach((p, k) => piedra(pl(p, D[(k + 1) % 4]), cuadro(0, 1.6, C3, 44.1), [], '#a08f74'));
      const n = 9;
      for (let i = 0; i < n; i++) {
        const r = 0.86 - 0.68 * (i / n) ** 0.9, r2 = 0.86 - 0.68 * ((i + 1) / n) ** 0.9, y = 44.06 + i * 0.15, a = q(r), b = q(r2), c = tono('#978b76', al(i * 2.9), 0.14);
        a.forEach((p, k) => { const o = a[(k + 1) % 4], P = pl(p, o); P.con(m, LABRADA, () => { P.rect(m, 0, P.L, y, y + 0.13, 0, c); m.quad(v3(p, y + 0.13), v3(o, y + 0.13), v3(b[(k + 1) % 4], y + 0.155), v3(b[k], y + 0.155), c, ARRIBA); if (!i) m.tri(v3(p, y), v3(o, y), [cx, y, cz], c, [0, -1, 0]); }); });
      }
      m.con(MAT.piedra, () => torno(m, [cx, 45.4, cz], [[0.17, 0], [0.14, 0.07], [0.04, 0.12], [0.001, 0.13]], 8, '#8f8572'));
      m.con(MAT.metal, () => {
        const p = (z: number, y: number): V3 => [cx, y, cz + z];
        tubo(m, [p(0, 45.45), p(0, 46.98)], 0.016, HIERRO, 5); tubo(m, [p(-0.2, 46.78), p(0.2, 46.78)], 0.014, HIERRO, 5);
        for (const s of [-1, 1]) tubo(m, [p(0, 45.72), p(s * 0.14, 45.84), p(s * 0.24, 45.76), p(s * 0.26, 45.68)], 0.01, HIERRO, 5);
        for (const x of [1, -1]) m.quad([cx + x * 0.004, 46.2, cz], [cx + x * 0.004, 46.2, cz - 0.27], [cx + x * 0.004, 46.36, cz - 0.27], [cx + x * 0.004, 46.36, cz], '#7a2f22', [x, 0, 0]);
      });
    }
    // Mata nacida en la imposta alta, por el sur (fotos de 2010, SIPCA y 2015, esta sin hoja): cada lóbulo arranca de la pared y cuelga de una rama con raíz en la piedra.
    {
      const zp = Z1 - 0.06, LOB: [number, number, number, number, number, number][] = [[-111.5, 41.7, 0.3, 0.95, 0.75, 0.5], [-110.7, 41.9, 0.22, 0.75, 0.6, 0.4], [-112.2, 41.3, 0.45, 0.75, 0.75, 0.6], [-111.7, 42.2, 0.6, 0.6, 0.45, 0.5], [-112.0, 41.6, 0.95, 0.5, 0.5, 0.45], [-111.3, 40.7, 0.25, 0.65, 0.65, 0.38], [-112.3, 40.3, 0.3, 0.45, 0.6, 0.35], [-110.2, 41.4, 0.12, 0.45, 0.5, 0.25]];
      m.con(MAT.hoja, () => hojas(m, 1500, 5.1, 0.13, ['#5d8236', '#74983f', '#4c6e2b'], (a, b) => {
        const l = LOB[Math.min(LOB.length - 1, Math.floor(al(a * 57 + b * 31) ** 1.25 * LOB.length))], t = a * 6.283, k = Math.sqrt(Math.max(0, 1 - (b * 2 - 1) ** 2)), n: V3 = [Math.cos(t) * k, b * 2 - 1, Math.sin(t) * k], r = 0.45 + 0.62 * al(a * 91 + b * 17), z = l[2] + n[2] * l[5] * r;
        return { p: [l[0] + n[0] * l[3] * r, l[1] + n[1] * l[4] * r, zp + (z < 0.04 ? 0.04 + 0.1 * al(a * 13 + b * 7) : z)], n: z < 0.04 ? [n[0] * 0.4, n[1] * 0.4, 1] : n };
      }));
      const raiz: V3 = [-111.5, C3 + 0.12, zp - 0.12];
      m.con(MAT.madera, () => { tubo(m, [raiz, [-111.5, C3 + 0.2, zp + 0.12], [-111.55, C3 + 0.55, zp + 0.2]], 0.06, '#77695a', 6, 0.045); for (const l of LOB) tubo(m, [[-111.52, C3 + 0.3, zp + 0.15], [(l[0] - 111.5) / 2, (l[1] + C3 + 0.3) / 2 + 0.08, zp + 0.1 + l[2] * 0.5], [l[0], l[1], zp + l[2]]], 0.028, '#77695a', 4, 0.01); });
    }
    choca([X0, Z0], [X0, Z1], [X1, Z1], [X1, Z0]);
    O.farolPared(B.E, 0.6, 25.23, 0.8);
  }

  return seg;
}

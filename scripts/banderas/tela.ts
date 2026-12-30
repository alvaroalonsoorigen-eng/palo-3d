/** Tela de bandera caída sin viento, por simulación previa: el paño es una malla de puntos que no se estira, se sujeta por la vaina al asta,
 *  cae por su peso, choca consigo mismo, con el asta y con lo que se le ponga, y se posa. Sirve para asta vertical e inclinada.
 *  No depende de nada. Se calcula UNA vez con Node y se guarda el resultado (`empaqueta`); la web solo lo lee.
 *  Ejes locales: x a la derecha vista de frente, y hacia arriba, z hacia el que mira. Metros. El origen es el amarre alto de la vaina. */
export type P3 = [number, number, number];
export type Opciones = {
  largo: number; alto: number;            // paño: vuelo y vaina
  asta?: P3;                              // dirección del asta desde la punta hacia el pie; por defecto vertical, [0, -1, 0]
  radio?: number;                         // radio del asta
  vaina?: number;                         // tanto por uno de la vaina que queda estirada entre sus dos amarres (1 = tensa)
  haz?: [number, number, number][];       // ancho visible: [bajada desde el amarre, media anchura, desvío en x]. Recoge la tela como en la foto
  fondo?: number;                         // con `haz` y asta vertical: medio grueso del haz en z
  barras?: [P3, P3, number][];            // obstáculos: barandilla, cable... (dos puntas y radio)
  paredes?: [P3, P3][];                   // límites planos: un punto y la normal hacia el lado libre
  semilla?: number; pasos?: number; nu?: number; nv?: number; // malla de cálculo (pares); la que se guarda es la mitad de fina
};
export type Tela = { nu: number; nv: number; p: number[]; n: number[] }; // puntos y normales por filas: v (vaina) y, dentro, u (vuelo)

export function telaCaida(o: Opciones): Tela {
  const { largo, alto, radio = 0.016, vaina = 0.97, fondo = 0.09, barras = [], paredes = [], semilla = 1, pasos = 1400 } = o, nu = o.nu ?? 60, nv = o.nv ?? 40, W = nu + 1, N = W * (nv + 1);
  let h = semilla * 7919 + 13; const azar = () => { h = (h * 16807) % 2147483647; return h / 2147483647; };
  const D = o.asta ?? [0, -1, 0], lD = Math.hypot(...D), d: P3 = [D[0] / lD, D[1] / lD, D[2] / lD], recta = Math.abs(d[1]) > 0.96;
  const X = new Float64Array(N * 3), V = new Float64Array(N * 3), Q = new Float64Array(N * 3), fijo = new Uint8Array(N), du = largo / nu, dv = alto / nv;
  const f1 = azar() * 6.28, f2 = azar() * 6.28, na = 2.6 + azar() * 1.2;
  // Arranque: la tela ya va plegada y medio caída, para que se pose sin enredarse.
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const k = (j * W + i) * 3, u = i * du, v = j * dv, t = v * vaina, a = 1.05, s = u * Math.cos(a), g = Math.min(1, u / 0.12), o_ = (v + u * 0.3) * na * 6.28;
    X[k] = d[0] * t + (recta ? 0.05 * Math.sin(s * na * 6.28 + f1) * g + s * 0.1 : (0.02 + 0.03 * Math.sin(o_ + f1)) * g);
    X[k + 1] = d[1] * t - u * (recta ? Math.sin(a) : 0.96);
    X[k + 2] = d[2] * t + (recta ? radio + 0.004 + (0.045 + 0.045 * Math.sin(s * na * 6.28 + f2)) * g + s * 0.06 : 0);
    X[k] += (azar() - 0.5) * 0.002; X[k + 2] += (azar() - 0.5) * 0.002;
    if (i === 0) fijo[j * W] = 1;
  }
  // Muelles: hilo a lo largo y a lo alto, sesgo (cede algo) y flexión (muy blanda).
  const A: number[] = [], B: number[] = [], L: number[] = [], K: number[] = [], une = (a: number, b: number, l: number, k: number) => { A.push(a * 3); B.push(b * 3); L.push(l); K.push(k); };
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = j * W + i, dg = Math.hypot(du, dv);
    if (i < nu) une(a, a + 1, du, 1); if (j < nv) une(a, a + W, dv, 1); if (i < nu && j < nv) { une(a, a + W + 1, dg, 0.35); une(a + 1, a + W, dg, 0.35); }
    if (i + 4 <= nu) une(a, a + 4, 4 * du, -0.05); if (j + 4 <= nv) une(a, a + 4 * W, 4 * dv, -0.05); if (i + 2 <= nu) une(a, a + 2, 2 * du, -0.12); if (j + 2 <= nv) une(a, a + 2 * W, 2 * dv, -0.12); }
  const haz = o.haz, enHaz = (b: number): [number, number] => { if (!haz) return [9, 0]; let q = 0; while (q + 2 < haz.length && haz[q + 1][0] < b) q++; const a = haz[q], c = haz[q + 1], t = Math.min(1, Math.max(0, (b - a[0]) / (c[0] - a[0]))), s = t * t * (3 - 2 * t); return [a[1] + (c[1] - a[1]) * s, a[2] + (c[2] - a[2]) * s]; };
  const G = 0.013, celda = 0.03, mapa = new Map<number, number[]>(), dt = 1 / 90, asta: [P3, P3, number] = [[-d[0] * 0.6, -d[1] * 0.6, -d[2] * 0.6], [d[0] * 4, d[1] * 4, d[2] * 4], radio];
  const choca = (k: number, [a, b, r]: [P3, P3, number]) => { const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [X[k] - a[0], X[k + 1] - a[1], X[k + 2] - a[2]], t = Math.min(1, Math.max(0, (q[0] * e[0] + q[1] * e[1] + q[2] * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2))), n = [q[0] - e[0] * t, q[1] - e[1] * t, q[2] - e[2] * t], l = Math.hypot(n[0], n[1], n[2]) || 1e-6, R = r + 0.005; if (l < R) for (let c = 0; c < 3; c++) X[k + c] += (n[c] / l) * (R - l); };
  for (let paso = 0; paso < pasos; paso++) {
    const fin = paso / pasos, roce = fin < 0.6 ? 0.985 : 0.95, aprieta = Math.min(1, fin / 0.45);
    Q.set(X);
    for (let a = 0; a < N; a++) if (!fijo[a]) { const k = a * 3; for (let c = 0; c < 3; c++) { V[k + c] *= roce; if (c === 1) V[k + 1] -= 9.8 * dt; X[k + c] += Math.max(-0.02, Math.min(0.02, V[k + c] * dt)); } }
    for (let it = 0; it < 24; it++) {
      for (let c = 0; c < A.length; c++) { const q = it & 1 ? A.length - 1 - c : c, a = A[q], b = B[q], k0 = K[q], x = X[b] - X[a], y = X[b + 1] - X[a + 1], z = X[b + 2] - X[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-9;
        if (k0 < 0 && l > L[q] * 0.8) continue; // la flexión solo empuja cuando el pliegue es muy cerrado
        const wa = fijo[a / 3] ? 0 : 1, wb = fijo[b / 3] ? 0 : 1; if (!(wa + wb)) continue; const m = ((l - (k0 < 0 ? L[q] * 0.8 : L[q])) / l / (wa + wb)) * Math.abs(k0) * (k0 < 0 ? 0.25 : 1);
        X[a] += x * m * wa; X[a + 1] += y * m * wa; X[a + 2] += z * m * wa; X[b] -= x * m * wb; X[b + 1] -= y * m * wb; X[b + 2] -= z * m * wb; }
      if (it % 6 === 5) {
        mapa.clear(); const cl = (k: number) => (Math.floor(X[k] / celda) + 500) * 1e6 + (Math.floor(X[k + 1] / celda) + 500) * 1e3 + Math.floor(X[k + 2] / celda) + 500;
        for (let a = 0; a < N; a++) { const c = cl(a * 3), l = mapa.get(c); if (l) l.push(a); else mapa.set(c, [a]); }
        for (let a = 0; a < N; a++) { const k = a * 3, c = cl(k), ia = a % W, ja = (a / W) | 0; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) for (const b of mapa.get(c + x * 1e6 + y * 1e3 + z) ?? []) if (b > a && (Math.abs((b % W) - ia) > 2 || Math.abs(((b / W) | 0) - ja) > 2)) { const m = b * 3, e = [X[m] - X[k], X[m + 1] - X[k + 1], X[m + 2] - X[k + 2]], l = Math.hypot(e[0], e[1], e[2]) || 1e-6; if (l < G) { const wa = fijo[a] ? 0 : 1, wb = fijo[b] ? 0 : 1, g = ((G - l) / l / (wa + wb || 1)) * 0.7; for (let q = 0; q < 3; q++) { X[k + q] -= e[q] * g * wa; X[m + q] += e[q] * g * wb; } } } }
        for (let a = 0; a < N; a++) if (!fijo[a]) { const k = a * 3; choca(k, asta);
          if (haz) { const [w, cx] = enHaz(-X[k + 1]), g = 0.25 * aprieta, ex = X[k] - cx; if (Math.abs(ex) > w) X[k] += (cx + Math.sign(ex) * w - X[k]) * g; if (recta) { const zm = fondo * (0.5 + Math.min(1, -X[k + 1])) * 2; if (X[k + 2] > zm) X[k + 2] += (zm - X[k + 2]) * g; if (X[k + 2] < -radio) X[k + 2] += (-radio - X[k + 2]) * g; } }
          for (const b of barras) choca(k, b); for (const [c, n] of paredes) { const l = (X[k] - c[0]) * n[0] + (X[k + 1] - c[1]) * n[1] + (X[k + 2] - c[2]) * n[2]; if (l < 0.006) for (let q = 0; q < 3; q++) X[k + q] += n[q] * (0.006 - l); } }
      }
    }
    for (let k = 0; k < N * 3; k++) V[k] = (X[k] - Q[k]) / dt;
  }
  // Alisado ligero que no encoge, normales de la malla fina y salida a mitad de resolución.
  for (let r = 0; r < 4; r++) { const s = r & 1 ? -0.31 : 0.3; Q.set(X); for (let j = 0; j <= nv; j++) for (let i = 1; i <= nu; i++) { const a = j * W + i, v: number[] = []; if (i < nu) v.push(a - 1, a + 1); if (j > 0 && j < nv) v.push(a - W, a + W); if (!v.length) continue; for (let c = 0; c < 3; c++) { let m = 0; for (const b of v) m += Q[b * 3 + c]; X[a * 3 + c] = Q[a * 3 + c] + (m / v.length - Q[a * 3 + c]) * s; } } }
  const p: number[] = [], n: number[] = [];
  for (let j = 0; j <= nv; j += 2) for (let i = 0; i <= nu; i += 2) { const at = (a: number, b: number) => (Math.max(0, Math.min(nv, b)) * W + Math.max(0, Math.min(nu, a))) * 3, l = at(i - 1, j), r = at(i + 1, j), t = at(i, j - 1), b = at(i, j + 1), k = at(i, j), e = [X[r] - X[l], X[r + 1] - X[l + 1], X[r + 2] - X[l + 2]], g = [X[b] - X[t], X[b + 1] - X[t + 1], X[b + 2] - X[t + 2]], m = [g[1] * e[2] - g[2] * e[1], g[2] * e[0] - g[0] * e[2], g[0] * e[1] - g[1] * e[0]], q = Math.hypot(m[0], m[1], m[2]) || 1; p.push(X[k], X[k + 1], X[k + 2]); n.push(m[0] / q, m[1] / q, m[2] / q); }
  return { nu: nu / 2, nv: nv / 2, p, n };
}
/** A enteros: milímetros y normales en centésimas. */
export const empaqueta = (t: Tela) => ({ nu: t.nu, nv: t.nv, p: t.p.map((v) => Math.round(v * 1000)), n: t.n.map((v) => Math.round(v * 100)) });
/** Índices de los triángulos y coordenadas de imagen (u a lo largo del vuelo, v de arriba abajo, de 0 a 1). */
export function caras(nu: number, nv: number) { const ix: number[] = [], uv: number[] = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { uv.push(i / nu, j / nv); if (i < nu && j < nv) { const k = j * (nu + 1) + i; ix.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } } return { ix, uv }; }

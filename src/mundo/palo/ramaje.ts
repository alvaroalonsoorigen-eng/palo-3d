/** Ramas de enebro rastrero y tallos colgantes con hoja y flor, para las plantas de Palo que se ven de cerca. */
import { azar } from '../../datos';
import { matiz, type Malla, type V3 } from '../malla';

const uni = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mas = (p: V3, d: V3, k: number): V3 => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];

/** Rama plana de enebro: eje que avanza hacia `n` y se comba, con ramillas a los dos lados, más claras en la punta. */
export function rama(m: Malla, p: V3, n: V3, largo: number, sem: number, tonos: string[], pares = 5) {
  const r = (k: number) => azar(sem * 7.31 + k * 3.17), arriba: V3 = [0, 1, 0];
  let e = uni([n[0] + (r(1) - 0.5) * 1.3, n[1] * 0.25 + 0.08 + (r(2) - 0.5) * 0.25, n[2] + (r(3) - 0.5) * 1.3]);
  const lado = uni(cruz(e, arriba)), giro = (r(4) - 0.5) * 0.9, base = tonos[Math.floor(r(5) * tonos.length)];
  let q = p;
  for (let i = 0; i < pares; i++) {
    const t = i / pares, s = mas(q, e, largo / pares), cara = uni(mas(cruz(lado, e), lado, giro)), u = uni(cruz(e, cara)), c = matiz(base, r(9 + i), 0.1).multiplyScalar(0.5 + 0.5 * t).getStyle(), w = largo * 0.05 * (1 - t * 0.5);
    m.quad(mas(q, u, -w), mas(q, u, w), mas(s, u, w * 0.6), mas(s, u, -w * 0.6), c, cara);
    for (const l of [-1, 1]) { const a = largo * (0.42 - 0.28 * t) * (0.7 + 0.5 * r(20 + i * 2 + l)), d = uni([e[0] + u[0] * l * 0.85, e[1] + u[1] * l * 0.85 - 0.12, e[2] + u[2] * l * 0.85]), z = uni(cruz(d, cara)), b = largo * 0.034, k = mas(q, d, a * 0.55); m.quad(q, mas(k, z, b), mas(q, d, a), mas(k, z, -b), c, cara); }
    q = s; e = uni([e[0], e[1] - 0.16, e[2]]);
  }
}

/** Tallo que nace en `p`, sale hacia `n` y cuelga `cae` metros, con hojas pequeñas y flores en la parte soleada. */
export function colgante(m: Malla, p: V3, n: V3, sale: number, cae: number, sem: number, hojas: string[], flores: string[], pocas = 0.35) {
  const r = (k: number) => azar(sem * 5.77 + k * 2.93), N = Math.max(5, Math.round(cae / 0.085)), lado: V3 = [-n[2], 0, n[0]], der = (r(1) - 0.5) * 1.5, onda = r(2) * 6.28;
  const en = (t: number): V3 => { const f = Math.sin(Math.min(1, t * 1.7) * 1.57) * sale; return [p[0] + n[0] * f + lado[0] * (der * t * (1.4 - t) * cae * 0.6 + Math.sin(onda + t * 5) * 0.05), p[1] + 0.22 * Math.sin(Math.min(1, t * 2.4) * Math.PI) - cae * t * t * (1.6 - 0.6 * t), p[2] + n[2] * f + lado[2] * (der * t * (1.4 - t) * cae * 0.6 + Math.sin(onda + t * 5) * 0.05)]; };
  for (let i = 0; i < 6; i++) { const a = en(i / 6), b = en((i + 1) / 6), g = 0.004; m.quad(mas(a, lado, -g), mas(a, lado, g), mas(b, lado, g), mas(b, lado, -g), '#5d5a34', n); }
  for (let i = 1; i < N; i++) for (const l of [-1, 1]) {
    const k = i * 2 + l, o = mas(mas(mas(en(i / N), lado, (r(k + 300) - 0.5) * 0.17), n, (r(k + 340) - 0.4) * 0.12), [0, 1, 0], (r(k + 380) - 0.5) * 0.1), flor = r(k + 40) < pocas, t = (flor ? 0.022 : 0.036) * (0.7 + 0.6 * r(k + 90)), d = uni([lado[0] * l + n[0] * 0.5, 0.25 - r(k + 140) * 0.9, lado[2] * l + n[2] * 0.5]), w = uni(cruz(d, n));
    const T = flor ? flores : hojas, c = matiz(T[Math.floor(r(k + 190) * T.length)], r(k + 240), 0.12).getStyle();
    if (flor) { const x = mas(o, n, 0.02); m.quad(mas(x, lado, -t), mas(x, [0, 1, 0], t), mas(x, lado, t), mas(x, [0, 1, 0], -t), c, n); } else m.quad(o, mas(mas(o, d, t), w, t * 0.34), mas(o, d, t * 2), mas(mas(o, d, t), w, -t * 0.34), c, mas(n, [0, 1, 0], 0.4));
  }
}

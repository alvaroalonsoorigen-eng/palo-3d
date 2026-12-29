import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { DirectionalLight } from 'three';
import { alturaSuelo, dentro, type Datos } from '../datos';
import { LUGARES, URL_, entrada, getUi, setUi, type Lugar } from '../entrada';
import { PUEBLO } from '../pueblo';
import type { Paredes } from './colision';

const OJOS = 1.65, RADIO = 0.35, ANDAR = 4.5, CORRER = 8.5, RAPIDO = 18, VUELO = 85;

function inicio(d: Datos) {
  if (PUEBLO.inicio) { const i = PUEBLO.inicio, g = Math.PI / 180; return { ...i, yaw: i.yaw * g, pitch: i.pitch * g }; }
  let mejor = { x: 0, z: 0, yaw: 0, pitch: 0, dist: Infinity };
  for (const c of d.calles) {
    if (c.tipo === 'footway' || c.tipo === 'track' || c.tipo === 'path') continue;
    for (let k = 0; k + 3 < c.p.length; k += 3) {
      const x = c.p[k], z = c.p[k + 2], dist = Math.hypot(x, z);
      if (dist < mejor.dist) mejor = { x, z, yaw: Math.atan2(-(c.p[k + 3] - x), -(c.p[k + 5] - z)), pitch: 0, dist };
    }
  }
  return mejor;
}

const EDIFICIO_DE: Record<string, string> = {
  'amenity=place_of_worship': 'iglesia', 'amenity=townhall': 'ayuntamiento', 'amenity=school': 'escuelas', 'tourism=museum': 'museo', 'historic=castle': 'palacio',
};
// px, pz: posición del lugar; con dos templos en el pueblo solo cuenta el edificio que está junto a él.
function distEdificio(d: Datos, especial: string, x: number, z: number, px: number, pz: number) {
  let m = Infinity;
  for (const e of d.edificios) {
    if (e.especial !== especial) continue;
    const p = e.p;
    if (Math.hypot(p[0] - px, p[1] - pz) > 45) continue;
    for (let k = 0; k < p.length; k += 2) {
      const ax = p[k], az = p[k + 1], bx = p[(k + 2) % p.length], bz = p[(k + 3) % p.length];
      const ux = bx - ax, uz = bz - az, l2 = ux * ux + uz * uz || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / l2));
      m = Math.min(m, Math.hypot(x - ax - ux * t, z - az - uz * t));
    }
  }
  return m;
}

const CAJAS = new WeakMap<Datos, { c: Datos['calles'][number]; x0: number; x1: number; z0: number; z1: number }[]>();
function cajas(d: Datos) {
  let r = CAJAS.get(d);
  if (!r) CAJAS.set(d, r = d.calles.filter((c) => c.nombre).map((c) => {
    const m = c.ancho / 2 + 3; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let k = 0; k < c.p.length; k += 3) { x0 = Math.min(x0, c.p[k]); x1 = Math.max(x1, c.p[k]); z0 = Math.min(z0, c.p[k + 2]); z1 = Math.max(z1, c.p[k + 2]); }
    return { c, x0: x0 - m, x1: x1 + m, z0: z0 - m, z1: z1 + m };
  }));
  return r;
}

function lugar(d: Datos, x: number, z: number): string {
  const poi = (radio: number) => {
    let n = '', dmin = radio;
    for (const p of d.pois) {
      if (p.tipo === 'place=village' || p.tipo === 'place=square') continue;
      const esp = EDIFICIO_DE[p.tipo];
      const r = esp ? distEdificio(d, esp, x, z, p.x, p.z) : Math.hypot(p.x - x, p.z - z);
      if (r < dmin) { dmin = r; n = p.nombre; }
    }
    return n;
  };
  let mejor = poi(12);
  if (mejor) return mejor;
  for (const z0 of d.zonas) if (z0.nombre && z0.tipo === 'plaza' && dentro(x, z, z0.p)) return z0.nombre;
  mejor = poi(28);
  if (mejor) return mejor;
  let dcalle = Infinity;
  for (const { c, x0, x1, z0, z1 } of cajas(d)) {
    if (x < x0 || x > x1 || z < z0 || z > z1) continue;
    for (let k = 0; k + 3 < c.p.length; k += 3) {
      const ax = c.p[k], az = c.p[k + 2], bx = c.p[k + 3], bz = c.p[k + 5];
      const ux = bx - ax, uz = bz - az, l2 = ux * ux + uz * uz || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / l2));
      const r = Math.hypot(x - ax - ux * t, z - az - uz * t);
      if (r < c.ancho / 2 + 2.5 && r < dcalle) { dcalle = r; mejor = c.nombre!; }
    }
  }
  return mejor;
}

type Vuelo = { l: Lugar; s: number; T: number; x0: number; z0: number; y0: number; x1: number; z1: number; y1: number; yaw0: number; rumbo: number; yaw1: number; pitch0: number; pitch1: number; joroba: number; alto: number };
const suave = (t: number) => { const s = Math.max(0, Math.min(1, t)); return s * s * (3 - 2 * s); };
/** Lleva un ángulo a la vuelta más cercana de otro, para girar siempre por el lado corto. */
const junto = (a: number, b: number) => a + Math.round((b - a) / (2 * Math.PI)) * 2 * Math.PI;

/** Vuelo en arco hasta un lugar: pasa siempre por encima de los montes y acaba mirándolo de frente. */
function trazar(d: Datos, l: Lugar, p: { x: number; z: number; y: number }): Vuelo {
  const g = Math.PI / 180, yaw = l.yaw * g, atras = l.panorama ? 0 : 48, alto = l.panorama ? VUELO : 38;
  const x1 = l.x + Math.sin(yaw) * atras, z1 = l.z + Math.cos(yaw) * atras, lejos = Math.hypot(x1 - p.x, z1 - p.z);
  const y1 = Math.max(alturaSuelo(d, x1, z1), l.panorama ? -1e9 : alturaSuelo(d, l.x, l.z)) + OJOS + alto;
  let joroba = Math.min(40, lejos * 0.1);
  for (let k = 2; k < 39; k++) { const s = k / 40, y = p.y + (y1 - p.y) * s; joroba = Math.max(joroba, (alturaSuelo(d, p.x + (x1 - p.x) * s, p.z + (z1 - p.z) * s) + 45 - y) / (4 * s * (1 - s))); }
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, rumbo = junto(Math.atan2(-(x1 - p.x), -(z1 - p.z)), entrada.yaw);
  return { l, s: 0, T: quieto ? 0.01 : Math.max(2.5, Math.min(9, lejos / 240)), x0: p.x, z0: p.z, y0: p.y, x1, z1, y1, yaw0: entrada.yaw, rumbo: lejos < 60 ? entrada.yaw : rumbo, yaw1: junto(yaw, lejos < 60 ? entrada.yaw : rumbo), pitch0: entrada.pitch, pitch1: l.panorama ? -0.28 : -0.62, joroba: Math.min(joroba, 500), alto };
}

export function Jugador({ datos, paredes, libre, sol }: {
  datos: Datos; paredes: Paredes; libre: (x: number, z: number) => [number, number];
  sol: React.RefObject<DirectionalLight | null>;
}) {
  const { camera, gl } = useThree();
  const sombra = useRef('');
  const pos = useRef({ x: 0, z: 0, y: 0, vuelo: 0, v: 0 });
  const aterrizar = useRef(false), vuelo = useRef<Vuelo | null>(null), altura = useRef(VUELO);
  const reloj = useRef(0), rotulado = useRef([1e9, 0]);
  const limites = useMemo(() => {
    const c = datos.casco;
    // El paseo llega también a los lugares del menú que caen lejos del casco (ermitas).
    const X = LUGARES.map((l) => l.x), Z = LUGARES.map((l) => l.z);
    return { x0: Math.min(c.x0, ...X) - 150, x1: Math.max(c.x0 + (c.nx - 1) * c.paso, ...X) + 150, z0: Math.min(c.z0, ...Z) - 150, z1: Math.max(c.z0 + (c.nz - 1) * c.paso, ...Z) + 150 };
  }, [datos]);

  useEffect(() => {
    const p = URL_.get('pos')?.split(',').map(Number);
    const ini = inicio(datos);
    const [x, z] = libre(p?.[0] ?? ini.x, p?.[1] ?? ini.z);
    pos.current = { x, z, y: alturaSuelo(datos, x, z) + OJOS + (p?.[2] ?? 0), vuelo: p?.[2] ?? 0, v: p?.[2] ?? 0 };
    entrada.yaw = URL_.has('yaw') ? (Number(URL_.get('yaw')) * Math.PI) / 180 : p ? 0 : ini.yaw;
    entrada.pitch = URL_.has('pitch') ? (Number(URL_.get('pitch')) * Math.PI) / 180 : p ? 0 : ini.pitch;
    camera.rotation.order = 'YXZ';
    if (URL_.has('go') || URL_.has('perf')) Object.assign(window, { __jugador: pos.current, __entrada: entrada });
  }, [datos, libre, camera]);

  useFrame((_, dtReal) => {
    const dt = Math.min(dtReal, 0.05);
    const p = pos.current, t = entrada.teclas;
    if (entrada.ir) {
      const l = entrada.ir; entrada.ir = null;
      [p.x, p.z] = libre(l.x, l.z); p.v = p.vuelo = 0; p.y = alturaSuelo(datos, p.x, p.z) + OJOS;
      entrada.yaw = (l.yaw * Math.PI) / 180; entrada.pitch = (l.pitch * Math.PI) / 180;
    }
    if (getUi().dentro) {
      let fwd = (t.has('KeyW') || t.has('ArrowUp') ? 1 : 0) - (t.has('KeyS') || t.has('ArrowDown') ? 1 : 0);
      const giro = (t.has('ArrowLeft') ? 1 : 0) - (t.has('ArrowRight') ? 1 : 0);
      if (giro) { entrada.yaw += giro * 1.7 * dt; entrada.movido = performance.now(); }
      let lado = (t.has('KeyD') ? 1 : 0) - (t.has('KeyA') ? 1 : 0);
      fwd -= entrada.joyY; lado += entrada.joyX;
      const n = Math.hypot(fwd, lado);
      // Tocar los mandos corta el vuelo y devuelve la altura de siempre.
      if (n > 0.01) { vuelo.current = null; entrada.volando = entrada.sobre = null; altura.current = VUELO; }
      if (n > 1) { fwd /= n; lado /= n; }
      const joy = Math.hypot(entrada.joyX, entrada.joyY);
      const prisa = t.has('ShiftLeft') || t.has('ShiftRight') || joy > 0.92;
      const v = (entrada.rapido ? RAPIDO * (prisa ? 1.6 : 1) : prisa ? CORRER : ANDAR) * (entrada.aereo ? 5 : 1);
      if (n > 0.01) {
        entrada.movido = performance.now();
        const s = Math.sin(entrada.yaw), c = Math.cos(entrada.yaw);
        const dx = (-s * fwd + c * lado) * v * dt, dz = (-c * fwd - s * lado) * v * dt;
        if (entrada.aereo) { p.x += dx; p.z += dz; }
        else {
          const k = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2));
          for (let i = 0; i < k; i++) [p.x, p.z] = paredes.mover(p.x, p.z, dx / k, dz / k, RADIO);
        }
        p.x = Math.max(limites.x0, Math.min(limites.x1, p.x));
        p.z = Math.max(limites.z0, Math.min(limites.z1, p.z));
      }
    }
    if (!entrada.aereo) { vuelo.current = null; altura.current = VUELO; }
    else if (entrada.volar) { vuelo.current = trazar(datos, entrada.volar, p); entrada.volando = entrada.volar; entrada.volar = entrada.sobre = null; }
    const w = vuelo.current;
    if (w) {
      w.s = Math.min(1, w.s + dt / w.T);
      const s = suave(w.s);
      p.x = w.x0 + (w.x1 - w.x0) * s; p.z = w.z0 + (w.z1 - w.z0) * s; p.y = w.y0 + (w.y1 - w.y0) * s + w.joroba * 4 * s * (1 - s);
      p.v = p.y - alturaSuelo(datos, p.x, p.z) - OJOS;
      entrada.yaw = w.yaw0 + (w.rumbo - w.yaw0) * suave(w.s / 0.3) + (w.yaw1 - w.rumbo) * suave((w.s - 0.62) / 0.38);
      entrada.pitch = w.pitch0 + (-0.32 - w.pitch0) * suave(w.s / 0.3) + (w.pitch1 + 0.32) * suave((w.s - 0.62) / 0.38);
      if (w.s >= 1) { altura.current = p.v; entrada.sobre = w.l; entrada.volando = null; vuelo.current = null; }
    }
    const vueloObj = entrada.aereo ? altura.current : (URL_.has('pos') ? p.vuelo : 0);
    if (!entrada.aereo && aterrizar.current) { [p.x, p.z] = libre(p.x, p.z); aterrizar.current = false; }
    if (entrada.aereo) aterrizar.current = true;
    if (!w) p.v += (vueloObj - p.v) * Math.min(1, dt * 2.5);
    entrada.x = p.x; entrada.z = p.z;
    const objetivo = alturaSuelo(datos, p.x, p.z) + OJOS + p.v;
    if (!w) p.y += (objetivo - p.y) * Math.min(1, dt * (p.v > 2 ? 30 : 12));
    camera.position.set(p.x, p.y, p.z);
    camera.rotation.set(entrada.pitch, entrada.yaw, 0);
    // Desde el aire no hay nada a menos de un metro: con el plano cercano más lejos, los suelos casi coplanares no parpadean.
    const cerca = p.v > 25 ? 2 : p.v > 8 ? 0.6 : 0.14;
    if (camera.near !== cerca) { camera.near = cerca; camera.updateProjectionMatrix(); }

    const l = sol.current;
    if (l) {
      const gx = Math.round(p.x / 8) * 8, gz = Math.round(p.z / 8) * 8, gy = Math.round(p.y / 5) * 5;
      l.position.set(gx + 122, gy + 172, gz + 87); // el mismo sitio en el que está el sol en la foto del cielo
      l.target.position.set(gx, gy, gz);
      l.target.updateMatrixWorld();
      // El sol no se mueve: la sombra solo se recalcula al cambiar de sitio.
      gl.shadowMap.autoUpdate = false;
      const k = `${gx},${gy},${gz}`;
      if (k !== sombra.current) { sombra.current = k; gl.shadowMap.needsUpdate = true; }
    }

    reloj.current += dt;
    if (reloj.current > 0.4 && Math.hypot(p.x - rotulado.current[0], p.z - rotulado.current[1]) > 0.7) { reloj.current = 0; rotulado.current = [p.x, p.z]; setUi({ lugar: lugar(datos, p.x, p.z) }); }
  });
  return null;
}

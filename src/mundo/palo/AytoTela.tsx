/** Telas y carteles del Ayuntamiento de Palo: las tres banderas y lo que lleva letra, con una sola textura y una sola llamada de dibujo.
 *  Orden de las banderas visto en Street View (abril de 2025): España, Aragón y Unión Europea. La lámina la hace scripts/banderas.py. */
import { useEffect, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { BufferGeometry, DoubleSide, Float32BufferAttribute, MeshStandardMaterial, SRGBColorSpace, TextureLoader } from 'three';
import { TACTIL } from '../../entrada';
import { AYTO, AYTO_Y0, MASTILES, MURO_B, SOPORTE } from './aytoDatos';
import TELAS from './banderasTela.json';

type V3 = [number, number, number];
type P2 = [number, number];
/** Plano de fachada: s a lo largo (de izquierda a derecha visto de frente), h en alto y v hacia fuera. */
const plano = (a: P2, b: P2, y: number) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n: P2 = [-u[1], u[0]]; return { n, u, en: (s: number, h: number, v: number): V3 => [a[0] + u[0] * s + n[0] * v, y + h, a[1] + u[1] * s + n[1] * v] }; };
type Plano = ReturnType<typeof plano>;
const W = 2048, H = 1366;

function geometria(suelo: (x: number, z: number) => number) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], E = plano(AYTO[0], AYTO[1], AYTO_Y0), S = plano(AYTO[3], AYTO[0], AYTO_Y0);
  const punto = (p: V3, x: number, y: number) => { pos.push(...p); uv.push(x / W, 1 - y / H); return pos.length / 3 - 1; };
  /** Bandera sin viento: la caída ya viene calculada (scripts/banderas/caida.mjs), cogida al mástil por la vaina y a plomo desde ahí. */
  // En la foto la vaina no empieza en la misma punta: la de España, casi; las otras dos, un palmo más abajo.
  const BAJA = [0.02, 0.1, 0.1], normales: [number, V3][] = [];
  const bandera = (k: number, x0: number, y0: number) => {
    const { nu, nv, p, n } = TELAS[k], b = MASTILES[k], [s, h, v] = b.map((w, i) => w + (SOPORTE[i] - w) * BAJA[k]), base = pos.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const q = (j * (nu + 1) + i) * 3, o = punto(E.en(s + p[q] / 1000, h + p[q + 1] / 1000, v + p[q + 2] / 1000), x0 + 4 + (i / nu) * 1016, y0 + 3 + (j / nv) * 677);
      normales.push([o, [E.u[0] * n[q] + E.n[0] * n[q + 2], n[q + 1], E.u[1] * n[q] + E.n[1] * n[q + 2]].map((w) => w / 100) as V3]);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  };
  bandera(0, 0, 0); bandera(1, 1024, 0); bandera(2, 0, 683);
  /** Cartel plano: rectángulo de la lámina sobre una pared. */
  const cartel = (P: Plano, s0: number, s1: number, h0: number, h1: number, v: number, x: number, y: number, w: number, h: number) => { const a = punto(P.en(s0, h0, v), x, y + h), b = punto(P.en(s1, h0, v), x + w, y + h), c = punto(P.en(s1, h1, v), x + w, y), d = punto(P.en(s0, h1, v), x, y); idx.push(a, b, c, a, c, d); };
  /** Canto liso de un cartel con grueso, con el color de su borde. */
  const canto = (P: Plano, s0: number, s1: number, h0: number, h1: number, v0: number, v1: number, x: number, y: number) => { for (const [a, b] of [[[s0, h0], [s1, h0]], [[s1, h0], [s1, h1]], [[s1, h1], [s0, h1]], [[s0, h1], [s0, h0]]]) { const p = [punto(P.en(a[0], a[1], v0), x, y), punto(P.en(b[0], b[1], v0), x, y), punto(P.en(b[0], b[1], v1), x, y), punto(P.en(a[0], a[1], v1), x, y)]; idx.push(p[0], p[1], p[2], p[0], p[2], p[3]); } };
  cartel(E, 12.66, 13.24, 1.95, 2.337, 0.045, 1034, 693, 480, 320); canto(E, 12.68, 13.22, 1.97, 2.317, 0, 0.043, 1270, 698);
  // Aviso del balcón y el de debajo de la ventana de la terraza: en la foto solo se distingue el escudo; el texto no se lee y va en renglones.
  cartel(E, 8.56, 8.84, 3.5, 3.7, -0.285, 1784, 853, 254, 180); cartel(S, 6.68, 7.08, 0.74, 1.02, 0.045, 1784, 853, 254, 180); canto(S, 6.68, 7.08, 0.74, 1.02, 0, 0.044, 1800, 860);
  // Casita de libros: rótulos del dintel, del frontón y del pie.
  { const s = 2.87, [x, , z] = E.en(s, 0, 0.3), g = suelo(x, z) - AYTO_Y0; cartel(E, s - 0.29, s + 0.29, g + 1.43, g + 1.496, 0.443, 1534, 693, 504, 60); cartel(E, s - 0.085, s + 0.085, g + 1.5, g + 1.67, 0.447, 1534, 763, 240, 240); cartel(E, s - 0.21, s + 0.03, g + 0.68, g + 0.755, 0.424, 1784, 763, 254, 80); }
  // Tres láminas turísticas en el muro alto, junto a la terraza.
  { const P = plano(MURO_B[1], MURO_B[2], 0), L = Math.hypot(MURO_B[2][0] - MURO_B[1][0], MURO_B[2][1] - MURO_B[1][1]), alDerecho = P.n[0] > 0, c = alDerecho ? P : plano(MURO_B[2], MURO_B[1], 0), de = alDerecho ? 1.71 : L - 2.87;
    for (let k = 0; k < 3; k++) { const s0 = de + k * 0.39, s1 = s0 + 0.375; cartel(c, s0, s1, 6.0, 6.535, 0.15, 1034 + k * 235, 1043, 220, 313); canto(c, s0, s1, 6.0, 6.535, 0.11, 0.149, 1040 + k * 235, 1350); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); for (const [k, v] of normales) g.attributes.normal.setXYZ(k, ...v); return g;
}

export function AytoTela({ suelo }: { suelo: (x: number, z: number) => number }) {
  const { gl, invalidate } = useThree(), [m, setM] = useState<{ g: BufferGeometry; t: MeshStandardMaterial } | null>(null);
  useEffect(() => {
    let fin = false; const n = TACTIL ? 'telas-movil' : 'telas', u = document.getElementById('telas-ayto')?.textContent || `${import.meta.env.BASE_URL}ayto/${n}.webp`;
    const pide = () => new TextureLoader().load(u, (map) => {
      if (fin) return map.dispose(); map.colorSpace = SRGBColorSpace; map.anisotropy = TACTIL ? 4 : 8;
      setM({ g: geometria(suelo), t: new MeshStandardMaterial({ map, side: DoubleSide, alphaTest: 0.5, roughness: 0.85, metalness: 0 }) }); gl.shadowMap.needsUpdate = true; invalidate();
    }, undefined, () => { if (!fin) setTimeout(pide, 8000); });
    const e = setTimeout(pide, 1200); return () => { fin = true; clearTimeout(e); };
  }, [suelo, gl, invalidate]);
  useEffect(() => () => { m?.g.dispose(); m?.t.map?.dispose(); m?.t.dispose(); }, [m]);
  return m ? <mesh geometry={m.g} material={m.t} castShadow receiveShadow name="ayto-telas" /> : null;
}

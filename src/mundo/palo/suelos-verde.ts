/** Arbolado de Palo: [x, z, radio, especie, alto en metros]. Lo escribe scripts/palo_verde.py. */
import type { Arbol } from '../verde/Arboles';
import type { Porte } from '../verde/portes';

type Tono = [number, number, number];
/** Pinar y carrasca salen verde oscuro y apagado en la foto aérea. */
const ESPECIES: [Porte, Tono][] = [['frutal', [0.95, 0.95, 0.95]], ['generico', [0.78, 0.84, 0.9]], ['chopo', [0.85, 0.9, 0.9]], ['cipres', [1, 1, 1]], ['encina', [0.72, 0.78, 0.9]], ['arbusto', [0.8, 0.84, 0.88]], ['pino', [0.74, 0.8, 0.86]], ['olivo', [1, 1, 1]], ['podado', [1, 1, 1]]];
export const dePalo = (l: number[][]): Arbol[] => l.map(([x, z, r, t, h]) => ({ x, z, r, h, porte: ESPECIES[t][0], tono: ESPECIES[t][1] }));

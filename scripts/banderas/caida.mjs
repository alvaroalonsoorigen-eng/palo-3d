// Calcula cómo caen las tres banderas del Ayuntamiento, colgadas de sus mástiles inclinados y sin viento, y lo guarda para la web.
// Uso: node scripts/banderas/caida.mjs (Node 22.18 o posterior). Ejes: x a lo largo de la fachada, y hacia arriba, z hacia la calle.
import { writeFileSync } from 'node:fs';
import { empaqueta, telaCaida } from './tela.ts';
import { MASTILES, SOPORTE } from '../../src/mundo/palo/aytoDatos.ts';
const PAÑO = [[1.5, 1.02, 3], [1.46, 1.0, 8], [1.4, 0.96, 5]];
const HAZ = [[[0, 0.09, 0], [0.8, 0.16, 0], [1.6, 0.12, 0], [2.4, 0.07, 0]], [[0, 0.08, 0], [0.8, 0.13, 0.01], [1.6, 0.11, 0.02], [2.4, 0.06, 0.02]], [[0, 0.09, 0], [0.8, 0.17, 0.02], [1.6, 0.13, 0.03], [2.4, 0.05, 0.03]]];
const t = MASTILES.map((b, k) => { const asta = SOPORTE.map((v, i) => v - b[i]), [largo, alto, semilla] = PAÑO[k]; return empaqueta(telaCaida({ largo, alto, asta, semilla, radio: 0.02, haz: HAZ[k], nu: 44, nv: 36, pasos: 1400 })); });
writeFileSync(new URL('../../src/mundo/palo/banderasTela.json', import.meta.url), JSON.stringify(t) + '\n');
for (const q of t) { const y = q.p.filter((_, i) => i % 3 === 1), x = q.p.filter((_, i) => i % 3 === 0), z = q.p.filter((_, i) => i % 3 === 2); console.log('caída', Math.min(...y), 'x', Math.min(...x), Math.max(...x), 'z', Math.min(...z), Math.max(...z)); }

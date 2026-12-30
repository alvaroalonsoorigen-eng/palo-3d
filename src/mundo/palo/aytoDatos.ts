/** Medidas del Ayuntamiento que comparten la obra (plaza.ts, que se cuece) y las telas y carteles (AytoTela.tsx, que se dibujan en vivo). */
type P2 = [number, number];
/** Esquinas: sureste, noreste, noroeste y suroeste. */
export const AYTO: [P2, P2, P2, P2] = [[-28.87, 10.65], [-31.8, -3.3], [-42.3, -1.3], [-39.37, 12.66]];
/** Cota de la coronación del zócalo de la fachada. */
export const AYTO_Y0 = 5.45;
/** En la fachada de la plaza: [a lo largo, alto, hacia fuera]. Soporte en el fondo del hueco del balcón y puntas de los mástiles de España, Aragón y la Unión Europea. */
export const SOPORTE: [number, number, number] = [6.08, 3.72, -0.3];
export const MASTILES: [number, number, number][] = [[5.98, 5.74, 1.3], [6.5, 5.72, 1.33], [7.02, 5.66, 1.33]];
/** Muro alto de la plaza, de norte a sur, desde la terraza del Ayuntamiento. */
export const MURO_B: P2[] = [[-33.82, 16.44], [-32.7, 18], [-31, 22.6], [-28.7, 28.2], [-26.9, 33.3], [-23.6, 42]];

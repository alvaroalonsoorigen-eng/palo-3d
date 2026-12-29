import type { Lugar } from './entrada';

type Acera = { ancho: number; alto: number; color: string; mat: 'hormigon' | 'adoquin' | 'baldosa'; firme: number };
type Firme = { color: string; mat: 'asfalto' | 'hormigon' | 'adoquin' | 'tierra'; sobre: number };
/** Todo lo que cambia de un pueblo a otro. El resto del motor es común. */
export const PUEBLO: {
  nombre: string; clave: string; sub: string; escudo: string; creditoEscudo: string; saltos: string;
  inicio: { x: number; z: number; yaw: number; pitch: number } | null; lugares: Lugar[];
  /** Calles o puntos que se cargan en 2K al acercarse. */
  fino: { calles: RegExp; puntos: [number, number][] };
  firmes: [RegExp, Firme][]; aceras: [RegExp, Acera][];
  /** Zonas donde la calle llega lisa a la pared aunque el resto lleve acera. */
  sinAcera?: (x: number, z: number) => boolean;
  /** Página de texto con lo que se puede visitar. */
  guia?: string;
} = {
  nombre: 'Palo', clave: 'palo', sub: 'Sobrarbe, Huesca', escudo: 'Icono de Palo 3D', creditoEscudo: 'Icono propio de Palo 3D; no es un escudo oficial.',
  guia: './que-ver-en-palo/',
  saltos: 'la iglesia, la plaza Mayor, el lavadero, las ermitas y el santuario de Bruis',
  inicio: { x: -22, z: 16, yaw: 55, pitch: 8 },
  lugares: [
    { nombre: 'Plaza Mayor y Ayuntamiento', que: 'El centro del pueblo y su fuente', x: -22, z: 16, yaw: 55, pitch: 8 },
    { nombre: 'Iglesia de San Martín', que: 'La parroquia y el crucero', x: -91, z: 36.2, yaw: 53, pitch: 17 },
    { nombre: 'Lavadero', que: 'Al final de la calle Lavadero', x: 57, z: -64.5, yaw: -58, pitch: 4 },
    { nombre: 'Santuario de Bruis', que: 'A un kilómetro del pueblo', x: 911, z: -307, yaw: -60, pitch: 8 },
    { nombre: 'Ermita de San Clemente', que: 'Románica, del siglo XI', x: -577, z: -112, yaw: -45, pitch: 10 },
    { nombre: 'Ermita de Santa Brígida', que: 'Junto a la carretera de Ligüerre', x: -84.5, z: 1106, yaw: -106, pitch: 8 },
    { nombre: 'Ermita de Santa Bárbara', que: 'En el monte, al oeste', x: -1031.5, z: 483, yaw: -118, pitch: 12 },
    { nombre: 'Piscinas', que: 'Las municipales, en la calle Nueva', x: -13.2, z: 197, yaw: -35, pitch: -6 },
    { nombre: 'Embalse de Mediano', que: 'La presa y la torre sumergida, desde el monte', x: -2230, z: 830, yaw: 97, pitch: -12, panorama: true },
    { nombre: 'Casa Viú', que: 'Escudo y paso elevado, calle La Meca', x: 20.2, z: -20.8, yaw: 27, pitch: 10 },
  ],
  fino: { calles: /^$/, puntos: [[-22, 16], [-91, 36.2], [57, -64.5], [-29, -24], [2, 120]] },
  firmes: [],
  aceras: [],
};

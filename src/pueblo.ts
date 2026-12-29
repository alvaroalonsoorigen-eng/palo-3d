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
  saltos: 'la iglesia, la plaza Mayor, el lavadero y las calles del pueblo',
  inicio: { x: -22, z: 16, yaw: 55, pitch: 8 },
  lugares: [
    { nombre: 'Plaza Mayor y Ayuntamiento', que: 'El centro del pueblo', x: -22, z: 16, yaw: 55, pitch: 8 },
    { nombre: 'Iglesia de San Martín', que: 'Iglesia parroquial', x: -91, z: 36.2, yaw: 53, pitch: 17 },
    { nombre: 'Lavadero', que: 'Al final de la calle Lavadero', x: 57, z: -64.5, yaw: -58, pitch: 4 },
    { nombre: 'Calle San Victorián', que: 'Hacia el norte', x: -29, z: -24, yaw: 5, pitch: 4 },
    { nombre: 'Calle Barrio', que: 'La entrada desde el sur', x: 2, z: 120, yaw: 14, pitch: 3 },
  ],
  fino: { calles: /^$/, puntos: [[-15, 15.3], [-91, 28], [-29, -24], [2, 120]] },
  firmes: [],
  aceras: [],
};

/** Edificios singulares hechos a mano. Vacío hasta que se modelen; un archivo por edificio. */
import { mallaPiedraIglesia } from './palo/iglesiaDetallePiedra';
import { mallaErmitasSur } from './palo/ermitas-sur';
import { mallaIglesia } from './palo/iglesia';
import { mallaPorticoIglesia } from './palo/iglesiaDetallePortico';
import { mallaCampanarioIglesia } from './palo/iglesiaDetalleCampanario';
import { mallaAtrioIglesia } from './palo/iglesiaDetalleAtrio';
import { mallaCalleIglesia } from './palo/iglesiaCalle';
import { mallaEntornoIglesia } from './palo/iglesiaEntorno';
import { mallaTrasera } from './palo/iglesiaTrasera';
import { mallaPlazaPalo } from './palo/plaza';
import { mallaNorte, SUSTITUIDAS_NORTE } from './palo/norte';
import { mallaSur, SUR_SUSTITUIDAS } from './palo/sur';
import { mallaRincones } from './palo/rincones';
import type { Malla } from './malla';
import type { Segmento } from './edificios';

/** Parcelas del Catastro que se sustituyen por el modelo hecho a mano. */
const SUSTITUIDAS = new Set<string>(['2994201BG7829S', '22236A00100004', '2994601BG7829S', ...SUSTITUIDAS_NORTE, ...SUR_SUSTITUIDAS]);
export const esMonumento = (id: string) => SUSTITUIDAS.has(id.split('_')[0]) || SUSTITUIDAS.has(id);
type Hace = (m: Malla, d: Malla, suelo: (x: number, z: number) => number) => Segmento[];
const HECHOS: Hace[] = [mallaIglesia, mallaPiedraIglesia, mallaPorticoIglesia, mallaCampanarioIglesia, mallaAtrioIglesia, mallaEntornoIglesia, (m, d) => { mallaTrasera(m, d); return []; }, mallaCalleIglesia, mallaPlazaPalo, mallaNorte, mallaSur, mallaErmitasSur, mallaRincones];
export function mallaMonumentos(m: Malla, d: Malla, suelo: (x: number, z: number) => number, fino?: Malla): Segmento[] { return HECHOS.flatMap((hace) => hace(m, fino ?? d, suelo)); }

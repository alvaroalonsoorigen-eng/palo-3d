/** Suelos dibujados a mano (explanadas, césped, parterres), vistos en foto. */
export const SUELOS: { p: number[]; c: string; mat: number; sobre: number }[] = [
  { p: [-14.2, 170.6, -6, 168.2, -1.3, 170, 3.2, 177.7, 4, 185, 6.6, 191.2, 8.9, 193.3, 11.9, 208.4, -9.3, 211.8, -12.6, 201.6, -14.2, 177.7], c: '#b3a698', mat: -19, sobre: 0 }, // recinto de las piscinas y pista: sin matas (lo dibuja palo/piscinas.ts)
];
/** Explanadas pavimentadas que no cubre ningún eje de calle. */
export const RELLENOS: number[][] = [
  [-57, -80, -51.5, -85, -48.3, -82, -44, -76, -37.5, -79, -35.2, -71, -36, -66, -39, -63, -34.5, -53, -37, -53, -44, -55.5, -46.5, -61.5, -53, -59.5, -56, -66, -56.6, -75], // explanada del norte
  [-34, -9, -28, -12, -27, -27, -30.5, -28, -33.5, -20], // ensanche de San Victorián con La Virgen
  [-43.5, 20.5, -39, 20.5, -35.5, 26, -34, 29, -40.5, 27, -43.7, 33.7, -40.7, 44, -37.7, 51, -41, 52, -48, 47, -52, 48.5, -51, 41, -47.5, 36, -45, 31, -44, 26], // patio de paso detrás de Mayor 2
  [-26.6, -28, -19, -28.6, -16, -18.5, -26.6, -15.5], // solar con losa junto a San Victorián
  [32.5, -26, 41, -28.5, 41.5, -38, 39.5, -39], // losa detrás de la calle Baja
  [-43, 74, -36, 72, -33, 86, -38, 90, -41, 84], // explanada de la casa de La Iglesia
  [-26, 112, -18, 111, -17, 116, -20, 121], // entrada de garaje en La Iglesia
  [-18.5, 150.5, -16, 148.6, -13.8, 151, -13, 157, -14.2, 163, -16.8, 163, -17, 156], // rellano del banco de piedra
  [18.8, -13, 19, -22, 24.5, -28.5, 32, -23.5, 30.4, -16, 32, -11.5, 24, -7.5, 19, -5], // ensanche de la calle Baja
  [1, 114, 3.8, 116.8, 11.2, 114.5, 11, 131, 6, 130, 1.5, 122], // hormigón ante el parque infantil
  [-5, 210.6, 8, 206.2, 11.8, 208.6, 14, 212, 14, 217.4, 1, 217, -3, 214], // aparcamiento de la pista
  [-50.3, 16.7, -40.5, 13.6, -39.6, 18.6, -45, 19, -52, 18.8], // adoquín hasta la portada de 2994901 (Street View P04)
  [-33.1, -8.4, -38.7, -16.8, -38.6, -20.7, -35.3, -20.1, -31, -12.5], // losas ante la casa blanca de La Virgen (Street View P05)
  [38.4, -57.5, 40, -52.9, 39.6, -47.4, 42.5, -45.5, 49, -54.5, 45.6, -59], // pavimento hasta la fachada de Lavadero 1 (Street View P13)
];

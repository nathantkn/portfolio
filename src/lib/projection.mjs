/**
 * The world map's projection, shared by the shape generator
 * (`scripts/build-world.mjs`) and the marker placement (`WorldMap.astro`) so
 * the two can never drift apart.
 *
 * Miller cylindrical: a flat, rectangular map like a web map, with less polar
 * stretching than Mercator. Fitted so ±180° spans the 1000-unit width and the
 * top edge sits at 84°N (just above Greenland). The 500-unit height then ends
 * near 58°S, just below Tierra del Fuego; Antarctica isn't drawn.
 */

const RAD = Math.PI / 180;

/** Top edge of the map, in degrees latitude. */
export const TOP_LAT = 84;

/**
 * Raw Miller projection, radians-ish units.
 * @param {number} lon degrees
 * @param {number} lat degrees
 * @returns {[number, number]}
 */
function miller(lon, lat) {
  return [lon * RAD, 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * RAD))];
}

/** Scale and translate into the 1000×500 viewBox: screen = [tx + k·x, ty − k·y]. */
export const K = 1000 / (2 * Math.PI);
export const TX = 500;
export const TY = K * miller(0, TOP_LAT)[1];

/**
 * Lon/lat (degrees) to viewBox coordinates.
 * @param {number} lon
 * @param {number} lat
 * @returns {[number, number]}
 */
export function project(lon, lat) {
  const [x, y] = miller(lon, lat);
  return [TX + K * x, TY - K * y];
}

/**
 * Latitude (degrees) at a viewBox y: the inverse, for the bottom edge.
 * @param {number} y
 */
export function latAtY(y) {
  const my = (TY - y) / K;
  // y = 1.25·ln(tan(π/4 + 0.4φ))  ⇒  φ = 2.5·(atan(e^(y/1.25)) − π/4)
  return (2.5 * (Math.atan(Math.exp(my / 1.25)) - Math.PI / 4)) / RAD;
}

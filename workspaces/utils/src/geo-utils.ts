/**
 * Geographic helpers.
 *
 * @module
 */

/** Mean Earth radius in kilometers. */
const RADIUS = 6371;
/** Degrees → radians multiplier. */
const RAD = Math.PI / 180;

/**
 * Calculates the great-circle distance ("as the crow flies") between two points on the Earth's surface
 * given their latitude and longitude, using the haversine formula.
 *
 * @param lat1 Latitude of the first point in decimal degrees.
 * @param lon1 Longitude of the first point in decimal degrees.
 * @param lat2 Latitude of the second point in decimal degrees.
 * @param lon2 Longitude of the second point in decimal degrees.
 * @returns The great-circle distance between the two points in kilometers.
 *
 * @example
 * ```ts
 * import { assertAlmostEquals } from "@std/assert";
 *
 * // Paris → London
 * assertAlmostEquals(calcCrow(48.8566, 2.3522, 51.5074, -0.1278), 343.5, 0.5);
 * ```
 */
export function calcCrow(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const sinDLat = Math.sin((lat2 - lat1) * RAD * 0.5);
    const sinDLon = Math.sin((lon2 - lon1) * RAD * 0.5);

    const a = sinDLat * sinDLat +
        sinDLon * sinDLon * Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD);

    // asin(sqrt(a)) === atan2(sqrt(a), sqrt(1 - a)) for a in [0, 1], but needs one sqrt less.
    // `a` is clamped because rounding can push it slightly above 1 for antipodal points.
    return RADIUS * 2 * Math.asin(Math.sqrt(a > 1 ? 1 : a));
}

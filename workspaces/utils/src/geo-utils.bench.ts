import { calcCrow } from "./geo-utils.ts";

const RADIUS = 6371; // km
const RAD_TO_DEG_RATIO = 180 / Math.PI;
/** Previous `toRadians` (division) used by the previous implementation. */
const toRadians = (degrees: number): number => degrees / RAD_TO_DEG_RATIO;

/** Previous implementation kept as baseline. */
function calcCrowOld(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const lat1r = toRadians(lat1);
    const lat2r = toRadians(lat2);

    const sinDLat = Math.sin(dLat * 0.5);
    const sinDLon = Math.sin(dLon * 0.5);

    const a = sinDLat * sinDLat +
        sinDLon * sinDLon * Math.cos(lat1r) * Math.cos(lat2r);

    return RADIUS * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

// ---------------------------------------------------------------------------
// Benchmark pairs (diverse latitudes / longitudes)
// ---------------------------------------------------------------------------

const pairs: [number, number, number, number][] = [
    [48.8566, 2.3522, 51.5074, -0.1278], // Paris → London
    [40.7128, -74.0060, 34.0522, -118.2437], // New York → Los Angeles
    [35.6762, 139.6503, 22.3193, 114.1694], // Tokyo → Hong Kong
    [-33.8688, 151.2093, -37.8136, 144.9631], // Sydney → Melbourne
    [0.0, 0.0, 0.0, 0.0], // edge: identical points
    [90.0, 0.0, -90.0, 0.0], // edge: poles
];

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

Deno.bench("calcCrow old", { group: "geo-utils.calcCrow", baseline: true }, () => {
    for (let i = 0; i < 100; i++) {
        for (const [lat1, lon1, lat2, lon2] of pairs) sink = (sink + (calcCrowOld(lat1, lon1, lat2, lon2))) | 0;
    }
});
Deno.bench("calcCrow new", { group: "geo-utils.calcCrow" }, () => {
    for (let i = 0; i < 100; i++) {
        for (const [lat1, lon1, lat2, lon2] of pairs) sink = (sink + (calcCrow(lat1, lon1, lat2, lon2))) | 0;
    }
});

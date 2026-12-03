import { VoronoiTexture } from "./voronoi-texture.ts";
import { generateVoronoiDataOld } from "./voronoi-texture.baseline.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

Deno.bench("generateVoronoiData old", { group: "VoronoiTexture.generateVoronoiData", baseline: true }, () => {
    sink = (sink + generateVoronoiDataOld(128, 64, 25, 1).maxDist) | 0;
});
Deno.bench("generateVoronoiData new", { group: "VoronoiTexture.generateVoronoiData" }, () => {
    sink = (sink + VoronoiTexture.generateVoronoiData(128, 64, 25, 1).maxDist) | 0;
});

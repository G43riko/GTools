import { Color } from "@g43/tools";
import { VoronoiTexture } from "../../common/voronoi/voronoi-texture.ts";
import { VoronoiDataCanvasRendererOld } from "./voronoi-data-canvas-renderer.baseline.ts";
import { VoronoiDataCanvasRenderer } from "./voronoi-data-canvas-renderer.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

const data = VoronoiTexture.generateVoronoiData(256, 256, 40, 3);

Deno.bench("getImageDataFromVoronoiData (cells) old", { group: "cells", baseline: true }, () => {
    sink = (sink + VoronoiDataCanvasRendererOld.getImageDataFromVoronoiData(data)[100]) | 0;
});
Deno.bench("getImageDataFromVoronoiData (cells) new", { group: "cells" }, () => {
    sink = (sink + VoronoiDataCanvasRenderer.getImageDataFromVoronoiData(data)[100]) | 0;
});

Deno.bench("getImageDataFromVoronoiData (shaded) old", { group: "shaded", baseline: true }, () => {
    sink = (sink + VoronoiDataCanvasRendererOld.getImageDataFromVoronoiData(data, Color.RED)[100]) | 0;
});
Deno.bench("getImageDataFromVoronoiData (shaded) new", { group: "shaded" }, () => {
    sink = (sink + VoronoiDataCanvasRenderer.getImageDataFromVoronoiData(data, Color.RED)[100]) | 0;
});

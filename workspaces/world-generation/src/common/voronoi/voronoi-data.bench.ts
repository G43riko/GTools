import { SimpleVector } from "@g43/math";
import type { ReadonlySimpleVector2 } from "@g43/types";
import { DelaunatorHolder } from "../delaunator-holder.ts";
import { JitterGrid } from "../jitter-grid.ts";
import { Voronoi } from "./voronoi.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

const voronoi = Voronoi.fromDelaunator(
    DelaunatorHolder.fromJitter(JitterGrid.createJitterGrid({ x: 40, y: 40 }, 10, 1)).delaunator,
);

/** Previous implementation (spread in reduce; x and y swapped). */
function getCellsVerticesOld(): readonly ReadonlySimpleVector2[][] {
    return voronoi.cells.v.reduce<ReadonlySimpleVector2[][]>((acc, cellVertices) => {
        if (cellVertices.length < 3) {
            return acc;
        }
        return [
            ...acc,
            cellVertices.map((vertexIndex) => {
                const vertex = voronoi.vertices.p[vertexIndex];
                return SimpleVector.create2(vertex[1], vertex[0]);
            }),
        ];
    }, []);
}

Deno.bench("VoronoiDataHolder.getCellsVertices old", { group: "getCellsVertices", baseline: true }, () => {
    sink = (sink + getCellsVerticesOld().length) | 0;
});
Deno.bench("VoronoiDataHolder.getCellsVertices new", { group: "getCellsVertices" }, () => {
    sink = (sink + voronoi.getCellsVertices().length) | 0;
});

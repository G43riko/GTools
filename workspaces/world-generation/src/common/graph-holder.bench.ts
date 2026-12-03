import { GraphHolder } from "./graph-holder.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

/** Previous implementation of the adjacency building in `GraphHolder.from` (pushed duplicates for shared edges). */
function buildAdjacencyOld(
    vertexCount: number,
    edges: readonly [number, number][],
    cells: readonly number[][],
): number {
    const vertexNeighbors: number[][] = Array.from({ length: vertexCount }, () => []);
    const vertexEdges: number[][] = Array.from({ length: vertexCount }, () => []);
    const vertexCells: number[][] = Array.from({ length: vertexCount }, () => []);
    const cellVertices: number[][] = Array.from({ length: cells.length }, () => []);
    const cellNeighbors: number[][] = Array.from({ length: cells.length }, () => []);
    const edgeCells = Array.from<[number, number]>({ length: edges.length }).fill([-1, -1]);

    cells.forEach((edgesIds, cellIndex) => {
        edgesIds.forEach((edgeId) => {
            const border = edges[edgeId];
            vertexNeighbors[border[0]].push(border[1]);
            vertexNeighbors[border[1]].push(border[0]);
            vertexEdges[border[0]].push(edgeId);
            vertexEdges[border[1]].push(edgeId);
            if (cellVertices[cellIndex].indexOf(border[0]) === -1) cellVertices[cellIndex].push(border[0]);
            if (cellVertices[cellIndex].indexOf(border[1]) === -1) cellVertices[cellIndex].push(border[1]);
            if (vertexCells[border[0]].indexOf(cellIndex) === -1) vertexCells[border[0]].push(cellIndex);
            if (vertexCells[border[1]].indexOf(cellIndex) === -1) vertexCells[border[1]].push(cellIndex);
            const current = edgeCells[edgeId];
            if (current[0] === -1) edgeCells[edgeId] = [cellIndex, current[1]];
            else if (current[1] === -1) edgeCells[edgeId] = [current[0], cellIndex];
            else throw new Error("Edge is in more than two cells");
        });
    });
    edgeCells.forEach(([cellA, cellB]) => {
        if (cellA < 0 || cellB < 0) return;
        cellNeighbors[cellA].push(cellB);
        cellNeighbors[cellB].push(cellA);
    });

    return vertexNeighbors.length + cellNeighbors.length;
}

// grid of N×N square cells
const N = 40;
const vertices = Array.from({ length: (N + 1) * (N + 1) }, (_, i) => ({ x: i % (N + 1), y: Math.floor(i / (N + 1)) }));
const edges: [number, number][] = [];
const horizontal = (x: number, y: number) => y * N + x;
const verticalOffset = (N + 1) * N;
const vertical = (x: number, y: number) => verticalOffset + y * (N + 1) + x;
for (let y = 0; y <= N; y++) for (let x = 0; x < N; x++) edges.push([y * (N + 1) + x, y * (N + 1) + x + 1]);
for (let y = 0; y < N; y++) for (let x = 0; x <= N; x++) edges.push([y * (N + 1) + x, (y + 1) * (N + 1) + x]);
const cells: number[][] = [];
for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
        cells.push([horizontal(x, y), vertical(x + 1, y), horizontal(x, y + 1), vertical(x, y)]);
    }
}

Deno.bench("GraphHolder.from old", { group: "GraphHolder.from", baseline: true }, () => {
    sink = (sink + buildAdjacencyOld(vertices.length, edges, cells)) | 0;
});
Deno.bench("GraphHolder.from new", { group: "GraphHolder.from" }, () => {
    sink = (sink + GraphHolder.from(vertices, edges, cells).vertices.length) | 0;
});

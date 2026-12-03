import type { Grid2Holder } from "@g43/tools";
import type { Pair, ReadonlyPair, ReadonlySimpleVector2 } from "@g43/types";
import Delaunator from "delaunator";
import type { GraphCellId, GraphVertexId } from "./graph-holder.ts";
import type { JitterGrid } from "./jitter-grid.ts";

/**
 * Delaunay triangulation (via the `delaunator` package) with convenience accessors.
 *
 * Index arrays follow the delaunator conventions: half-edge `e` starts at vertex `triangleIndices[e]`, belongs to
 * triangle `⌊e / 3⌋` and its twin is `halfEdgeIndices[e]` (`-1` on the hull).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 * import Delaunator from "delaunator";
 *
 * const holder = new DelaunatorHolder(new Delaunator([0, 0, 10, 0, 0, 10, 10, 10]));
 * assertEquals(holder.vertices.length, 4);
 * assertEquals(holder.triangleIndices.length / 3, 2);
 * ```
 */
export class DelaunatorHolder {
    /** The triangulation. */
    public readonly delaunator: Delaunator<number[]>;
    /** Vertex indices of the convex hull (counter-clockwise). */
    public readonly hullIndices: readonly number[];
    /** Vertex index where every half-edge starts (three per triangle). */
    public readonly triangleIndices: readonly number[];
    /** Twin half-edge of every half-edge (`-1` for hull edges). */
    public readonly halfEdgeIndices: readonly number[];
    /** Input points. */
    public readonly vertices: readonly ReadonlySimpleVector2[];

    /** Creates vertex array. */
    private createVertexArray(): readonly ReadonlySimpleVector2[] {
        const result = new Array<ReadonlySimpleVector2>();

        for (let i = 0; i < this.delaunator.coords.length; i += 2) {
            result.push({
                x: this.delaunator.coords[i],
                y: this.delaunator.coords[i + 1],
            });
        }

        return result;
    }

    /** Creates a new `DelaunatorHolder`. */
    public constructor(
        delaunator: Delaunator<number[]>,
    ) {
        this.delaunator = delaunator;
        // Assigned here: as a field initializer it ran before `delaunator` was set, so every construction threw.
        this.vertices = this.createVertexArray();
        this.hullIndices = Array.from(this.delaunator.hull);
        this.triangleIndices = Array.from(this.delaunator.triangles);
        this.halfEdgeIndices = Array.from(this.delaunator.halfedges);
    }

    /**
     * Triangulates the points of a jitter grid plus a ring of boundary points around it.
     *
     * @param jitter - Source points.
     * @param totalOffset - Offset added to all points.
     * @returns The triangulation.
     */
    public static fromJitter(jitter: JitterGrid, totalOffset?: number): DelaunatorHolder {
        function rn(v: number, d = 0): number {
            const m = 10 ** d;

            return Math.round(v * m) / m;
        }

        function getBoundaryPoints(width: number, height: number, spacing: number): readonly ReadonlyPair<number>[] {
            const offset = rn(-1 * spacing);
            const bSpacing = spacing * 2;
            const w = width - offset * 2;
            const h = height - offset * 2;
            const numberX = Math.ceil(w / bSpacing) - 1;
            const numberY = Math.ceil(h / bSpacing) - 1;
            const points = new Array<Pair<number>>();
            for (let i = 0.5; i < numberX; i++) {
                const x = Math.ceil((w * i) / numberX + offset);
                points.push([x, offset], [x, h + offset]);
            }
            for (let i = 0.5; i < numberY; i++) {
                const y = Math.ceil((h * i) / numberY + offset);
                points.push([offset, y], [w + offset, y]);
            }

            return points;
        }

        return DelaunatorHolder.fromGridOfVectors(
            jitter.grid,
            getBoundaryPoints(jitter.getMapWidth(), jitter.getMapHeight(), jitter.jitterSize),
            totalOffset,
        );
    }

    /**
     * Triangulates all points of a grid (plus optional additional points).
     *
     * @param grid - Source points.
     * @param additional - Extra `[x, y]` points.
     * @param offset - Offset added to all points.
     * @returns The triangulation.
     */
    public static fromGridOfVectors(
        grid: Grid2Holder<ReadonlySimpleVector2>,
        additional?: readonly ReadonlyPair<number>[],
        offset = 0,
    ): DelaunatorHolder {
        const data = new Array<number>();

        grid.forEach((item) => {
            data.push(item.x + offset, item.y + offset);
        });

        additional?.forEach(([x, y]) => data.push(x + offset, y + offset));

        return new DelaunatorHolder(new Delaunator(data));
    }

    /** Points of the convex hull. */
    public getHullVertices(): readonly ReadonlySimpleVector2[] {
        return this.hullIndices.map((index) => this.vertices[index]);
    }

    /** The three points of a triangle. */
    public getTriangleVertices(
        triangleIndex: GraphCellId,
    ): [ReadonlySimpleVector2, ReadonlySimpleVector2, ReadonlySimpleVector2] {
        return [
            this.vertices[this.triangleIndices[triangleIndex * 3]],
            this.vertices[this.triangleIndices[triangleIndex * 3 + 1]],
            this.vertices[this.triangleIndices[triangleIndex * 3 + 2]],
        ];
    }

    /** Whether the vertex lies on the convex hull. */
    public isHull(vertexIndex: GraphVertexId): boolean {
        return this.hullIndices.includes(vertexIndex);
    }

    /** Position of a vertex. */
    public getVertex(vertexIndex: GraphVertexId): ReadonlySimpleVector2 {
        return this.vertices[vertexIndex];
    }

    /** Midpoints of the edges ending in the vertex, sorted by angle. */
    public getVertexHalfEdges(vertexIndex: GraphVertexId): readonly ReadonlySimpleVector2[] {
        const result = new Array<ReadonlySimpleVector2>();
        const vertexPosition = this.vertices[vertexIndex];

        this.halfEdgeIndices.forEach((halfEdgeIndex, index) => {
            if (this.triangleIndices[halfEdgeIndex] === vertexIndex) {
                const vertexBPosition = this.vertices[this.triangleIndices[index]];
                result.push({
                    x: (vertexPosition.x + vertexBPosition.x) / 2,
                    y: (vertexPosition.y + vertexBPosition.y) / 2,
                });
            }
        });

        return result.sort((a, b) =>
            Math.atan2(a.y - vertexPosition.y, a.x - vertexPosition.x) -
            Math.atan2(b.y - vertexPosition.y, b.x - vertexPosition.x)
        );
    }

    /**
     * Returns indices of the triangles containing the given vertex.
     *
     * @param vertexIndex - Index of the vertex.
     * @returns Triangle indices in ascending order.
     */
    public getAdjacentTrianglesIndices(vertexIndex: GraphVertexId): readonly GraphCellId[] {
        const result = new Array<GraphCellId>();

        for (let i = 0; i < this.triangleIndices.length; i += 3) {
            if (
                this.triangleIndices[i] === vertexIndex || this.triangleIndices[i + 1] === vertexIndex ||
                this.triangleIndices[i + 2] === vertexIndex
            ) {
                result.push(i / 3 as GraphCellId);
            }
        }

        return result;
    }

    /** Centroids of the triangles containing the vertex, sorted by angle around it. */
    public getAdjacentTriangleCenters(vertexIndex: GraphVertexId): readonly ReadonlySimpleVector2[] {
        const vertexPosition = this.vertices[vertexIndex];

        return this.getAdjacentTrianglesIndices(vertexIndex)
            .map((triangleIndex) => this.getTriangleCenter(triangleIndex))
            .sort((a, b) =>
                Math.atan2(a.y - vertexPosition.y, a.x - vertexPosition.x) -
                Math.atan2(b.y - vertexPosition.y, b.x - vertexPosition.x)
            );
    }

    /** Positions of the vertices connected to the vertex by an edge. */
    public getAdjacentVerticesOf(vertexIndex: GraphVertexId): readonly ReadonlySimpleVector2[] {
        const adjacentVerticesIndices = new Set<number>();

        for (let i = 0; i < this.triangleIndices.length; i += 3) {
            if (
                this.triangleIndices[i] === vertexIndex || this.triangleIndices[i + 1] === vertexIndex ||
                this.triangleIndices[i + 2] === vertexIndex
            ) {
                adjacentVerticesIndices.add(this.triangleIndices[i]);
                adjacentVerticesIndices.add(this.triangleIndices[i + 1]);
                adjacentVerticesIndices.add(this.triangleIndices[i + 2]);
            }
        }

        const finalResult = new Array<ReadonlySimpleVector2>();

        adjacentVerticesIndices.forEach((index) => {
            if (index === vertexIndex) {
                return;
            }
            finalResult.push(this.vertices[index]);
        });

        return finalResult;
    }

    /**
     * Calls `callback` for every half-edge with its end point first and its start point second
     * (internal edges are therefore visited twice, once per direction).
     *
     * Hull edges used to produce `undefined` points (their twin is `-1`).
     *
     * @param callback - Receives both points and the indices of the end and start vertex.
     */
    public iterateHalfEdges(
        callback: (
            pointA: ReadonlySimpleVector2,
            pointB: ReadonlySimpleVector2,
            vertexAIndex: GraphCellId,
            vertexBIndex: GraphCellId,
        ) => unknown,
    ): void {
        const triangles = this.delaunator.triangles;
        const halfEdges = this.delaunator.halfedges;
        for (let edge = 0; edge < triangles.length; edge++) {
            const twin = halfEdges[edge];
            // the end vertex of `edge` is the start vertex of its twin (or of the next half-edge in the triangle)
            const endEdge = twin >= 0 ? twin : (edge % 3 === 2 ? edge - 2 : edge + 1);
            const vertexAIndex = triangles[endEdge] as GraphCellId;
            const vertexBIndex = triangles[edge] as GraphCellId;

            callback(this.vertices[vertexAIndex], this.vertices[vertexBIndex], vertexAIndex, vertexBIndex);
        }
    }

    /** Centroid of a triangle. */
    public getTriangleCenter(triangleIndex: GraphCellId): ReadonlySimpleVector2 {
        const vertices = this.getTriangleVertices(triangleIndex);

        return this.getCenterBetweenVertices(vertices[0], vertices[1], vertices[2]);
    }

    /** Returns the center between vertices. */
    private getCenterBetweenVertices(
        a: ReadonlySimpleVector2,
        b: ReadonlySimpleVector2,
        c: ReadonlySimpleVector2,
    ): ReadonlySimpleVector2 {
        return {
            x: (a.x + b.x + c.x) / 3,
            y: (a.y + b.y + c.y) / 3,
        };
    }

    /** Centroids of all triangles. */
    public getTriangleCenters(): readonly ReadonlySimpleVector2[] {
        const result = new Array<ReadonlySimpleVector2>();

        for (let i = 0; i < this.delaunator.triangles.length; i += 3) {
            const a = this.vertices[this.delaunator.triangles[i]];
            const b = this.vertices[this.delaunator.triangles[i + 1]];
            const c = this.vertices[this.delaunator.triangles[i + 2]];

            result.push(this.getCenterBetweenVertices(a, b, c));
        }

        return result;
    }

    /**
     * Calls `callback` for every triangle with its points and the indices of its three half-edges.
     *
     * @param callback - Receives the points and half-edge indices of the triangle.
     */
    public iterateTriangles(
        callback: (
            points: [ReadonlySimpleVector2, ReadonlySimpleVector2, ReadonlySimpleVector2],
            indices: [GraphCellId, GraphCellId, GraphCellId],
        ) => unknown,
    ): void {
        for (let i = 0; i < this.delaunator.triangles.length; i += 3) {
            const a = this.vertices[this.delaunator.triangles[i]];
            const b = this.vertices[this.delaunator.triangles[i + 1]];
            const c = this.vertices[this.delaunator.triangles[i + 2]];

            callback([a, b, c], [i, i + 1, i + 2] as [GraphCellId, GraphCellId, GraphCellId]);
        }
    }
}

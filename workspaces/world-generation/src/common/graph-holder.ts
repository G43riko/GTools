import type { CanvasDrawer } from "@g43/canvas";
import { Color, GMap } from "@g43/tools";
import type { ReadonlySimpleVector2 } from "@g43/types";
import type { DelaunatorHolder } from "./delaunator-holder.ts";

/** Branded index of a graph vertex. */
export type GraphVertexId = number & { readonly __graphVertexId: unique symbol };
/** Branded index of a graph (half-)edge. */
export type GraphEdgeId = number & { readonly __graphEdgeId: unique symbol };
/** Branded index of a graph cell. */
export type GraphCellId = number & { readonly __graphCellId: unique symbol };

/**
 * Planar graph of vertices, edges and cells (polygons bounded by edges) with precomputed adjacency.
 *
 * Every adjacency list is free of duplicates.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * // two triangles sharing the edge 1-2
 * const graph = GraphHolder.from(
 *     [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 2 }, { x: 2, y: 2 }],
 *     [[0, 1], [1, 2], [2, 0], [1, 3], [3, 2]],
 *     [[0, 1, 2], [1, 3, 4]],
 * );
 * assertEquals(graph.getCellNeighbors(0 as GraphCellId), [1 as GraphCellId]);
 * assertEquals(graph.getEdgeCellsIndices(1 as GraphEdgeId), [0 as GraphCellId, 1 as GraphCellId]);
 * assertEquals(graph.getEdgeCenter(1 as GraphEdgeId), { x: 1, y: 1 });
 * ```
 */
export class GraphHolder {
    /** Cells around every vertex. */
    public readonly vertexCells: readonly GraphCellId[][];
    /** Edges starting or ending in every vertex. */
    public readonly vertexEdges: readonly GraphEdgeId[][];
    /** Vertices connected to every vertex by an edge. */
    public readonly vertexNeighbors: readonly GraphVertexId[][];

    /** The (up to) two cells on both sides of every edge; `-1` marks a missing cell (border edge). */
    public readonly edgeCells: [cellA: GraphCellId, cellB: GraphCellId][];

    /** Vertices of every cell. */
    public readonly cellVertices: readonly GraphVertexId[][];
    /** Cells sharing an edge with every cell. */
    public readonly cellNeighbors: readonly GraphCellId[][];

    /** Positions of the vertices. */
    public readonly vertices: readonly ReadonlySimpleVector2[];
    /** Edges as pairs of vertex indices. */
    public readonly edges: readonly [from: GraphVertexId, to: GraphVertexId][];
    /** Edges bounding every cell. */
    public readonly cellBorders: readonly GraphEdgeId[][];

    /** Returns the position of a vertex. */
    public getVertex(vertexId: GraphVertexId): ReadonlySimpleVector2 {
        return this.vertices[vertexId];
    }

    /** Returns the positions of the vertices connected to `vertexId`. */
    public getVertexNeighbors(vertexId: GraphVertexId): readonly ReadonlySimpleVector2[] {
        return this.vertexNeighbors[vertexId].map((neighbor) => this.vertices[neighbor]);
    }

    /** Returns the edges starting or ending in `vertexId`. */
    public getVertexEdgesIndices(vertexId: GraphVertexId): readonly GraphEdgeId[] {
        return this.vertexEdges[vertexId];
    }

    /** Returns the cells around `vertexId`. */
    public getVertexCellsIndices(vertexId: GraphVertexId): readonly GraphCellId[] {
        return this.vertexCells[vertexId];
    }

    /** Returns the vertex indices of an edge. */
    public getEdgeVerticesIndices(edgeId: GraphEdgeId): readonly [GraphVertexId, GraphVertexId] {
        return this.edges[edgeId];
    }

    /** Returns the vertex positions of an edge. */
    public getEdgeVertices(edgeId: GraphEdgeId): readonly [ReadonlySimpleVector2, ReadonlySimpleVector2] {
        const [from, to] = this.edges[edgeId];

        return [this.vertices[from], this.vertices[to]];
    }

    /** Returns the cells on both sides of an edge (`-1` for a missing cell). */
    public getEdgeCellsIndices(edgeId: GraphEdgeId): readonly [GraphCellId, GraphCellId] {
        return this.edgeCells[edgeId];
    }

    /** Returns the other edges sharing a vertex with `edgeId`. */
    public getEdgeNeighbors(edgeId: GraphEdgeId): readonly GraphEdgeId[] {
        const [from, to] = this.edges[edgeId];
        const result: GraphEdgeId[] = [];
        for (const neighbor of this.vertexEdges[from]) {
            if (neighbor !== edgeId) {
                result.push(neighbor);
            }
        }
        for (const neighbor of this.vertexEdges[to]) {
            if (neighbor !== edgeId && !result.includes(neighbor)) {
                result.push(neighbor);
            }
        }

        return result;
    }

    /** Returns the middle point of an edge. */
    public getEdgeCenter(edgeId: GraphEdgeId): ReadonlySimpleVector2 {
        const [from, to] = this.edges[edgeId];
        const a = this.vertices[from];
        const b = this.vertices[to];

        return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }

    /** Returns the vertex indices of a cell. */
    public getCellVerticesIndices(cellId: GraphCellId): readonly GraphVertexId[] {
        return this.cellVertices[cellId];
    }

    /** Returns the vertex positions of a cell. */
    public getCellVertices(cellId: GraphCellId): readonly ReadonlySimpleVector2[] {
        return this.cellVertices[cellId].map((vertexId) => this.vertices[vertexId]);
    }

    /** Returns the cells sharing an edge with `cellId`. */
    public getCellNeighbors(cellId: GraphCellId): readonly GraphCellId[] {
        return this.cellNeighbors[cellId];
    }

    /**
     * @param vertices
     * @param edges
     * @param cellBorders
     */
    private constructor(
        vertices: readonly ReadonlySimpleVector2[],
        edges: readonly [from: GraphVertexId, to: GraphVertexId][],
        cellBorders: readonly GraphEdgeId[][],
    ) {
        this.vertices = vertices;
        this.edges = edges;
        this.cellBorders = cellBorders;

        this.vertexCells = Array.from({ length: this.vertices.length }, () => []);
        this.vertexEdges = Array.from({ length: this.vertices.length }, () => []);
        this.vertexNeighbors = Array.from({ length: this.vertices.length }, () => []);

        this.cellVertices = Array.from({ length: this.cellBorders.length }, () => []);
        this.cellNeighbors = Array.from({ length: this.cellBorders.length }, () => []);

        this.edgeCells = Array.from<[cellA: GraphCellId, cellB: GraphCellId]>({ length: this.edges.length }).fill([
            -1,
            -1,
        ] as [cellA: GraphCellId, cellB: GraphCellId]);
    }

    /** Creates an instance from delaunator holder old. */
    public static fromDelaunatorHolderOld(holder: DelaunatorHolder): GraphHolder {
        const edges: [from: GraphVertexId, to: GraphVertexId][] = [];
        const cellBorders: GraphEdgeId[][] = [];

        // key = `${Math.min(triangleAIndex, triangleBIndex)}_${Math.max(triangleAIndex, triangleBIndex)}`
        const edgeIndexMap = new GMap<string, [GraphVertexId, GraphVertexId]>();
        const triangleIndexCenterMap = new GMap<GraphCellId, ReadonlySimpleVector2>();
        const cellBordersMap = new GMap<GraphVertexId, string[]>();
        const holderVertexIndexRealIndexMap = new GMap<GraphVertexId, GraphVertexId>();
        const realVertices = new Array<ReadonlySimpleVector2>();

        const getKeyForEdgeBetweenTriangles = (triangleAIndex: GraphCellId, triangleBIndex: GraphCellId) => {
            const minTriangleIndex = Math.min(triangleAIndex, triangleBIndex) as GraphVertexId;
            const maxTriangleIndex = Math.max(triangleAIndex, triangleBIndex) as GraphVertexId;

            const key = `${minTriangleIndex}_${maxTriangleIndex}`;

            edgeIndexMap.addIfMissing(key, () => [minTriangleIndex, maxTriangleIndex]);

            return key;
        };

        holder.vertices.forEach((vertex, index) => {
            if (holder.isHull(index as GraphVertexId)) {
                return;
            }

            const realVertexIndex = realVertices.length as GraphVertexId;
            holderVertexIndexRealIndexMap.set(index as GraphVertexId, realVertexIndex);
            realVertices.push(vertex);
            const triangleIndices = holder.getAdjacentTrianglesIndices(index as GraphVertexId);

            for (let i = 0; i < triangleIndices.length; i++) {
                const triangleAIndex = triangleIndices[i] as GraphCellId;
                const triangleBIndex = triangleIndices[i - 1] as GraphCellId;
                triangleIndexCenterMap.addIfMissing(triangleAIndex, () => holder.getTriangleCenter(triangleAIndex));
                if (!i) {
                    continue;
                }

                const key = getKeyForEdgeBetweenTriangles(triangleAIndex, triangleBIndex);

                cellBordersMap.upsert(realVertexIndex, (exist) => [...exist, key], () => [key]);
            }
        });

        const borderKeyIndexMap = new GMap<string, GraphEdgeId>();

        edgeIndexMap.forEach((points, key) => {
            borderKeyIndexMap.set(key, edges.length as GraphEdgeId);
            edges.push(points);
        });

        cellBordersMap.forEach((borders, triangle) => {
            cellBorders[triangle] = borders.map((border) => borderKeyIndexMap.require(border));
        });

        return GraphHolder.from(realVertices, edges, cellBorders);
        // return new GraphHolder(holder.vertices, edges, cellBorders);
    }

    /** Renders the content. */
    public render(drawer: CanvasDrawer): void {
        this.cellBorders.forEach((edges, cellIndex) => {
            drawer.fillPath(
                edges.map((edgeId) => {
                    const border = this.edges[edgeId];

                    return this.vertices[border[0]];
                }),
                Color.random(cellIndex),
            );
        });
    }

    /**
     * Creates a graph from vertices, `[from, to]` edges and per-cell edge indices.
     *
     * @param vertices
     * @param edges - [from, to] from, to are indices of vertices
     * @param cells - array of indices of edges for each cell
     */
    public static from(
        vertices: readonly ReadonlySimpleVector2[],
        edges: readonly [from: number, to: number][],
        cells: readonly number[][],
    ): GraphHolder {
        const result = new GraphHolder(
            vertices,
            edges as [from: GraphVertexId, to: GraphVertexId][],
            cells as GraphEdgeId[][],
        );

        // vertex adjacency comes from the edges, so edges shared by two cells are not counted twice
        const edgesList = result.edges;
        for (let edgeId = 0; edgeId < edgesList.length; edgeId++) {
            const [from, to] = edgesList[edgeId];
            result.vertexNeighbors[from].push(to);
            result.vertexNeighbors[to].push(from);
            result.vertexEdges[from].push(edgeId as GraphEdgeId);
            result.vertexEdges[to].push(edgeId as GraphEdgeId);
        }

        for (let cellIndex = 0 as GraphCellId; cellIndex < cells.length; cellIndex++) {
            const cellVertices = result.cellVertices[cellIndex];
            for (const edgeId of cells[cellIndex]) {
                const border = edgesList[edgeId];
                for (let i = 0; i < 2; i++) {
                    const vertex = border[i];
                    if (!cellVertices.includes(vertex)) {
                        cellVertices.push(vertex);
                    }
                    const vertexCells = result.vertexCells[vertex];
                    if (!vertexCells.includes(cellIndex)) {
                        vertexCells.push(cellIndex);
                    }
                }

                const edgeCells = result.edgeCells[edgeId];
                if (edgeCells[0] === -1) {
                    result.edgeCells[edgeId] = [cellIndex, edgeCells[1]];
                } else if (edgeCells[1] === -1) {
                    result.edgeCells[edgeId] = [edgeCells[0], cellIndex];
                } else {
                    throw new Error("Edge is in more than two cells");
                }
            }
        }

        for (const [cellA, cellB] of result.edgeCells) {
            if (cellA < 0 || cellB < 0 || result.cellNeighbors[cellA].includes(cellB)) {
                continue;
            }
            result.cellNeighbors[cellA].push(cellB);
            result.cellNeighbors[cellB].push(cellA);
        }

        return result;
    }
}

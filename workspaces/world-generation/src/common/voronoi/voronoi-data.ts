import { SimpleVector, Vector2 } from "@g43/math";
import type { ReadonlyPair, ReadonlySimpleVector2 } from "@g43/types";

/** Raw Voronoi diagram data (cells and vertices). */
export interface VoronoiData {
    /**
     * voronoi cells: v = cell vertices, c = adjacent cells, b = near-border cell
     * @private
     */
    readonly cells: { v: number[][]; c: number[][]; b: number[] };

    /**
     * cells vertices: p = vertex coordinates, v = neighboring vertices, c = adjacent cells
     * @private
     */
    readonly vertices: { p: ReadonlyPair<number>[]; v: number[][]; c: number[][] };
}

/** Storage of a Voronoi diagram with accessors (see {@link VoronoiData}). */
export class VoronoiDataHolder implements VoronoiData {
    public readonly cells: { v: number[][]; c: number[][]; b: number[] } = { v: [], c: [], b: [] };

    public readonly vertices: { p: ReadonlyPair<number>[]; v: number[][]; c: number[][] } = { p: [], v: [], c: [] };

    /** Number of cells. */
    public get numberOfCells(): number {
        return this.cells.b.length;
    }

    /** Calls `callback` with the polygon and neighbours of every cell. */
    public forEachCell(
        callback: (vertices: ReadonlySimpleVector2[], adjacentCellIndices: number[], index: number) => void,
    ): void {
        this.cells.v.forEach((_, cellIndex) => {
            const cellVertices = this.getCellVertices(cellIndex);
            const adjacentCells = this.cells.c[cellIndex];

            callback(cellVertices, adjacentCells, cellIndex);
        });
    }

    /** Polygon of a cell. */
    public getCellVertices(cellIndex: number): ReadonlySimpleVector2[] {
        return this.cells.v[cellIndex].map((vertexIndex) => {
            const p = this.vertices.p[vertexIndex];

            return SimpleVector.create2(p[0], p[1]);
        });
    }

    /** Average of the vertices of a cell. */
    public calculateCenterOfCell(cellIndex: number): ReadonlySimpleVector2 {
        const cellVertices = this.getCellVertices(cellIndex);

        return Vector2.center(cellVertices);
    }

    /**
     * Returns the polygons of all cells with at least three vertices.
     *
     * Previously `x` and `y` were swapped (unlike {@link getCellVertices}) and the result was built in O(n²).
     *
     * @returns Polygon of every valid cell.
     */
    public getCellsVertices(): readonly ReadonlySimpleVector2[][] {
        const result: ReadonlySimpleVector2[][] = [];
        for (const cellVertices of this.cells.v) {
            if (cellVertices.length < 3) {
                continue;
            }
            result.push(cellVertices.map((vertexIndex) => {
                const vertex = this.vertices.p[vertexIndex];

                return SimpleVector.create2(vertex[0], vertex[1]);
            }));
        }

        return result;
    }
}

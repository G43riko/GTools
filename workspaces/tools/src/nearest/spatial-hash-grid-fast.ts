import type { Pair, ReadonlyMinMax2D, ReadonlySimpleVector2 } from "@g43/types";
import { Vector2 } from "@g43/math";

/** Entry of {@link SpatialHashGridFast}. */
export interface SpatialHashGridFastClient {
    /** Position (top-left corner). */
    readonly position: ReadonlySimpleVector2;
    /** Size. */
    readonly size: ReadonlySimpleVector2;
    /** Indices. */
    indices: undefined | Pair<ReadonlySimpleVector2>;
    /** Query id. */
    queryId: number;
}

/**
 * https://github.com/simondevyoutube/Tutorial_SpatialHashGrid_Optimized/blob/main/src/spatial-grid.js
 */
export class SpatialHashGridFast {
    private queryIds = 0;

    private readonly bounds: ReadonlyMinMax2D;
    private readonly dimensions: ReadonlySimpleVector2;
    private readonly cells = new Map<string, Set<SpatialHashGridFastClient>>();

    /** Creates a new `SpatialHashGridFast`. */
    public constructor(
        bounds: ReadonlyMinMax2D,
        dimensions: ReadonlySimpleVector2,
    ) {
        this.bounds = bounds;
        this.dimensions = dimensions;
    }

    /** Creates and inserts a new client. */
    public newClient(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): SpatialHashGridFastClient {
        const client: SpatialHashGridFastClient = {
            position,
            size,
            indices: undefined,
            queryId: -1,
        };
        this.insert(client);

        return client;
    }

    /** Inserts a client into all cells it overlaps. */
    private insert(client: SpatialHashGridFastClient): void {
        const i1 = this.getCellIndex(client.position.x, client.position.y);
        const i2 = this.getCellIndex(client.position.x + client.size.x, client.position.y + client.size.y);

        client.indices = [i1, i2];

        for (let x = i1.x; x <= i2.x; x++) {
            for (let y = i1.y; y <= i2.y; y++) {
                const key = this.getCellKey(x, y);
                const cell = this.cells.get(key);

                if (cell) {
                    cell.add(client);
                } else {
                    const set = new Set<SpatialHashGridFastClient>();
                    set.add(client);
                    this.cells.set(key, set);
                }
            }
        }
    }

    /** Returns the cell key. */
    private getCellKey(x: number, y: number): string {
        return `${x}-${y}`;
    }

    /** Returns the cell index. */
    private getCellIndex(x: number, y: number): ReadonlySimpleVector2 {
        const sat = (val: number) => Math.min(1, Math.max(0, val));
        const xVal = sat((x - this.bounds.min.x) / (this.bounds.max.x - this.bounds.min.x));
        const yVal = sat((y - this.bounds.min.y) / (this.bounds.max.y - this.bounds.min.y));

        return {
            x: Math.floor(xVal * (this.dimensions.x - 1)),
            y: Math.floor(yVal * (this.dimensions.y - 1)),
        };
    }

    /** Finds near. */
    public findNear(
        position: ReadonlySimpleVector2,
        size: ReadonlySimpleVector2,
    ): readonly SpatialHashGridFastClient[] {
        const i1 = this.getCellIndex(position.x, position.y);
        const i2 = this.getCellIndex(position.x + size.x, position.y + size.y);

        const queryId = this.queryIds++;
        const result = new Array<SpatialHashGridFastClient>();

        for (let x = i1.x; x <= i2.x; x++) {
            for (let y = i1.y; y <= i2.y; y++) {
                const key = this.getCellKey(x, y);
                const cell = this.cells.get(key);

                if (cell) {
                    cell.forEach((client) => {
                        if (client.queryId !== queryId) {
                            client.queryId = queryId;
                            result.push(client);
                        }
                    });
                }
            }
        }

        return result;
    }

    /** Updates the client. */
    public updateClient(client: SpatialHashGridFastClient): void {
        const oldIndices = client.indices;
        const newIndices = this.getCellIndex(client.position.x, client.position.y);

        if (oldIndices && Vector2.equals(oldIndices[0], newIndices)) {
            return;
        }

        this.remove(client);
        this.insert(client);
    }

    /** Removes a client from the grid. */
    public remove(client: SpatialHashGridFastClient): void {
        if (!client.indices) {
            throw new Error("Client is not inserted in the grid");
        }

        const [i1, i2] = client.indices;

        for (let x = i1.x; x <= i2.x; x++) {
            for (let y = i1.y; y <= i2.y; y++) {
                const key = this.getCellKey(x, y);
                const cell = this.cells.get(key);

                if (cell) {
                    cell.delete(client);
                }
            }
        }
    }
}

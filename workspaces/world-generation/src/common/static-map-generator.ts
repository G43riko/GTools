import type { ReadonlySimpleVector2 } from "@g43/types";
import { IteratorUtils } from "@g43/utils";

/** Provides a tile for every map position. */
export interface StaticMapGenerator<T> {
    /** Returns the tile at the position. */
    getTileFor(x: number, y: number): T;
}
/**
 * Generate map data for map with static size
 */
export abstract class AbstractStaticMapGenerator<T> implements StaticMapGenerator<T> {
    /** Size of the map in tiles. */
    public readonly mapSize: ReadonlySimpleVector2;
    /** Creates a new `AbstractStaticMapGenerator`. */
    protected constructor(
        mapSize: ReadonlySimpleVector2,
    ) {
        this.mapSize = mapSize;
    }

    /** Returns the tile at the position. */
    public abstract getTileFor(x: number, y: number): T;

    /** Generates array data. */
    public generateArrayData(): T[] {
        const result = new Array<T>(this.mapSize.x * this.mapSize.y);

        IteratorUtils.iterateXY(this.mapSize.x, this.mapSize.y, (x, y, index) => {
            result[index] = this.getTileFor(x, y);
        });

        return result;
    }

    /** Generates map data. */
    public generateMapData(): T[][] {
        const result = new Array<T[]>(this.mapSize.x);
        for (let i = 0; i < this.mapSize.x; i++) {
            const row = new Array<T>(this.mapSize.y);
            for (let j = 0; j < this.mapSize.y; j++) {
                row[j] = this.getTileFor(i, j);
            }
            result[i] = row;
        }

        return result;
    }
}

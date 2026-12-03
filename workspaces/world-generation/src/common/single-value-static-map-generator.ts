import type { ReadonlySimpleVector2 } from "@g43/types";
import { AbstractStaticMapGenerator } from "./static-map-generator.ts";

/** Map generator returning the same tile everywhere. */
export class SingleValueStaticMapGenerator<T> extends AbstractStaticMapGenerator<T> {
    /** Tile returned everywhere. */
    public readonly tile: T;
    /** Creates a new `SingleValueStaticMapGenerator`. */
    public constructor(
        size: ReadonlySimpleVector2,
        tile: T,
    ) {
        super(size);
        this.tile = tile;
    }

    /** Returns the tile at the position. */
    public override getTileFor(): T {
        return this.tile;
    }

    /** Generates array data. */
    public override generateArrayData(): T[] {
        return new Array(this.mapSize.x * this.mapSize.y).fill(this.tile);
    }

    /** Generates map data. */
    public override generateMapData(): T[][] {
        const result = new Array<T[]>(this.mapSize.x);
        for (let i = 0; i < this.mapSize.x; i++) {
            result[i] = new Array(this.mapSize.y).fill(this.tile);
        }

        return result;
    }
}

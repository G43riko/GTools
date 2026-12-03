import type { ReadonlySimpleVector2 } from "@g43/types";
import type { GridBlockItemFilter } from "../grid-filters.ts";
import type { Grid2Block, Grid2Holder } from "./grid2-holder.ts";
import { getGrid2Area, getGrid2AroundData, getGrid2RandomBlock } from "./grid2-holder-utils.ts";

/**
 * Sparse, unbounded 2D grid stored as nested maps (`x → y → value`).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const grid = new Grid2ObjectMapHolder<string>();
 * grid.set(3, 4, "a");
 * assertEquals(grid.get(3, 4), "a");
 * assertEquals(grid.remove(3, 4), true);
 * assertEquals(grid.length, 0);
 * ```
 */
export class Grid2ObjectMapHolder<T> implements Grid2Holder<T> {
    private readonly chunks = new Map<number, Map<number, T>>();
    private _length = 0;

    /** Number of stored cells (tracked incrementally, `O(1)`). */
    public get length(): number {
        return this._length;
    }

    /** Removes all cells. */
    public clear(): void {
        this.chunks.clear();
        this._length = 0;
    }

    /** Returns the value at `(x, y)` or `undefined`. */
    public get(x: number, y: number): T | undefined {
        return this.chunks.get(x)?.get(y);
    }

    /**
     * Removes the cell at `(x, y)`.
     *
     * @returns `true` when a cell was removed.
     */
    public remove(x: number, y: number): boolean {
        const row = this.chunks.get(x);
        if (!row?.delete(y)) {
            return false;
        }
        this._length--;
        if (row.size === 0) {
            this.chunks.delete(x);
        }

        return true;
    }

    /**
     * Iterates over all stored cells.
     *
     * @param callback - Return `false` to stop the iteration.
     * @returns `false` when the iteration was stopped, otherwise `true`.
     */
    public forEach(callback: (item: T, x: number, y: number) => unknown): boolean {
        for (const [x, row] of this.chunks) {
            for (const [y, item] of row) {
                if (callback(item, x, y) === false) {
                    return false;
                }
            }
        }

        return true;
    }

    /** Stores `value` at `(x, y)`. */
    public set(x: number, y: number, value: T): void {
        const row = this.chunks.get(x);

        if (!row) {
            this.chunks.set(x, new Map([[y, value]]));
            this._length++;
        } else {
            if (!row.has(y)) {
                this._length++;
            }
            row.set(y, value);
        }
    }

    /** Returns stored items of the given area (row-major order). */
    public getArea(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): T[] {
        return getGrid2Area(this, position, size);
    }

    /** Returns stored cells within euclidean distance `size` of `(x, y)`. */
    public getAroundData(x: number, y: number, size = 1): Grid2Block<T>[] {
        return getGrid2AroundData(this, x, y, size);
    }

    /** Returns a uniformly random stored block passing `filter`. */
    public getRandomBlock(filter?: GridBlockItemFilter<T>): Grid2Block<T> | undefined {
        return getGrid2RandomBlock(this, filter);
    }
}

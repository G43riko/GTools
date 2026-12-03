import { getValueFromProvider, type ValueProvider } from "@g43/core";
import type { ReadonlySimpleVector2 } from "@g43/types";
import { hash2Numbers } from "@g43/utils";
import type { GridBlockItemFilter } from "../grid-filters.ts";
import { getGrid2Area, getGrid2AroundData, getGrid2RandomBlock } from "./grid2-holder-utils.ts";
import type { Grid2Block, Grid2Holder } from "./grid2-holder.ts";

/**
 * Sparse, unbounded 2D grid backed by a `Map` keyed by a numeric hash of the coordinates
 * (see `hash2Numbers` from `@g43/utils`).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const grid = new Grid2HashMapHolder<string>();
 * grid.set(-5, 10, "a");
 * assertEquals(grid.get(-5, 10), "a");
 * assertEquals(grid.length, 1);
 * ```
 */
export class Grid2HashMapHolder<T> implements Grid2Holder<T> {
    private readonly data = new Map<number, { value: T; x: number; y: number }>();

    /** Number of stored cells. */
    public get length(): number {
        // `Object.keys` of a Map is always empty, so `size` has to be used.
        return this.data.size;
    }

    /** Removes all cells. */
    public clear(): void {
        this.data.clear();
    }

    /** Returns the value at `(x, y)` or `undefined`. */
    public get(x: number, y: number): T | undefined {
        return this.data.get(hash2Numbers(x, y))?.value;
    }

    /** Returns the value at `(x, y)`; when missing, creates it with `provider` and stores it. */
    public getOrCreate(x: number, y: number, provider: ValueProvider<T>): T {
        const hash = hash2Numbers(x, y);

        const existingItem = this.data.get(hash);
        if (existingItem) {
            return existingItem.value;
        }
        const newItem = getValueFromProvider(provider);
        this.data.set(hash, { x, y, value: newItem });

        return newItem;
    }

    /** Stores `value` at `(x, y)`. */
    public set(x: number, y: number, value: T): void {
        this.data.set(hash2Numbers(x, y), { x, y, value });
    }

    /**
     * Iterates over all stored cells in insertion order.
     *
     * @param callback - Return `false` to stop the iteration.
     * @returns `false` when the iteration was stopped, otherwise `true`.
     */
    public forEach(callback: (value: T, x: number, y: number) => unknown): boolean {
        for (const item of this.data.values()) {
            if (callback(item.value, item.x, item.y) === false) {
                return false;
            }
        }

        return true;
    }

    /** Removes the cell at `(x, y)`. */
    public delete(x: number, y: number): void {
        this.data.delete(hash2Numbers(x, y));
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

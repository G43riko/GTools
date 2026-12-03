import type { ReadonlySimpleVector2 } from "@g43/types";
import { getValueFromProvider, type ValueProvider } from "@g43/core";
import type { GridBlockItemFilter } from "../grid-filters.ts";
import type { Grid2Block, Grid2Holder } from "./grid2-holder.ts";
import { getGrid2Area, getGrid2AroundData, getGrid2RandomBlock } from "./grid2-holder-utils.ts";

/**
 * Sparse, unbounded 2D grid keyed by `"x_y"` strings.
 *
 * Backed by a `Map` (previously a plain object), so `length` is `O(1)` and deleting keys does not
 * degrade lookup performance (see grid.bench.ts).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const grid = new Grid2StringHolder<number>();
 * grid.set(1, 2, 42);
 * assertEquals(grid.require(1, 2), 42);
 * assertEquals(grid.map((value, x, y) => value + x + y), [45]);
 * ```
 */
export class Grid2StringHolder<T> implements Grid2Holder<T> {
    private readonly data = new Map<string, { value: T; x: number; y: number }>();

    /** Number of stored cells. */
    public get length(): number {
        return this.data.size;
    }

    /** Removes all cells. */
    public clear(): void {
        this.data.clear();
    }

    /** Returns the value at `(x, y)`; when missing, creates it with `provider` and stores it. */
    public getOrCreate(x: number, y: number, provider: ValueProvider<T>): T {
        const key = `${x}_${y}`;

        const existingItem = this.data.get(key);
        if (existingItem) {
            return existingItem.value;
        }
        const newItem = getValueFromProvider(provider);
        this.data.set(key, { x, y, value: newItem });

        return newItem;
    }

    /** Returns the value at `(x, y)` or `undefined`. */
    public get(x: number, y: number): T | undefined {
        return this.data.get(`${x}_${y}`)?.value;
    }

    /**
     * Returns the value at `(x, y)` or throws when it is missing (or falsy).
     *
     * @throws Error with `message` when there is no item.
     */
    public require(x: number, y: number, message: string = `Cannot find item at ${x}_${y}`): T {
        const result = this.get(x, y);
        if (!result) {
            throw new Error(message);
        }

        return result;
    }

    /** Stores `value` at `(x, y)`. */
    public set(x: number, y: number, value: T): void {
        this.data.set(`${x}_${y}`, { x, y, value });
    }

    /** Maps every stored cell (insertion order). */
    public map<Result>(mapper: (value: T, x: number, y: number) => Result): Result[] {
        const result: Result[] = [];
        for (const item of this.data.values()) {
            result.push(mapper(item.value, item.x, item.y));
        }

        return result;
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
        this.data.delete(`${x}_${y}`);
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

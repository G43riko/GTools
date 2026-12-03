import type { ReadonlySimpleVector2 } from "@g43/types";
import type { GridBlockItemFilter } from "../grid-filters.ts";
import type { Grid2Block, Grid2Holder } from "./grid2-holder.ts";
import { getGrid2Area, getGrid2AroundData, getGrid2RandomBlock } from "./grid2-holder-utils.ts";

/**
 * Sparse, unbounded 2D grid stored as nested plain objects (`data[x][y]`).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const grid = new Grid2ObjectHolder<string>();
 * grid.set(1, 1, "a");
 * assertEquals(grid.get(1, 1), "a");
 * assertEquals(grid.get(5, 5), undefined);
 * ```
 */
export class Grid2ObjectHolder<T> implements Grid2Holder<T> {
    private data: { [x: number]: { [y: number]: T } | undefined } = {};
    private _length = 0;

    /** Number of stored cells. */
    public get length(): number {
        return this._length;
    }

    /** Returns the value at `(x, y)` or `undefined`. Reading never creates rows. */
    public get(x: number, y: number): T | undefined {
        return this.data[x]?.[y];
    }

    /** Returns the value at `(x, y)`; when missing (or falsy), creates it with `valueProvider` and stores it. */
    public getOrSet(x: number, y: number, valueProvider: () => T): T {
        const row = this.getOrCreateRow(x);
        const existing = row[y];
        if (existing) {
            return existing;
        }

        const value = valueProvider();
        if (existing === undefined) {
            this._length++;
        }
        row[y] = value;

        return value;
    }

    /** Swaps the values of two cells (missing cells are treated as `undefined`). */
    public swap(ax: number, ay: number, bx: number, by: number): void {
        const a = this.get(ax, ay);
        const b = this.get(bx, by);
        this.setOrRemove(ax, ay, b);
        this.setOrRemove(bx, by, a);
    }

    /** Removes the cell at `(x, y)`. */
    public remove(x: number, y: number): void {
        const row = this.data[x];
        if (row === undefined || row[y] === undefined) {
            return;
        }
        delete row[y];
        this._length--;
    }

    /** Removes all cells. */
    public clear(): void {
        this.data = {};
        this._length = 0;
    }

    /**
     * Iterates over all stored cells.
     *
     * @param callback - Return `false` to stop the iteration.
     * @returns `false` when the iteration was stopped, otherwise `true`.
     */
    public forEach(callback: (item: T, x: number, y: number) => unknown): boolean {
        for (const x in this.data) {
            const row = this.data[x] as { [y: number]: T };
            const xNumber = +x;
            for (const y in row) {
                if (callback(row[y], xNumber, +y) === false) {
                    return false;
                }
            }
        }

        return true;
    }

    /** Stores `value` at `(x, y)`. */
    public set(x: number, y: number, value: T): void {
        const row = this.getOrCreateRow(x);

        if (row[y] === undefined) {
            this._length++;
        }

        row[y] = value;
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

    /** Returns the or create row. */
    private getOrCreateRow(x: number): { [y: number]: T } {
        let row = this.data[x];
        if (row === undefined) {
            row = {};
            this.data[x] = row;
        }

        return row;
    }

    /** Sets the or remove. */
    private setOrRemove(x: number, y: number, value: T | undefined): void {
        if (value === undefined) {
            this.remove(x, y);
        } else {
            this.set(x, y, value);
        }
    }
}

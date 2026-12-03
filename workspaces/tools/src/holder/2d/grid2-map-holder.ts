import type { ReadonlySimpleVector2 } from "@g43/types";
import type { GridBlockItemFilter } from "../grid-filters.ts";
import { getGrid2Area, getGrid2AroundData, getGrid2RandomBlock } from "./grid2-holder-utils.ts";
import type { Grid2Block, Grid2Holder } from "./grid2-holder.ts";

/**
 * Dense, fixed-size 2D grid stored as an array of columns (`data[x][y]`).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const grid = Grid2MapHolder.initWithProvider(2, 2, (x, y) => x * 10 + y);
 * assertEquals(grid.get(1, 1), 11);
 * assertEquals(grid.get(5, 5), undefined);
 * ```
 */
export class Grid2MapHolder<T> implements Grid2Holder<T> {
    /** Number of cells (`width * height`). */
    public readonly length: number;
    /** Columns of the grid (`data[x][y]`). */
    public readonly data: T[][];

    /**
     * Creates a new {@link Grid2MapHolder}.
     *
     * @param data - Columns of the grid; all columns must have the same length.
     */
    public constructor(data: T[][]) {
        this.data = data;
        this.length = this.data.length * (this.data[0]?.length ?? 0);
    }

    /**
     * Creates a grid with every cell set to `defaultValue`.
     *
     * @param x - Width.
     * @param y - Height.
     * @param defaultValue - Initial value of all cells (default `null`).
     * @returns New grid.
     */
    public static initEmpty<S>(x: number, y: number, defaultValue: S = null as unknown as S): Grid2MapHolder<S> {
        const result = new Array<S[]>(x);
        for (let i = 0; i < x; i++) {
            result[i] = new Array<S>(y).fill(defaultValue);
        }

        return new Grid2MapHolder<S>(result);
    }

    /**
     * Creates a grid whose cells are produced by `provider`.
     *
     * @param x - Width.
     * @param y - Height.
     * @param provider - Called once per cell with its coordinates.
     * @returns New grid.
     */
    public static initWithProvider<S>(
        x: number,
        y: number,
        provider: (x: number, y: number) => S,
    ): Grid2MapHolder<S> {
        const result = new Array<S[]>(x);
        for (let i = 0; i < x; i++) {
            result[i] = new Array<S>(y);
            for (let j = 0; j < y; j++) {
                // The provider receives the cell coordinates (previously it received the grid size).
                result[i][j] = provider(i, j);
            }
        }

        return new Grid2MapHolder<S>(result);
    }

    /** Swaps the values of two cells. */
    public swap(ax: number, ay: number, bx: number, by: number): void {
        const tmp = this.data[ax][ay];
        this.data[ax][ay] = this.data[bx][by];
        this.data[bx][by] = tmp;
    }

    /** Resets every cell to `undefined`; the size of the grid is kept. */
    public clear(): void {
        for (const row of this.data) {
            row.fill(undefined as unknown as T);
        }
    }

    /** Returns the value at `(x, y)` or `undefined` (also for coordinates outside the grid). */
    public get(x: number, y: number): T | undefined {
        return this.data[x]?.[y];
    }

    /** Stores `value` at `(x, y)`. */
    public set(x: number, y: number, value: T): void {
        this.data[x][y] = value;
    }

    /** Sets the cell at `(x, y)` to `undefined`. */
    public delete(x: number, y: number): void {
        this.data[x][y] = undefined as unknown as T;
    }

    /**
     * Iterates over all cells column by column.
     *
     * @param callback - Return `false` to stop the iteration.
     * @returns `false` when the iteration was stopped, otherwise `true`.
     */
    public forEach(callback: (block: T, x: number, y: number) => unknown): boolean {
        for (let i = 0; i < this.data.length; i++) {
            const column = this.data[i];
            for (let j = 0; j < column.length; j++) {
                if (callback(column[j], i, j) === false) {
                    return false;
                }
            }
        }

        return true;
    }

    /** Returns items of the given area inside the grid (row-major order). */
    public getArea(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): T[] {
        return getGrid2Area(this, position, size);
    }

    /** Returns non-empty cells within euclidean distance `size` of `(x, y)`. */
    public getAroundData(x: number, y: number, size = 1): Grid2Block<T>[] {
        return getGrid2AroundData(this, x, y, size);
    }

    /** Returns a uniformly random block passing `filter`. */
    public getRandomBlock(filter?: GridBlockItemFilter<T>): Grid2Block<T> | undefined {
        return getGrid2RandomBlock(this, filter);
    }
}

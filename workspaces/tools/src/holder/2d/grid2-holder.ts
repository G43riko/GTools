import type { ReadonlySimpleVector2, SimpleVector2 } from "@g43/types";
import type { ValueProvider } from "@g43/core";
import type { GridBlockItemFilter } from "../grid-filters.ts";

/** A grid cell value together with its coordinates. */
export interface Grid2Block<T> {
    /** Value stored in the cell. */
    readonly item: T;
    /** Coordinates of the cell. */
    readonly coordinates: SimpleVector2;
}

/**
 * Common interface of all 2D grid holders.
 *
 * Implementations:
 * - `Grid2ArrayHolder` – dense, fixed size, single row-major array (fastest),
 * - `Grid2MapHolder` – dense, fixed size, array of columns,
 * - `Grid2HashMapHolder`, `Grid2StringHolder`, `Grid2ObjectHolder`, `Grid2ObjectMapHolder` – sparse and unbounded.
 */
export interface Grid2Holder<T> {
    /** Number of cells (dense holders) or stored cells (sparse holders). */
    readonly length: number;

    /** Returns the value at `(x, y)`. */
    get(x: number, y: number): T | undefined;

    /** Stores `value` at `(x, y)`. */
    set(x: number, y: number, value: T): void;

    /**
     * Iterates over all elements. When the callback returns `false`, the iteration stops
     * and `forEach` returns `false`; otherwise it returns `true`.
     *
     * @param callback - function to be executed on each element
     */
    forEach(callback: (block: T, x: number, y: number) => unknown): boolean;

    /** Replaces the value at `(x, y)` with the result of `transformer`. */
    transform?(x: number, y: number, transformer: (value: T) => T): void;

    /** Fills all cells with values from `value`. */
    fill?(value: ValueProvider<T, [number, number]>): void;

    /** Stores a block at its coordinates. */
    setHolder?(holder: Grid2Block<T>): void;

    /** Swaps the values of two cells. */
    swap?(ax: number, ay: number, bx: number, by: number): void;

    /** Mirrors the grid along the X axis. */
    mirrorX?(): void;

    /** Mirrors the grid along the Y axis. */
    mirrorY?(): void;

    /** Rotates the grid clockwise. */
    rotateCW?(): void;

    /** Rotates the grid counter-clockwise. */
    rotateCCW?(): void;

    /** Removes all values. */
    clear(): void;

    /** Returns cells within euclidean distance `size` of `(x, y)`. */
    getAroundData(x: number, y: number, size?: number): Grid2Block<T>[];

    /** Returns a random block passing `filter`, or `undefined`. */
    getRandomBlock(filter?: GridBlockItemFilter<T>): Grid2Block<T> | undefined;

    /** Returns values of the area starting at `position` with the given `size`. */
    getArea(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): T[];
}

/**
 * Read-only view of a {@link Grid2Holder}.
 */
export type ReadonlyGrid2Holder<T> = Pick<
    Grid2Holder<T>,
    "length" | "get" | "forEach" | "getAroundData" | "getRandomBlock" | "getArea"
>;

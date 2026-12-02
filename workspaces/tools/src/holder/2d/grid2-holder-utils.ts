import type { ReadonlySimpleVector2 } from "@g43/types";
import type { GridBlockItemFilter } from "../grid-filters.ts";
import type { Grid2Block, Grid2Holder } from "./grid2-holder.ts";

/**
 * Generic implementations of {@link Grid2Holder} queries built on top of `get` and `forEach`.
 *
 * They are used by holders without a faster, storage-specific implementation.
 *
 * @module
 */

/**
 * Returns items of the area starting at `position` with the given `size` (row-major order).
 *
 * @param holder - Holder to read from.
 * @param position - Top-left corner of the area.
 * @param size - Width and height of the area.
 * @param includeEmpty - When `true`, `undefined` cells are included as well.
 * @returns Items of the area.
 */
export function getGrid2Area<T>(
    holder: Pick<Grid2Holder<T>, "get">,
    position: ReadonlySimpleVector2,
    size: ReadonlySimpleVector2,
    includeEmpty = false,
): T[] {
    const result: T[] = [];
    const maxX = position.x + size.x;
    const maxY = position.y + size.y;
    for (let y = position.y; y < maxY; y++) {
        for (let x = position.x; x < maxX; x++) {
            const item = holder.get(x, y);
            if (item !== undefined || includeEmpty) {
                result.push(item as T);
            }
        }
    }

    return result;
}

/**
 * Returns all non-empty cells whose euclidean distance from `(x, y)` is at most `size` (row-major order).
 *
 * @param holder - Holder to read from.
 * @param x - Center X.
 * @param y - Center Y.
 * @param size - Radius (default `1`).
 * @returns Blocks with item and coordinates.
 */
export function getGrid2AroundData<T>(
    holder: Pick<Grid2Holder<T>, "get">,
    x: number,
    y: number,
    size = 1,
): Grid2Block<T>[] {
    const result: Grid2Block<T>[] = [];
    const sizeSq = size * size;
    for (let j = y - size; j <= y + size; j++) {
        const dy = j - y;
        for (let i = x - size; i <= x + size; i++) {
            const dx = i - x;
            if (dx * dx + dy * dy > sizeSq) {
                continue;
            }
            const item = holder.get(i, j);
            if (item !== undefined) {
                result.push({ item, coordinates: { x: i, y: j } });
            }
        }
    }

    return result;
}

/**
 * Returns a uniformly random block passing `filter` using reservoir sampling (one pass, no allocation).
 *
 * @param holder - Holder to iterate.
 * @param filter - Optional predicate.
 * @returns A random matching block, or `undefined` when there is none.
 */
export function getGrid2RandomBlock<T>(
    holder: Pick<Grid2Holder<T>, "forEach">,
    filter?: GridBlockItemFilter<T>,
): Grid2Block<T> | undefined {
    let result: Grid2Block<T> | undefined;
    let matches = 0;
    holder.forEach((item, x, y) => {
        if ((!filter || filter(item)) && Math.random() * ++matches < 1) {
            result = { item, coordinates: { x, y } };
        }
    });

    return result;
}

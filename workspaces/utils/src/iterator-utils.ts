/**
 * Helpers for iterating over 2D/3D/4D grids and neighbourhoods without allocating arrays.
 *
 * @module
 */

/**
 * Collection of static grid iteration helpers.
 *
 * All methods invoke the callback synchronously and allocate nothing per visited cell.
 */
export class IteratorUtils {
    /**
     * Iterates over every `(a, b)` pair in the inclusive rectangle `[startA..endA] × [startB..endB]`.
     *
     * @param startA - First value of the outer dimension (inclusive).
     * @param startB - First value of the inner dimension (inclusive).
     * @param endA - Last value of the outer dimension (inclusive).
     * @param endB - Last value of the inner dimension (inclusive).
     * @param callback - Called for every pair; `a` changes slowest.
     *
     * @example
     * ```ts
     * import { assertEquals } from "@std/assert";
     *
     * const visited: string[] = [];
     * IteratorUtils.iterateGrid(0, 0, 1, 1, (a, b) => visited.push(`${a}${b}`));
     * assertEquals(visited, ["00", "01", "10", "11"]);
     * ```
     */
    public static iterateGrid(
        startA: number,
        startB: number,
        endA: number,
        endB: number,
        callback: (a: number, b: number) => void,
    ): void {
        for (let a = startA; a <= endA; a++) {
            for (let b = startB; b <= endB; b++) {
                callback(a, b);
            }
        }
    }

    /**
     * Iterates over a `x × y` grid in row-major order (`x` changes fastest).
     *
     * @param x - Width of the grid.
     * @param y - Height of the grid.
     * @param callback - Called with the cell coordinates and its linear index (`index = cy * x + cx`).
     *
     * @example
     * ```ts
     * import { assertEquals } from "@std/assert";
     *
     * const visited: number[][] = [];
     * IteratorUtils.iterateXY(2, 2, (x, y, i) => visited.push([x, y, i]));
     * assertEquals(visited, [[0, 0, 0], [1, 0, 1], [0, 1, 2], [1, 1, 3]]);
     * ```
     */
    public static iterateXY(x: number, y: number, callback: (x: number, y: number, index: number) => void): void {
        // Nested loops avoid a modulo and a division per cell (see iterator-utils.bench.ts).
        let index = 0;
        for (let j = 0; j < y; j++) {
            for (let i = 0; i < x; i++) {
                callback(i, j, index++);
            }
        }
    }

    /**
     * Iterates over a `x × y × z` grid (`z` changes fastest).
     *
     * @param x - Size of the first dimension.
     * @param y - Size of the second dimension.
     * @param z - Size of the third dimension.
     * @param callback - Called with the cell coordinates and a running index.
     */
    public static iterateXYZ(
        x: number,
        y: number,
        z: number,
        callback: (x: number, y: number, z: number, index: number) => void,
    ): void {
        let counter = 0;
        for (let i = 0; i < x; i++) {
            for (let j = 0; j < y; j++) {
                for (let k = 0; k < z; k++) {
                    callback(i, j, k, counter++);
                }
            }
        }
    }

    /**
     * Iterates over a `x × y × z × w` grid (`w` changes fastest).
     *
     * @param x - Size of the first dimension.
     * @param y - Size of the second dimension.
     * @param z - Size of the third dimension.
     * @param w - Size of the fourth dimension.
     * @param callback - Called with the cell coordinates and a running index.
     */
    public static iterateXYZW(
        x: number,
        y: number,
        z: number,
        w: number,
        callback: (x: number, y: number, z: number, w: number, index: number) => void,
    ): void {
        let counter = 0;
        for (let i = 0; i < x; i++) {
            for (let j = 0; j < y; j++) {
                for (let k = 0; k < z; k++) {
                    for (let l = 0; l < w; l++) {
                        callback(i, j, k, l, counter++);
                    }
                }
            }
        }
    }

    /**
     * Calls `callback` with `steps` evenly distributed angles in `[0, 2π)`.
     *
     * @param steps - Number of angles.
     * @param callback - Called with the angle in radians.
     */
    public static iterateAroundCircle(steps: number, callback: (angleInRadians: number) => void): void {
        const angleStep = (2 * Math.PI) / steps;
        for (let i = 0; i < steps; i++) {
            callback(i * angleStep);
        }
    }

    /**
     * Iterates over integer cells around a center.
     *
     * @param centerX - Center X coordinate.
     * @param centerY - Center Y coordinate.
     * @param radius - Radius in cells.
     * @param squared - When `true`, iterates the whole `(2r+1)²` square,
     *   otherwise only cells whose euclidean distance from the center is `<= radius`.
     * @param callback - Called for every visited cell.
     *
     * @example
     * ```ts
     * import { assertEquals } from "@std/assert";
     *
     * let square = 0;
     * let circle = 0;
     * IteratorUtils.iterateAround2D(0, 0, 1, true, () => square++);
     * IteratorUtils.iterateAround2D(0, 0, 1, false, () => circle++);
     * assertEquals(square, 9);
     * assertEquals(circle, 5);
     * ```
     */
    public static iterateAround2D(
        centerX: number,
        centerY: number,
        radius: number,
        squared: boolean,
        callback: (x: number, y: number) => unknown,
    ): void {
        const minX = centerX - radius;
        const maxX = centerX + radius;
        const minY = centerY - radius;
        const maxY = centerY + radius;

        if (squared) {
            for (let x = minX; x <= maxX; x++) {
                for (let y = minY; y <= maxY; y++) {
                    callback(x, y);
                }
            }

            return;
        }

        // Compare squared distances, so no `Math.sqrt` is needed in the inner loop (~2x faster).
        const radiusSq = radius * radius;
        for (let x = minX; x <= maxX; x++) {
            const distX = x - centerX;
            const distXSq = distX * distX;
            for (let y = minY; y <= maxY; y++) {
                const distY = y - centerY;
                if (distXSq + distY * distY <= radiusSq) {
                    callback(x, y);
                }
            }
        }
    }

    /**
     * Iterates in rings of increasing distance around `(x, z)`:
     * first the center, then the 8 cells at distance 1, then the 16 at distance 2, ...
     *
     * ```text
     *  22222
     *  21112
     *  21012
     *  21112
     *  22222
     * ```
     *
     * @param x - Center X coordinate.
     * @param z - Center Z coordinate.
     * @param distance - Number of rings (Chebyshev distance).
     * @param callback - Called for every visited cell.
     * @param finishOnFalse - When `true`, a falsy callback result stops the iteration.
     * @returns `false` when the iteration was stopped early, otherwise `true`.
     */
    public static iterateAround(
        x: number,
        z: number,
        distance: number,
        callback: (x: number, z: number) => unknown,
        finishOnFalse = false,
    ): boolean {
        if (!callback(x, z) && finishOnFalse) {
            return false;
        }

        for (let step = 1; step <= distance; step++) {
            const size = step * 2;
            const left = x - step;
            const top = z - step;
            for (let i = 0; i <= size; i++) {
                // top row;
                if (!callback(left + i, top) && finishOnFalse) {
                    return false;
                }
                // bottom row;
                if (!callback(left + i, top + size) && finishOnFalse) {
                    return false;
                }

                if (i > 0 && i < size) {
                    // left column;
                    if (!callback(left, top + i) && finishOnFalse) {
                        return false;
                    }
                    // right column;
                    if (!callback(left + size, top + i) && finishOnFalse) {
                        return false;
                    }
                }
            }
        }

        return true;
    }
}

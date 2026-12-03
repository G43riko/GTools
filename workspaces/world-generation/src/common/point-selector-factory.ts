import { Random } from "@g43/tools";
import type { ReadonlySimpleVector2 } from "@g43/types";
import { SimpleVector } from "@g43/math";
import { JitterGrid } from "./jitter-grid.ts";

/**
 * Factories of point generators used as seeds of Voronoi diagrams.
 *
 * Every factory returns a function generating `points` points inside a `size × size` square (minus `offset`).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(PointSelectorFactory.generateSquare(10)(4), [{ x: 2.5, y: 2.5 }, { x: 2.5, y: 7.5 }, { x: 7.5, y: 2.5 }, { x: 7.5, y: 7.5 }]);
 * ```
 */
export class PointSelectorFactory {
    /** One point per cell of a jitter grid with cells of size `jitterSize`, shuffled (see {@link JitterGrid}). */
    public static generateJitter(
        size: number,
        jitterSize: number,
        seed: number,
        offset = 0,
    ): (points: number) => readonly ReadonlySimpleVector2[] {
        const realSize = size - offset * 2;
        const gridSize = SimpleVector.create2(realSize / jitterSize, realSize / jitterSize);
        const random = new Random(seed);

        return (points: number) => {
            const jitterGrid = JitterGrid.createJitterGrid(gridSize, jitterSize, random.nextInt());
            const realPoints = Math.min(jitterGrid.grid.length, points);

            if (realPoints < points) {
                console.warn(`Jitter grid can generate maximaly ${jitterGrid.grid.length} points (not ${points})`);
            }

            let counter = 0;
            const result = new Array(realPoints);
            jitterGrid.grid.forEach((point) => {
                result[counter++] = { x: offset + point.x, y: offset + point.y };
            });

            return random
                .shuffleArray(result)
                .slice(0, realPoints);
        };
    }
    /** Points in the centers of a regular `√points × √points` grid. */
    public static generateSquare(size: number, offset = 0): (points: number) => readonly ReadonlySimpleVector2[] {
        const realSize = size - offset * 2;

        return (points: number) => {
            let counter = 0;
            const result = new Array(points);
            const n = Math.sqrt(points);

            for (let x = 0; x < n; x++) {
                for (let y = 0; y < n; y++) {
                    result[counter++] = {
                        x: offset + (0.5 + x) / n * realSize,
                        y: offset + (0.5 + y) / n * realSize,
                    };
                }
            }

            return result;
        };
    }

    /** Uniformly random integer points (seeded). */
    public static generateRandom(
        size: number,
        seed: number,
        offset = 10,
    ): (points: number) => readonly ReadonlySimpleVector2[] {
        const random = new Random(seed);

        return (points: number) =>
            Array.from({ length: points }, () =>
                SimpleVector.create2(
                    random.nextIntBetween(offset, size - offset),
                    random.nextIntBetween(offset, size - offset),
                ));
    }

    /** Regular grid with every other column shifted by half a cell. */
    public static generateHexagon(size: number, offset = 0): (points: number) => readonly ReadonlySimpleVector2[] {
        const realSize = size - offset * 2;

        return (points: number) => {
            let counter = 0;
            const result = new Array(points);
            const n = Math.sqrt(points);

            for (let x = 0; x < n; x++) {
                for (let y = 0; y < n; y++) {
                    result[counter++] = {
                        x: offset + (0.5 + x) / n * realSize,
                        // every other column is shifted by half a cell (`0.5 * x % 2` used to be `(0.5 * x) % 2`)
                        y: offset + (0.25 + 0.5 * (x % 2) + y) / n * realSize,
                    };
                }
            }

            return result;
        };
    }
}

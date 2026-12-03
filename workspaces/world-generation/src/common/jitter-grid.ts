import type { ReadonlySimpleVector2 } from "@g43/types";
import { Grid2ArrayHolder, type Grid2Holder, Random } from "@g43/tools";

/**
 * Creates a grid of `gridSize` cells of size `jitterSize`; each cell gets a random point within the circle inscribed
 * into the cell.
 */
function createJitteredGrid<T>(
    gridSize: ReadonlySimpleVector2,
    jitterSize: number,
    random: Random,
    provider: (x: number, y: number, center: ReadonlySimpleVector2) => T,
): Grid2ArrayHolder<T> {
    const halfJitterSize = jitterSize / 2;

    return Grid2ArrayHolder.initWithProvider(gridSize.x, gridSize.y, (x, y) => {
        const angle = random.nextFloatBetween(0, Math.PI * 2);
        const length = random.nextFloatBetween(0, halfJitterSize);
        const center = {
            x: x * jitterSize + length * Math.cos(angle) + halfJitterSize,
            y: y * jitterSize + length * Math.sin(angle) + halfJitterSize,
        };

        return provider(x, y, center);
    });
}

/**
 * Finds the cell whose jittered point is nearest to `position`.
 *
 * Only the 3×3 neighbourhood of the cell containing the position is checked (a jittered point never leaves its cell)
 * and cells outside of the grid are skipped.
 *
 * @returns Coordinates of the nearest cell, or `undefined` when the position is far outside of the grid.
 */
function findNearestCell<T>(
    grid: Grid2Holder<T>,
    jitterSize: number,
    getCenter: (item: T) => ReadonlySimpleVector2,
    position: ReadonlySimpleVector2,
): { x: number; y: number } | undefined {
    // Previously the position was divided by the number of cells instead of the cell size and border cells threw.
    const cellX = Math.floor(position.x / jitterSize);
    const cellY = Math.floor(position.y / jitterSize);

    let minDistanceSq = Infinity;
    let nearestX = 0;
    let nearestY = 0;
    for (let y = cellY - 1; y <= cellY + 1; y++) {
        for (let x = cellX - 1; x <= cellX + 1; x++) {
            const item = grid.get(x, y);
            if (item === undefined) {
                continue;
            }
            const center = getCenter(item);
            const dx = position.x - center.x;
            const dy = position.y - center.y;
            const distanceSq = dx * dx + dy * dy;
            if (distanceSq < minDistanceSq) {
                minDistanceSq = distanceSq;
                nearestX = x;
                nearestY = y;
            }
        }
    }

    return minDistanceSq === Infinity ? undefined : { x: nearestX, y: nearestY };
}

const identity = (point: ReadonlySimpleVector2) => point;

/**
 * Grid of randomly displaced ("jittered") points: every cell of size `jitterSize` contains exactly one point.
 *
 * Gives evenly distributed but natural looking points (e.g. Voronoi seeds).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const grid = JitterGrid.createJitterGrid({ x: 4, y: 3 }, 10, 42);
 * assertEquals(grid.getMapWidth(), 40);
 * assertEquals(grid.grid.length, 12);
 *
 * const center = grid.getCenterByCoordinates(2, 1)!;
 * assertEquals(grid.getCoordinateByPosition(center), { x: 2, y: 1 });
 * ```
 */
export class JitterGrid {
    /** Number of cells. */
    public readonly gridSize: ReadonlySimpleVector2;
    /** Size of a single cell. */
    public readonly jitterSize: number;
    /** Point of every cell. */
    public readonly grid: Grid2Holder<ReadonlySimpleVector2>;

    /**
     * Creates a grid with one randomly placed point per cell.
     *
     * @param gridSize - Number of cells.
     * @param jitterSize - Size of a single cell.
     * @param seed - Seed of the generator.
     * @returns A new jitter grid.
     */
    public static createJitterGrid(gridSize: ReadonlySimpleVector2, jitterSize: number, seed = 1): JitterGrid {
        return new JitterGrid(gridSize, jitterSize, seed);
    }

    /**
     * Creates a new {@link JitterGrid}.
     *
     * @param gridSize - Number of cells.
     * @param jitterSize - Size of a single cell.
     * @param seed - Seed of the generator.
     */
    public constructor(gridSize: ReadonlySimpleVector2, jitterSize: number, seed = 1) {
        this.gridSize = gridSize;
        this.jitterSize = jitterSize;
        this.grid = createJitteredGrid(gridSize, jitterSize, new Random(seed), (_x, _y, center) => center);
    }

    /** Width of the covered area. */
    public getMapWidth(): number {
        return this.gridSize.x * this.jitterSize;
    }

    /** Height of the covered area. */
    public getMapHeight(): number {
        return this.gridSize.y * this.jitterSize;
    }

    /** Point of the cell at the given coordinates. */
    public getCenterByCoordinates(x: number, y: number): ReadonlySimpleVector2 | undefined {
        return this.grid.get(x, y);
    }

    /**
     * Returns the point nearest to `position`.
     *
     * @throws Error when the position is far outside of the grid.
     */
    public getCenterByPosition(position: ReadonlySimpleVector2): ReadonlySimpleVector2 {
        const coordinates = this.getCoordinateByPosition(position);

        return this.getCenterByCoordinates(coordinates.x, coordinates.y) as ReadonlySimpleVector2;
    }

    /**
     * Returns the coordinates of the cell whose point is nearest to `position`.
     *
     * @throws Error when the position is far outside of the grid.
     */
    public getCoordinateByPosition(position: ReadonlySimpleVector2): ReadonlySimpleVector2 {
        const coordinates = findNearestCell(this.grid, this.jitterSize, identity, position);
        if (!coordinates) {
            throw new Error(`Position ${position.x}, ${position.y} is outside of the grid`);
        }

        return coordinates;
    }
}

/**
 * {@link JitterGrid} storing a value for every cell.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const grid = new JitterGridGeneric({ x: 3, y: 3 }, 10, (x, y) => `${x}:${y}`, 7);
 * assertEquals(grid.getItemByCoordinates(1, 2), "1:2");
 * assertEquals(grid.getItemByPosition({ x: 15, y: 15 }), "1:1");
 * ```
 */
export class JitterGridGeneric<T> {
    private readonly gridSize: ReadonlySimpleVector2;
    private readonly jitterSize: number;
    private readonly grid: Grid2Holder<{ center: ReadonlySimpleVector2; value: T }>;

    /**
     * Creates a new {@link JitterGridGeneric}.
     *
     * @param gridSize - Number of cells.
     * @param jitterSize - Size of a single cell.
     * @param provider - Creates the value of a cell.
     * @param seed - Seed of the generator (previously the points were not reproducible).
     */
    public constructor(
        gridSize: ReadonlySimpleVector2,
        jitterSize: number,
        provider: (x: number, y: number, center: ReadonlySimpleVector2) => T,
        seed = 1,
    ) {
        this.gridSize = gridSize;
        this.jitterSize = jitterSize;
        this.grid = createJitteredGrid(gridSize, jitterSize, new Random(seed), (x, y, center) => ({
            center,
            value: provider(x, y, center),
        }));
    }

    /** Value of the cell at the given coordinates. */
    public getItemByCoordinates(x: number, y: number): T | undefined {
        return this.grid.get(x, y)?.value;
    }

    /** Value of the cell whose point is nearest to `position` (`undefined` far outside of the grid). */
    public getItemByPosition(position: ReadonlySimpleVector2): T | undefined {
        const coordinates = findNearestCell(this.grid, this.jitterSize, (item) => item.center, position);

        return coordinates && this.getItemByCoordinates(coordinates.x, coordinates.y);
    }

    /**
     * Creates a grid without values.
     *
     * @param gridSize - Number of cells.
     * @param jitterSize - Size of a single cell.
     * @param seed - Seed of the generator.
     */
    public static createJitterGrid(
        gridSize: ReadonlySimpleVector2,
        jitterSize: number,
        seed = 1,
    ): JitterGridGeneric<undefined> {
        return new JitterGridGeneric(gridSize, jitterSize, () => undefined, seed);
    }

    /**
     * Creates only the jittered points.
     *
     * @param gridSize - Number of cells.
     * @param jitterSize - Size of a single cell.
     * @param seed - Seed of the generator.
     */
    public static createGrid(
        gridSize: ReadonlySimpleVector2,
        jitterSize: number,
        seed = 1,
    ): Grid2Holder<ReadonlySimpleVector2> {
        return createJitteredGrid(gridSize, jitterSize, new Random(seed), (_x, _y, center) => center);
    }
}

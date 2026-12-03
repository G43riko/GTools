/**
 * Fixed-size uniform grids for broad-phase collision detection of circles.
 *
 * @module
 */

/** A circular entity stored in a {@link StaticSpatialHash}. */
export interface SpatialHashEntity {
    /** X coordinate of the center. */
    x: number;
    /** Y coordinate of the center. */
    y: number;
    /** Radius. */
    r: number;
}

/** Minimal canvas API used by the debug renderers. */
export type SpatialHashRenderContext = Pick<CanvasRenderingContext2D, "strokeRect" | "strokeStyle">;

/** A single cell of a {@link StaticSpatialHash}. */
export class SpatialHashBucket<T extends SpatialHashEntity = SpatialHashEntity> {
    private readonly entities: T[] = [];
    /** Index of the cell in the grid (row-major). */
    public readonly index: number;

    /** Number of entities in the cell. */
    public get length(): number {
        return this.entities.length;
    }

    /**
     * Creates a new {@link SpatialHashBucket}.
     *
     * @param index - Index of the cell in the grid (row-major).
     */
    public constructor(index: number) {
        this.index = index;
    }

    /**
     * Calls `callback` for every entity in the cell.
     *
     * @param callback - Called with the entity and its index inside the cell.
     */
    public forEachEntity(callback: (entity: T, index: number) => unknown): void {
        for (let i = 0; i < this.entities.length; i++) {
            callback(this.entities[i], i);
        }
    }

    /**
     * Adds an entity to the cell.
     *
     * @param entity - Entity to add.
     */
    public addEntity(entity: T): void {
        this.entities.push(entity);
    }

    /**
     * Removes an entity from the cell (swap-remove, so the order of the other entities may change).
     *
     * @param entity - Entity to remove.
     * @returns `true` when the entity was in the cell.
     */
    public removeEntity(entity: T): boolean {
        const index = this.entities.indexOf(entity);
        if (index < 0) {
            return false;
        }
        const last = this.entities.pop() as T;
        if (index < this.entities.length) {
            this.entities[index] = last;
        }

        return true;
    }
}

/**
 * @deprecated Renamed to {@link SpatialHashBucket}.
 */
export const Bucket: typeof SpatialHashBucket = SpatialHashBucket;
/**
 * @deprecated Renamed to {@link SpatialHashBucket}.
 */
export type Bucket<T extends SpatialHashEntity = SpatialHashEntity> = SpatialHashBucket<T>;

/**
 * Uniform grid of `width × height` cells of size `tileSize`, starting at `[0, 0]`.
 *
 * Every entity is stored in all cells its bounding square overlaps. Entities outside of the grid are clamped to the
 * border cells. Entities must be removed before their position or radius changes and added again afterwards.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const hash = new StaticSpatialHash(10, 10, 32);
 * const a = { x: 10, y: 10, r: 5 };
 * const b = { x: 40, y: 10, r: 5 };
 * const c = { x: 300, y: 300, r: 5 };
 * [a, b, c].forEach((entity) => hash.addEntity(entity));
 *
 * assertEquals(hash.getNearby({ x: 30, y: 10, r: 10 }), new Set([a, b]));
 * ```
 */
export class StaticSpatialHash<T extends SpatialHashEntity = SpatialHashEntity> {
    /** Number of columns. */
    public readonly width: number;
    /** Number of rows. */
    public readonly height: number;
    /** Size of a single cell. */
    public readonly tileSize: number;
    /** Buckets. */
    protected readonly buckets: SpatialHashBucket<T>[];
    /** Extra distance added to every query (see {@link StaticSpatialHashWithSmallObjects}). */
    protected readonly queryMargin: number = 0;

    /**
     * Creates a new {@link StaticSpatialHash}.
     *
     * @param width - Number of columns.
     * @param height - Number of rows.
     * @param tileSize - Size of a single cell.
     */
    public constructor(width: number, height: number, tileSize: number) {
        this.width = width;
        this.height = height;
        this.tileSize = tileSize;
        this.buckets = Array.from({ length: width * height }, (_, index) => new SpatialHashBucket<T>(index));
    }

    /**
     * Adds an entity to every cell it overlaps.
     *
     * @param entity - Entity to add.
     */
    public addEntity(entity: T): void {
        this.forEachCellIndex(entity.x, entity.y, entity.r, (index) => this.buckets[index].addEntity(entity));
    }

    /**
     * Removes an entity (it must have the same position and radius as when it was added).
     *
     * @param entity - Entity to remove.
     * @returns `true` when the entity was found.
     */
    public removeEntity(entity: T): boolean {
        let removed = false;
        this.forEachCellIndex(entity.x, entity.y, entity.r, (index) => {
            removed = this.buckets[index].removeEntity(entity) || removed;
        });

        return removed;
    }

    /**
     * Returns all entities stored in the cells around `entity` (a superset of the overlapping entities).
     *
     * @param entity - Query circle. It is included in the result when it is stored in the hash.
     * @param result - Optional set the entities are added to.
     * @returns Candidate entities.
     */
    public getNearby(entity: SpatialHashEntity, result: Set<T> = new Set<T>()): Set<T> {
        const add = (item: T) => result.add(item);
        this.forEachCellIndex(entity.x, entity.y, entity.r + this.queryMargin, (index) => {
            this.buckets[index].forEachEntity(add);
        });

        return result;
    }

    /** Index of the cell containing the given point (clamped to the grid). */
    protected getIdForPosition(x: number, y: number): number {
        return this.clampColumn(Math.floor(x / this.tileSize)) +
            this.clampRow(Math.floor(y / this.tileSize)) * this.width;
    }

    /** Calls `callback` for the index of every cell overlapping the square around the given circle. */
    protected forEachCellIndex(x: number, y: number, r: number, callback: (index: number) => void): void {
        const tileSize = this.tileSize;
        const minX = this.clampColumn(Math.floor((x - r) / tileSize));
        const maxX = this.clampColumn(Math.floor((x + r) / tileSize));
        const minY = this.clampRow(Math.floor((y - r) / tileSize));
        const maxY = this.clampRow(Math.floor((y + r) / tileSize));

        for (let row = minY; row <= maxY; row++) {
            const offset = row * this.width;
            for (let column = minX; column <= maxX; column++) {
                callback(offset + column);
            }
        }
    }

    /** Clamps a column index into the grid. */
    private clampColumn(column: number): number {
        return column < 0 ? 0 : column >= this.width ? this.width - 1 : column;
    }

    /** Clamps a row index into the grid. */
    private clampRow(row: number): number {
        return row < 0 ? 0 : row >= this.height ? this.height - 1 : row;
    }

    /**
     * Debug helper: strokes all cells used by `entity` and (smaller) the cell containing its center.
     *
     * @param context - Target canvas context.
     * @param entity - Inspected entity.
     */
    public renderTilesFor(context: SpatialHashRenderContext, entity: SpatialHashEntity): void {
        const offset = 2;
        const tileSize = this.tileSize;
        this.forEachCellIndex(entity.x, entity.y, entity.r + this.queryMargin, (index) => {
            const x = index % this.width;
            const y = Math.floor(index / this.width);
            context.strokeRect(
                x * tileSize + offset,
                y * tileSize + offset,
                tileSize - offset * 2,
                tileSize - offset * 2,
            );
        });
        const centerX = Math.floor(entity.x / tileSize);
        const centerY = Math.floor(entity.y / tileSize);
        context.strokeRect(
            centerX * tileSize + offset * 2,
            centerY * tileSize + offset * 2,
            tileSize - offset * 4,
            tileSize - offset * 4,
        );
    }

    /**
     * Debug helper: strokes the whole grid in red.
     *
     * @param context - Target canvas context.
     */
    public renderMap(context: SpatialHashRenderContext): void {
        context.strokeStyle = "#ff0000";
        for (let x = 0; x < this.width; x++) {
            for (let y = 0; y < this.height; y++) {
                context.strokeRect(x * this.tileSize, y * this.tileSize, this.tileSize, this.tileSize);
            }
        }
    }
}

/**
 * Variant of {@link StaticSpatialHash} for entities with a radius of at most `tileSize`.
 *
 * Every entity is stored only in the cell containing its center, which makes insertions and removals cheaper.
 * Queries are therefore extended by `tileSize`, so entities centered in a neighbouring cell are still found.
 *
 * @example
 * ```ts
 * import { assert } from "@std/assert";
 *
 * const hash = new StaticSpatialHashWithSmallObjects(10, 10, 32);
 * const neighbour = { x: 33, y: 10, r: 8 };
 * hash.addEntity(neighbour);
 *
 * assert(hash.getNearby({ x: 28, y: 10, r: 2 }).has(neighbour));
 * ```
 */
export class StaticSpatialHashWithSmallObjects<T extends SpatialHashEntity = SpatialHashEntity>
    extends StaticSpatialHash<T> {
    /** Query margin. */
    protected override readonly queryMargin: number;

    /**
     * Creates a new {@link StaticSpatialHashWithSmallObjects}.
     *
     * @param width - Number of columns.
     * @param height - Number of rows.
     * @param tileSize - Size of a single cell (and maximal radius of an entity).
     */
    public constructor(width: number, height: number, tileSize: number) {
        super(width, height, tileSize);
        this.queryMargin = tileSize;
    }

    /**
     * Adds an entity to the cell containing its center.
     *
     * @param entity - Entity to add.
     * @throws Error when the radius of the entity is bigger than `tileSize`.
     */
    public override addEntity(entity: T): void {
        if (entity.r > this.tileSize) {
            throw new Error("Entity's radius must be lower than tileSize");
        }
        this.buckets[this.getIdForPosition(entity.x, entity.y)].addEntity(entity);
    }

    /**
     * Removes an entity (it must have the same position as when it was added).
     *
     * @param entity - Entity to remove.
     * @returns `true` when the entity was found.
     */
    public override removeEntity(entity: T): boolean {
        return this.buckets[this.getIdForPosition(entity.x, entity.y)].removeEntity(entity);
    }
}

import { getValueFromProvider, type ValueProvider } from "@g43/core";
import type { ReadonlySimpleVector2 } from "@g43/types";
import type { GridBlockItemFilter } from "../grid-filters.ts";
import type { Grid2Block, Grid2Holder } from "./grid2-holder.ts";

function getMapIndex(x: number, y: number, width: number): number {
    return y * width + x;
}

function getCoordinates(index: number, width: number): ReadonlySimpleVector2 {
    return {
        x: index % width,
        y: Math.floor(index / width),
    };
}

/**
 * Dense, fixed-size 2D grid stored in a single row-major array (`index = y * width + x`).
 *
 * Fastest holder for full grids; all coordinates must be inside `[0, size)`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const grid = Grid2ArrayHolder.initWithProvider(3, 2, (x, y) => `${x}:${y}`);
 * assertEquals(grid.get(2, 1), "2:1");
 * assertEquals(grid.length, 6);
 * ```
 */
export class Grid2ArrayHolder<T> implements Grid2Holder<T> {
    /** Width (`x`) and height (`y`) of the grid. */
    public readonly size: ReadonlySimpleVector2;
    private readonly _data: T[];
    /**
     * Reusable "visited" marks for graph searches: a cell is visited when its stamp equals the current
     * generation, so searches neither allocate nor clear a buffer per call.
     */
    private visitStamps?: Uint32Array;
    private visitGeneration = 0;
    /** Read-only view of the underlying row-major array. */
    public readonly data: readonly T[];

    /**
     * Creates a new {@link Grid2ArrayHolder}.
     *
     * @param size - Width and height of the grid.
     * @param _data - Row-major data of length `size.x * size.y` (used directly, not copied).
     */
    public constructor(size: ReadonlySimpleVector2, _data: T[]) {
        this.size = size;
        this._data = this.data = _data;
    }

    /** The larger of width and height. */
    public get maxSize(): number {
        return Math.max(this.size.x, this.size.y);
    }

    /** Number of cells (`width * height`). */
    public get length(): number {
        return this._data.length;
    }

    /** Resets every cell to `undefined`; the size of the grid is kept. */
    public clear(): void {
        this._data.fill(undefined as unknown as T);
    }

    public swap(ax: number, ay: number, bx: number, by: number): void {
        const aIndex = this.getIndex(ax, ay);
        const bIndex = this.getIndex(bx, by);
        const tmp = this._data[aIndex];
        this._data[aIndex] = this._data[bIndex];
        this._data[bIndex] = tmp;
    }

    /**
     * Creates a grid with every cell set to `defaultValue`.
     *
     * @param x - Width.
     * @param y - Height.
     * @param defaultValue - Initial value of all cells (default `null`).
     * @returns New grid.
     */
    public static initEmpty<T>(x: number, y: number, defaultValue: T = null as unknown as T): Grid2ArrayHolder<T> {
        const size = x * y;
        const result = new Array<T>(size);
        result.fill(defaultValue);

        return new Grid2ArrayHolder<T>({ x, y }, result);
    }

    /**
     * Creates a grid whose cells are produced by `provider`.
     *
     * @param x - Width.
     * @param y - Height.
     * @param provider - Called once per cell with its coordinates.
     * @returns New grid.
     */
    public static initWithProvider<T>(
        x: number,
        y: number,
        provider: (x: number, y: number) => T,
    ): Grid2ArrayHolder<T> {
        const result = new Array<T>(x * y);
        let index = 0;
        // Nested loops avoid allocating a coordinates object per cell.
        for (let j = 0; j < y; j++) {
            for (let i = 0; i < x; i++) {
                result[index++] = provider(i, j);
            }
        }

        return new Grid2ArrayHolder<T>({ x, y }, result);
    }

    /**
     * Replaces all cells with `data`.
     *
     * @param data - Row-major data with exactly {@link length} items.
     * @throws Error when the length differs.
     */
    public setData(data: readonly T[]): void {
        if (data.length !== this._data.length) {
            throw new Error("Array with new data must be same size");
        }

        // Index copy instead of `push(...data)`, which overflows the call stack for big grids.
        for (let i = 0; i < data.length; i++) {
            this._data[i] = data[i];
        }
    }

    /** Returns the value at `(x, y)`. */
    public get(x: number, y: number): T {
        return this._data[this.getIndex(x, y)];
    }

    /**
     * Returns the value at `(x, y)` or throws when it is falsy.
     *
     * @throws Error when there is no (truthy) item.
     */
    public require(x: number, y: number): T {
        const item = this.get(x, y);

        if (!item) {
            throw new Error(`Cannot get item at ${x}, ${y}`);
        }

        return item;
    }

    /** Returns the value of a random cell. */
    public getRandom(): T | undefined {
        return this.get(Math.floor(Math.random() * this.size.x), Math.floor(Math.random() * this.size.y));
    }

    /** Returns the value of a random cell or throws when it is falsy. */
    public requireRandom(): T {
        return this.require(Math.floor(Math.random() * this.size.x), Math.floor(Math.random() * this.size.y));
    }

    /** Stores `value` at `(x, y)`. */
    public set(x: number, y: number, value: T): void {
        this._data[this.getIndex(x, y)] = value;
    }

    /** Sets the cell at `(x, y)` to `undefined`. */
    public delete(x: number, y: number): void {
        this._data[this.getIndex(x, y)] = undefined as unknown as T;
    }

    /** Returns the index. */
    private getIndex(x: number, y: number): number {
        return getMapIndex(x, y, this.size.x);
    }

    /** Returns the coordinates. */
    private getCoordinates(index: number): ReadonlySimpleVector2 {
        return getCoordinates(index, this.size.x);
    }

    /**
     * Returns the value at `(x, y)`; when it is falsy, a new value is created by `provider` and stored.
     */
    public getOrCreate(x: number, y: number, provider: ValueProvider<T>): T {
        const index = this.getIndex(x, y);

        const existingItem = this._data[index];
        if (existingItem) {
            return existingItem;
        }
        const newItem = getValueFromProvider(provider);
        this._data[index] = newItem;

        return newItem;
    }

    /**
     * Returns all cells whose euclidean distance from `(x, y)` is at most `size` (row-major order).
     *
     * @param x - Center X.
     * @param y - Center Y.
     * @param size - Radius (default `1`).
     * @returns Blocks with item and coordinates.
     */
    public getAroundData(x: number, y: number, size = 1): Grid2Block<T>[] {
        const minX = Math.max(0, x - size);
        const minY = Math.max(0, y - size);
        const maxX = Math.min(this.size.x - 1, size + x);
        const maxY = Math.min(this.size.y - 1, size + y);
        const sizeSq = size * size;
        const result: Grid2Block<T>[] = [];

        // Distance is checked before a block is created, so no blocks are allocated just to be filtered out.
        for (let j = minY; j <= maxY; j++) {
            const dy = j - y;
            let index = this.getIndex(minX, j);
            for (let i = minX; i <= maxX; i++, index++) {
                const dx = i - x;
                if (dx * dx + dy * dy <= sizeSq) {
                    result.push({ item: this._data[index], coordinates: { x: i, y: j } });
                }
            }
        }

        return result;
    }

    /** Same as {@link getAroundData} but returns only the items. */
    public getAround(x: number, y: number, size = 1): T[] {
        return this.getAroundData(x, y, size).map((e) => e.item);
    }

    /** Returns items of the square `[x - size, x + size] × [y - size, y + size]` clipped to the grid. */
    public getAroundSQ(x: number, y: number, size = 1): T[] {
        const minPosition = {
            x: Math.max(0, x - size),
            y: Math.max(0, y - size),
        };

        const maxPosition = {
            x: Math.min(this.size.x - 1, size + x),
            y: Math.min(this.size.y - 1, size + y),
        };

        return this.getAreaInternally(
            minPosition,
            {
                x: maxPosition.x - minPosition.x + 1,
                y: maxPosition.y - minPosition.y + 1,
            },
            "data",
        );
    }

    /** Returns items of the rectangle spanned by two corner points (inclusive). */
    public getBetween(pointA: ReadonlySimpleVector2, pointB: ReadonlySimpleVector2): T[] {
        const min = {
            x: Math.min(pointA.x, pointB.x),
            y: Math.min(pointA.y, pointB.y),
        };
        const max = {
            x: Math.max(pointA.x, pointB.x),
            y: Math.max(pointA.y, pointB.y),
        };

        return this.getAreaInternally(min, {
            x: max.x - min.x + 1,
            y: max.y - min.y + 1,
        }, "data");
    }

    /**
     * Breadth-first search (4-neighbourhood) for the nearest cells matching `condition`.
     *
     * All matches found on the closest BFS level are returned. Matching cells are not expanded further.
     *
     * @param x - Start X.
     * @param y - Start Y.
     * @param condition - Predicate a cell has to satisfy.
     * @param maxDistance - Maximal number of BFS steps from the start (default unlimited).
     * @returns Matching blocks of the nearest level, or an empty array when nothing matches.
     */
    public getNearest(
        x: number,
        y: number,
        condition: (item: T) => boolean,
        maxDistance = Infinity,
    ): Grid2Block<T>[] {
        const visited = this.startVisit();
        const generation = this.visitGeneration;
        const result: Grid2Block<T>[] = [];
        // Queue with a moving head instead of `Array.shift()`, which is O(n).
        const queue = [this.getIndex(x, y)];
        visited[queue[0]] = generation;
        let head = 0;

        for (let distance = 0; head < queue.length && distance <= maxDistance; distance++) {
            const levelEnd = queue.length;
            while (head < levelEnd) {
                const actual = queue[head++];
                const item = this._data[actual];
                if (condition(item)) {
                    result.push({ coordinates: this.getCoordinates(actual), item });
                } else {
                    this.enqueueAround4(actual, queue, visited, generation);
                }
            }

            if (result.length) {
                break;
            }
        }

        return result;
    }

    /**
     * Flood fill (4-neighbourhood) from `(x, y)` over cells matching `condition`.
     *
     * @param x - Start X.
     * @param y - Start Y.
     * @param condition - Predicate a cell has to satisfy to be included and expanded.
     * @returns All connected matching blocks (empty when the start cell does not match).
     */
    public expandConditionally(x: number, y: number, condition: (item: T) => boolean): Grid2Block<T>[] {
        const visited = this.startVisit();
        const generation = this.visitGeneration;
        const result: Grid2Block<T>[] = [];
        const queue = [this.getIndex(x, y)];
        visited[queue[0]] = generation;

        for (let head = 0; head < queue.length; head++) {
            const actual = queue[head];
            const item = this._data[actual];
            if (condition(item)) {
                result.push({ coordinates: this.getCoordinates(actual), item });
                this.enqueueAround4(actual, queue, visited, generation);
            }
        }

        return result;
    }

    /** Starts a new search generation and returns the stamp buffer. */
    private startVisit(): Uint32Array {
        if (!this.visitStamps || this.visitStamps.length !== this._data.length || this.visitGeneration >= 0xFFFFFFFF) {
            this.visitStamps = new Uint32Array(this._data.length);
            this.visitGeneration = 0;
        }
        this.visitGeneration++;

        return this.visitStamps;
    }

    /** Pushes not yet visited 4-neighbours of `centerIndex` (left, up, right, down) and marks them visited. */
    private enqueueAround4(centerIndex: number, queue: number[], visited: Uint32Array, generation: number): void {
        const width = this.size.x;
        const x = centerIndex % width;

        if (x > 0 && visited[centerIndex - 1] !== generation) {
            visited[centerIndex - 1] = generation;
            queue.push(centerIndex - 1);
        }
        if (centerIndex >= width && visited[centerIndex - width] !== generation) {
            visited[centerIndex - width] = generation;
            queue.push(centerIndex - width);
        }
        if (x + 1 < width && visited[centerIndex + 1] !== generation) {
            visited[centerIndex + 1] = generation;
            queue.push(centerIndex + 1);
        }
        if (centerIndex + width < this._data.length && visited[centerIndex + width] !== generation) {
            visited[centerIndex + width] = generation;
            queue.push(centerIndex + width);
        }
    }

    /** Returns items of the area starting at `position` with the given `size` (row-major order). */
    public getArea(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): T[] {
        return this.getAreaInternally(position, size, "data");
    }

    /** Same as {@link getArea} but returns blocks with coordinates. */
    public getAreaBlocks(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): Grid2Block<T>[] {
        return this.getAreaInternally(position, size, "block");
    }

    /** Returns the area internally. */
    private getAreaInternally(
        position: ReadonlySimpleVector2,
        size: ReadonlySimpleVector2,
        select: "indices",
    ): number[];
    /** Returns the area internally. */
    private getAreaInternally(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2, select: "data"): T[];
    /** Returns the area internally. */
    private getAreaInternally(
        position: ReadonlySimpleVector2,
        size: ReadonlySimpleVector2,
        select: "block",
    ): Grid2Block<T>[];
    private getAreaInternally(
        position: ReadonlySimpleVector2,
        size: ReadonlySimpleVector2,
        select: "indices" | "data" | "block",
    ): (number | T | Grid2Block<T>)[] {
        let counter = 0;
        let y = position.y;
        if (select === "block") {
            const gridBlocks = new Array<Grid2Block<T>>(size.x * size.y);
            for (let i = 0; i < size.y; i++) {
                let currentIndex = this.getIndex(position.x, y);
                for (let j = 0; j < size.x; j++) {
                    gridBlocks[counter++] = {
                        item: this._data[currentIndex++],
                        coordinates: { y, x: position.x + j },
                    };
                }
                y++;
            }

            return gridBlocks;
        }

        const gridIndices = new Array<number>(size.x * size.y);
        for (let i = 0; i < size.y; i++) {
            let currentIndex = this.getIndex(position.x, y);
            for (let j = 0; j < size.x; j++) {
                gridIndices[counter++] = currentIndex++;
            }
            y++;
        }

        if (select === "indices") {
            return gridIndices;
        }

        for (let i = 0; i < gridIndices.length; i++) {
            (gridIndices as unknown as T[])[i] = this._data[gridIndices[i]];
        }

        return gridIndices as unknown as T[];
    }

    /**
     * Replaces every cell with the result of `transformer`.
     *
     * @returns Always `true`.
     */
    public transformAll(transformer: (item: T, x: number, y: number) => T): boolean {
        const width = this.size.x;
        const height = this.size.y;
        let index = 0;
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++, index++) {
                this._data[index] = transformer(this._data[index], x, y);
            }
        }

        return true;
    }

    /**
     * Iterates over all cells in row-major order.
     *
     * Nested loops avoid a modulo and a division per cell (see grid.bench.ts).
     *
     * @param callback - Return `false` to stop the iteration.
     * @returns `false` when the iteration was stopped, otherwise `true`.
     */
    public forEach(callback: (item: T, x: number, y: number) => unknown): boolean {
        const width = this.size.x;
        const height = this.size.y;
        let index = 0;
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++, index++) {
                if (callback(this._data[index], x, y) === false) {
                    return false;
                }
            }
        }

        return true;
    }

    /** Replaces the cell at `(x, y)` with the result of `transformer`. */
    public transform(x: number, y: number, transformer: (value: T) => T): void {
        const index = this.getIndex(x, y);
        this._data[index] = transformer(this._data[index]);
    }

    /**
     * Tries (up to 1000 times) to find a random position whose area of `size` contains only items passing `filter`.
     *
     * @returns The block at the top-left corner of the found area, or `undefined`.
     */
    public getRandomBlockOfSize(
        size: ReadonlySimpleVector2,
        filter: GridBlockItemFilter<T>,
    ): Grid2Block<T> | undefined {
        let limit = 1000;
        while (limit-- >= 0) {
            const randomIndex = Math.floor(Math.random() * this._data.length);
            const blocks = this.getArea(this.getCoordinates(randomIndex), size);
            if (blocks.every((item) => filter(item))) {
                return {
                    item: this._data[randomIndex],
                    coordinates: this.getCoordinates(randomIndex),
                };
            }
        }
    }

    /**
     * Tries (up to 1000 random picks) to find a block passing `filter`.
     *
     * Fast for common matches, but may miss rare ones; see {@link getRandomBlock2} for an exhaustive variant.
     */
    public getRandomBlock(filter?: GridBlockItemFilter<T>): Grid2Block<T> | undefined {
        let limit = 1000;
        while (limit-- >= 0) {
            const randomIndex = Math.floor(Math.random() * this._data.length);
            const item = this._data[randomIndex];
            if (!filter || filter(item)) {
                return {
                    item,
                    coordinates: this.getCoordinates(randomIndex),
                };
            }
        }
    }

    /**
     * Returns a uniformly random block passing `filter`, or `undefined` when there is none.
     *
     * Uses reservoir sampling: one pass, no allocation (previously the whole grid was copied and shuffled
     * with a biased random comparator).
     */
    public getRandomBlock2(filter?: GridBlockItemFilter<T>): Grid2Block<T> | undefined {
        let chosenIndex = -1;

        if (!filter) {
            chosenIndex = Math.floor(Math.random() * this._data.length);
        } else {
            let matches = 0;
            for (let i = 0; i < this._data.length; i++) {
                if (filter(this._data[i]) && Math.random() * ++matches < 1) {
                    chosenIndex = i;
                }
            }
        }

        if (chosenIndex < 0) {
            return;
        }

        return {
            item: this._data[chosenIndex],
            coordinates: this.getCoordinates(chosenIndex),
        };
    }
}

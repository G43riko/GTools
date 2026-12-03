/**
 * Quad trees for 2D points and axis-aligned rectangles.
 *
 * - {@link QuadTree} stores `value`s at points,
 * - {@link QuadTreeWithPoint} stores items that are points themselves,
 * - {@link QuadTreeWithPointProvider} stores items whose point is read by a callback,
 * - {@link QuadTreeWithRect} stores rectangles ({@link MinMax2D}) and supports moving them.
 *
 * @module
 */
import { SimpleVector } from "@g43/math";
import type { MinMax2D, ReadonlySimpleVector2 } from "@g43/types";
import { minMaxMinMax2dCollision, pointRectMinMax2dCollision } from "../collisions-2d.ts";

/**
 * Axis-aligned box defined by its minimal (`low`) and maximal (`high`) corner. Bounds are inclusive.
 */
export class QuadBox {
    /** Minimal corner. */
    public readonly low: ReadonlySimpleVector2;
    /** Maximal corner. */
    public readonly high: ReadonlySimpleVector2;

    /**
     * Creates a new {@link QuadBox}.
     *
     * @param low - Minimal corner.
     * @param high - Maximal corner.
     */
    public constructor(low: ReadonlySimpleVector2, high: ReadonlySimpleVector2) {
        this.low = low;
        this.high = high;
    }

    /** Returns `true` if the box contains the point (bounds inclusive). */
    public contains(point: ReadonlySimpleVector2): boolean {
        return pointRectMinMax2dCollision(point.x, point.y, this.low.x, this.low.y, this.high.x, this.high.y);
    }

    /** Returns `true` if the boxes overlap or touch. */
    public overlaps(box: QuadBox): boolean {
        return minMaxMinMax2dCollision(
            this.low.x,
            this.low.y,
            this.high.x,
            this.high.y,
            box.low.x,
            box.low.y,
            box.high.x,
            box.high.y,
        );
    }

    /** Returns `true` if the box fully contains `box`. */
    public containsBox(box: QuadBox): boolean {
        return this.contains(box.low) && this.contains(box.high);
    }

    /**
     * Splits the box into four equal quadrants: `[low-low, high-low, high-high, low-high]`
     * (i.e. top-left, top-right, bottom-right, bottom-left in screen coordinates).
     */
    public split(): [QuadBox, QuadBox, QuadBox, QuadBox] {
        const centerX = (this.low.x + this.high.x) / 2;
        const centerY = (this.low.y + this.high.y) / 2;

        return [
            new QuadBox(this.low, SimpleVector.create2(centerX, centerY)),
            new QuadBox(SimpleVector.create2(centerX, this.low.y), SimpleVector.create2(this.high.x, centerY)),
            new QuadBox(SimpleVector.create2(centerX, centerY), this.high),
            new QuadBox(SimpleVector.create2(this.low.x, centerY), SimpleVector.create2(centerX, this.high.y)),
        ];
    }
}

/**
 * Shared implementation of the point quad trees.
 *
 * Every point is stored exactly once: in the first leaf (in {@link QuadBox.split} order) containing it.
 * Inserting an entry at an already occupied point replaces the existing entry.
 *
 * @typeParam Entry - Stored entry.
 * @typeParam Self - Concrete tree type (used for children and callbacks).
 */
export abstract class AbstractPointQuadTree<Entry, Self extends AbstractPointQuadTree<Entry, Self>> {
    /** Child quadrants, `null` for leaves. */
    protected children: [Self, Self, Self, Self] | null = null;
    /** Entries of a leaf (always empty for inner nodes). */
    protected entries: Entry[] = [];
    /** Area covered by this node. */
    public readonly box: QuadBox;
    /** Maximal number of entries in a leaf before it is subdivided. */
    protected readonly max: number;

    /**
     * Creates a new {@link AbstractPointQuadTree}.
     *
     * @param box - Area covered by the tree.
     * @param max - Maximal number of points in one leaf.
     */
    protected constructor(box: QuadBox, max: number) {
        this.box = box;
        this.max = max;
    }

    /** Returns the position of an entry. */
    protected abstract getPoint(entry: Entry): ReadonlySimpleVector2;

    /** Creates a child node covering `box`. */
    protected abstract createChild(box: QuadBox): Self;

    /** Number of stored entries (walks the whole tree). */
    public get size(): number {
        if (this.children === null) {
            return this.entries.length;
        }

        return this.children[0].size + this.children[1].size + this.children[2].size + this.children[3].size;
    }

    /**
     * Calls `callback` for this node and recursively for all its descendants (pre-order).
     *
     * @param callback - Called with the node, its entries (empty for inner nodes) and its depth.
     * @param depth - Depth of this node (default `0`).
     */
    public iterateTree(callback: (tree: Self, values: readonly Entry[], depth: number) => unknown, depth = 0): void {
        callback(this as unknown as Self, this.entries, depth);
        if (this.children !== null) {
            for (let i = 0; i < 4; i++) {
                this.children[i].iterateTree(callback, depth + 1);
            }
        }
    }

    /**
     * Inserts an entry.
     *
     * @returns The leaf the entry was inserted into, or `undefined` when the point is outside of the tree.
     */
    protected insertEntry(entry: Entry, point: ReadonlySimpleVector2): Self | undefined {
        if (!this.box.contains(point)) {
            return undefined;
        }

        if (this.children === null) {
            const entries = this.entries;
            for (let i = 0; i < entries.length; i++) {
                const existing = this.getPoint(entries[i]);
                if (existing.x === point.x && existing.y === point.y) {
                    entries[i] = entry;

                    return this as unknown as Self;
                }
            }

            if (entries.length < this.max) {
                entries.push(entry);

                return this as unknown as Self;
            }

            this.subdivide();
        }

        return this.insertIntoChildren(entry, point);
    }

    /** Inserts into children. */
    private insertIntoChildren(entry: Entry, point: ReadonlySimpleVector2): Self | undefined {
        const children = this.children as [Self, Self, Self, Self];
        for (let i = 0; i < 4; i++) {
            const result = children[i].insertEntry(entry, point);
            if (result) {
                return result;
            }
        }

        return undefined;
    }

    /** Splits the node into 4 children and moves its items into them. */
    private subdivide(): void {
        const boxes = this.box.split();
        this.children = [
            this.createChild(boxes[0]),
            this.createChild(boxes[1]),
            this.createChild(boxes[2]),
            this.createChild(boxes[3]),
        ];

        const entries = this.entries;
        this.entries = [];
        for (let i = 0; i < entries.length; i++) {
            this.insertIntoChildren(entries[i], this.getPoint(entries[i]));
        }
    }

    /**
     * Returns all entries whose point lies inside `box` (bounds inclusive).
     *
     * @param box - Queried area.
     * @param result - Optional array the entries are appended to.
     */
    public queryRange(box: QuadBox, result: Entry[] = []): Entry[] {
        if (!this.box.overlaps(box)) {
            return result;
        }

        if (this.children === null) {
            const entries = this.entries;
            const minX = box.low.x;
            const minY = box.low.y;
            const maxX = box.high.x;
            const maxY = box.high.y;
            for (let i = 0; i < entries.length; i++) {
                const point = this.getPoint(entries[i]);
                if (point.x >= minX && point.y >= minY && point.x <= maxX && point.y <= maxY) {
                    result.push(entries[i]);
                }
            }

            return result;
        }

        for (let i = 0; i < 4; i++) {
            this.children[i].queryRange(box, result);
        }

        return result;
    }

    /** Returns the entry stored exactly at `point` or `undefined`. */
    protected findEntry(point: ReadonlySimpleVector2): Entry | undefined {
        if (!this.box.contains(point)) {
            return undefined;
        }

        if (this.children === null) {
            const entries = this.entries;
            for (let i = 0; i < entries.length; i++) {
                const existing = this.getPoint(entries[i]);
                if (existing.x === point.x && existing.y === point.y) {
                    return entries[i];
                }
            }

            return undefined;
        }

        for (let i = 0; i < 4; i++) {
            const result = this.children[i].findEntry(point);
            if (result !== undefined) {
                return result;
            }
        }

        return undefined;
    }

    /**
     * Removes the entry stored exactly at `point`.
     *
     * @returns `true` when an entry was removed.
     */
    public removePoint(point: ReadonlySimpleVector2): boolean {
        if (!this.box.contains(point)) {
            return false;
        }

        if (this.children === null) {
            const entries = this.entries;
            for (let i = 0; i < entries.length; i++) {
                const existing = this.getPoint(entries[i]);
                if (existing.x === point.x && existing.y === point.y) {
                    entries.splice(i, 1);

                    return true;
                }
            }

            return false;
        }

        for (let i = 0; i < 4; i++) {
            if (this.children[i].removePoint(point)) {
                return true;
            }
        }

        return false;
    }

    /** Removes all entries and children. */
    public clear(): void {
        this.children = null;
        this.entries = [];
    }
}

/**
 * Quad tree storing items that are points themselves.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const tree = new QuadTreeWithPoint(new QuadBox({ x: 0, y: 0 }, { x: 100, y: 100 }));
 * tree.insert({ x: 10, y: 10 });
 * tree.insert({ x: 90, y: 90 });
 * assertEquals(tree.queryRange(new QuadBox({ x: 0, y: 0 }, { x: 50, y: 50 })), [{ x: 10, y: 10 }]);
 * ```
 */
export class QuadTreeWithPoint<T extends ReadonlySimpleVector2> extends AbstractPointQuadTree<T, QuadTreeWithPoint<T>> {
    /**
     * Creates a new {@link QuadTreeWithPoint}.
     *
     * @param box - Area covered by the tree.
     * @param max - Maximal number of points in one leaf.
     */
    public constructor(box: QuadBox, max = 10) {
        super(box, max);
    }

    /** Returns a point. */
    protected getPoint(entry: T): ReadonlySimpleVector2 {
        return entry;
    }

    /** Creates a child node. */
    protected createChild(box: QuadBox): QuadTreeWithPoint<T> {
        return new QuadTreeWithPoint<T>(box, this.max);
    }

    /**
     * Inserts a point. An item at the same position is replaced.
     *
     * @returns The leaf the item was inserted into, or `undefined` when it is outside of the tree.
     */
    public insert(value: T): QuadTreeWithPoint<T> | undefined {
        return this.insertEntry(value, value);
    }

    /** Returns the item at `point` or `null`. */
    public queryPoint(point: ReadonlySimpleVector2): T | null {
        return this.findEntry(point) ?? null;
    }
}

/** Entry of a {@link QuadTree}. */
export interface QuadTreeEntry<T> {
    /** Position of the value. */
    readonly point: ReadonlySimpleVector2;
    /** Stored value. */
    value: T;
}

/**
 * Quad tree storing values at points.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const tree = new QuadTree<string>(new QuadBox({ x: 0, y: 0 }, { x: 100, y: 100 }));
 * tree.insert({ x: 10, y: 10 }, "A");
 * tree.insert({ x: 10, y: 10 }, "B"); // replaces "A"
 * assertEquals(tree.queryPoint({ x: 10, y: 10 }), "B");
 * assertEquals(tree.removePoint({ x: 10, y: 10 }), true);
 * assertEquals(tree.queryPoint({ x: 10, y: 10 }), null);
 * ```
 */
export class QuadTree<T> extends AbstractPointQuadTree<QuadTreeEntry<T>, QuadTree<T>> {
    /**
     * Creates a new {@link QuadTree}.
     *
     * @param box - Area covered by the tree.
     * @param max - Maximal number of points in one leaf.
     */
    public constructor(box: QuadBox, max = 10) {
        super(box, max);
    }

    /** Returns a point. */
    protected getPoint(entry: QuadTreeEntry<T>): ReadonlySimpleVector2 {
        return entry.point;
    }

    /** Creates a child node. */
    protected createChild(box: QuadBox): QuadTree<T> {
        return new QuadTree<T>(box, this.max);
    }

    /**
     * Stores `value` at `point`. A value already stored at the same point is replaced.
     *
     * @returns The leaf the value was inserted into, or `undefined` when the point is outside of the tree.
     */
    public insert(point: ReadonlySimpleVector2, value: T): QuadTree<T> | undefined {
        return this.insertEntry({ point, value }, point);
    }

    /** Returns the value at `point` or `null` (falsy values such as `0` are returned as well). */
    public queryPoint(point: ReadonlySimpleVector2): T | null {
        const entry = this.findEntry(point);

        return entry ? entry.value : null;
    }
}

/**
 * Quad tree storing arbitrary items; the position of an item is read by `pointProvider`.
 *
 * The position of an item must not change while it is stored in the tree.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const tree = new QuadTreeWithPointProvider(
 *     new QuadBox({ x: 0, y: 0 }, { x: 100, y: 100 }),
 *     (unit: { name: string; pos: { x: number; y: number } }) => unit.pos,
 * );
 * tree.insert({ name: "a", pos: { x: 5, y: 5 } });
 * assertEquals(tree.queryPoint({ x: 5, y: 5 })?.name, "a");
 * ```
 */
export class QuadTreeWithPointProvider<T> extends AbstractPointQuadTree<T, QuadTreeWithPointProvider<T>> {
    /** Returns the position of an item. */
    public pointProvider: (item: T) => ReadonlySimpleVector2;

    /**
     * Creates a new {@link QuadTreeWithPointProvider}.
     *
     * @param box - Area covered by the tree.
     * @param pointProvider - Returns the position of an item.
     * @param max - Maximal number of points in one leaf.
     */
    public constructor(box: QuadBox, pointProvider: (item: T) => ReadonlySimpleVector2, max = 10) {
        super(box, max);
        this.pointProvider = pointProvider;
    }

    /** Returns a point. */
    protected getPoint(entry: T): ReadonlySimpleVector2 {
        return this.pointProvider(entry);
    }

    /** Creates a child node. */
    protected createChild(box: QuadBox): QuadTreeWithPointProvider<T> {
        return new QuadTreeWithPointProvider<T>(box, this.pointProvider, this.max);
    }

    /**
     * Inserts an item. An item at the same position is replaced.
     *
     * @returns The leaf the item was inserted into, or `undefined` when it is outside of the tree.
     */
    public insert(value: T): QuadTreeWithPointProvider<T> | undefined {
        return this.insertEntry(value, this.pointProvider(value));
    }

    /** Returns the item at `point` or `null`. */
    public queryPoint(point: ReadonlySimpleVector2): T | null {
        return this.findEntry(point) ?? null;
    }
}

/** Quadrant of a {@link QuadBoxWithRect}. */
export type QuadQuarter = "TL" | "TR" | "BR" | "BL";

/**
 * {@link QuadBox} with a precomputed center and helpers for {@link MinMax2D} rectangles.
 */
export class QuadBoxWithRect extends QuadBox {
    /** Center of the box. */
    public readonly center: ReadonlySimpleVector2;

    /**
     * Creates a new {@link QuadBoxWithRect}.
     *
     * @param low - Minimal corner.
     * @param high - Maximal corner.
     */
    public constructor(low: ReadonlySimpleVector2, high: ReadonlySimpleVector2) {
        super(low, high);

        this.center = SimpleVector.create((low.x + high.x) / 2, (low.y + high.y) / 2);
    }

    /** Splits the box into four equal quadrants (`[TL, TR, BR, BL]`). */
    public override split(): [QuadBoxWithRect, QuadBoxWithRect, QuadBoxWithRect, QuadBoxWithRect] {
        const centerX = this.center.x;
        const centerY = this.center.y;

        return [
            new QuadBoxWithRect(this.low, this.center),
            new QuadBoxWithRect(SimpleVector.create2(centerX, this.low.y), SimpleVector.create2(this.high.x, centerY)),
            new QuadBoxWithRect(this.center, this.high),
            new QuadBoxWithRect(SimpleVector.create2(this.low.x, centerY), SimpleVector.create2(centerX, this.high.y)),
        ];
    }

    /** Returns `true` if the box overlaps (or touches) the rectangle. */
    public overlapsMinMax(box: MinMax2D): boolean {
        return minMaxMinMax2dCollision(
            this.low.x,
            this.low.y,
            this.high.x,
            this.high.y,
            box.min.x,
            box.min.y,
            box.max.x,
            box.max.y,
        );
    }

    /** Returns `true` if the box fully contains the rectangle. */
    public containsMinMax(box: MinMax2D): boolean {
        return this.contains(box.min) && this.contains(box.max);
    }

    /**
     * Returns the quadrant fully containing the rectangle, or `null` when it spans more quadrants.
     *
     * Rectangles touching the center line are assigned to the TL side.
     */
    public isOnlyOneQuarter(box: MinMax2D): null | QuadQuarter {
        const left = box.min.x <= this.center.x;
        const top = box.min.y <= this.center.y;

        const sameQuarter = (left === box.max.x <= this.center.x) &&
            (top === box.max.y <= this.center.y);

        if (!sameQuarter) {
            return null;
        }

        if (left) {
            return top ? "TL" : "BL";
        }
        return top ? "TR" : "BR";
    }
}

const QUARTER_INDEX: Record<QuadQuarter, number> = { TL: 0, TR: 1, BR: 2, BL: 3 };

/**
 * Loose quad tree of rectangles: every rectangle is stored in the deepest node fully containing it.
 *
 * @see https://gamedev.stackexchange.com/questions/20607/quad-tree-with-a-lot-of-moving-objects
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const tree = new QuadTreeWithRect(new QuadBoxWithRect({ x: 0, y: 0 }, { x: 100, y: 100 }));
 * const a = { min: { x: 10, y: 10 }, max: { x: 20, y: 20 } };
 * tree.add(a);
 * assertEquals(tree.query({ min: { x: 0, y: 0 }, max: { x: 15, y: 15 } }), [a]);
 *
 * const moved = { min: { x: 80, y: 80 }, max: { x: 90, y: 90 } };
 * tree.move(a, moved);
 * assertEquals(tree.query({ min: { x: 0, y: 0 }, max: { x: 15, y: 15 } }), []);
 * assertEquals(tree.query({ min: { x: 85, y: 85 }, max: { x: 86, y: 86 } }), [moved]);
 * ```
 */
export class QuadTreeWithRect<T extends MinMax2D> {
    private readonly map = new WeakMap<T, QuadTreeWithRect<T>>();
    private children?: [QuadTreeWithRect<T>, QuadTreeWithRect<T>, QuadTreeWithRect<T>, QuadTreeWithRect<T>];
    private readonly values = new Array<T>();

    private readonly box: QuadBoxWithRect;
    private readonly maxDepth: number;
    private readonly parent?: QuadTreeWithRect<T>;

    private readonly depth: number;
    private readonly root: QuadTreeWithRect<T>;

    /**
     * Creates a new {@link QuadTreeWithRect}.
     *
     * @param box - Area covered by the tree.
     * @param maxDepth - Maximal depth of the tree.
     * @param parent - Parent node (internal).
     */
    public constructor(
        box: QuadBoxWithRect,
        maxDepth = 10,
        parent?: QuadTreeWithRect<T>,
    ) {
        this.box = box;
        this.maxDepth = maxDepth;
        this.parent = parent;
        this.depth = this.parent ? this.parent.depth + 1 : 0;
        this.root = this.parent ? this.parent.root : this;
    }

    /** Calls `callback` with the box of this node and of all its ancestors (from this node up). */
    public iterateBoxesUpside(callback: (value: QuadBoxWithRect) => unknown): void {
        callback(this.box);

        this.parent?.iterateBoxesUpside(callback);
    }

    /** Calls `callback` for every stored rectangle. */
    public iterateValues(callback: (value: T) => unknown): void {
        this.values.forEach((value) => callback(value));

        this.children?.forEach((child) => child.iterateValues(callback));
    }

    /**
     * Returns all rectangles overlapping (or touching) `box`.
     *
     * @param box - Queried area.
     * @param result - Optional array the rectangles are appended to.
     */
    public query(box: MinMax2D, result: T[] = []): T[] {
        const values = this.values;
        const minX = box.min.x;
        const minY = box.min.y;
        const maxX = box.max.x;
        const maxY = box.max.y;
        for (let i = 0; i < values.length; i++) {
            const value = values[i];
            if (value.min.x <= maxX && value.max.x >= minX && value.min.y <= maxY && value.max.y >= minY) {
                result.push(value);
            }
        }
        if (!this.children) {
            return result;
        }

        const center = this.box.center;
        if (minX <= center.x) {
            if (minY <= center.y) {
                this.children[0].query(box, result); // TL
            }
            if (maxY >= center.y) {
                this.children[3].query(box, result); // BL
            }
        }
        if (maxX >= center.x) {
            if (minY <= center.y) {
                this.children[1].query(box, result); // TR
            }
            if (maxY >= center.y) {
                this.children[2].query(box, result); // BR
            }
        }

        return result;
    }

    /** Closest ancestor (or this node) fully containing `box`; the root when none does. */
    private getQuadBackward(box: T): QuadTreeWithRect<T> {
        if (!this.parent || this.box.containsMinMax(box)) {
            return this;
        }

        return this.parent.getQuadBackward(box);
    }

    /**
     * Replaces `oldBox` (which must be stored in the tree) with `newBox`.
     *
     * Only the path between the old node and the new node is visited, so small moves are cheap.
     *
     * @returns The node `newBox` was stored in.
     * @throws Error when `oldBox` is not stored in the tree or `newBox` is outside of it.
     */
    public move(oldBox: T, newBox: T): QuadTreeWithRect<T> {
        const result = this.moveInternally(oldBox, newBox);
        const map = this.root.map;
        map.delete(oldBox);
        map.set(newBox, result);

        return result;
    }

    /**
     * Same as {@link move} but does not update the internal lookup map.
     *
     * @returns The node `newBox` was stored in.
     */
    public moveInternally(oldBox: T, newBox: T): QuadTreeWithRect<T> {
        const oldTree = this.root.map.get(oldBox);
        if (!oldTree) {
            throw new Error("Box is missing");
        }

        const index = oldTree.values.indexOf(oldBox);
        if (index >= 0) {
            oldTree.values.splice(index, 1);
        }

        return oldTree.getQuadBackward(newBox).addInternally(newBox);
    }

    /**
     * Adds a rectangle.
     *
     * @returns The node the rectangle was stored in.
     * @throws Error when the rectangle is outside of the tree.
     */
    public add(box: T): QuadTreeWithRect<T> {
        const result = this.addInternally(box);

        this.root.map.set(box, result);

        return result;
    }

    /**
     * Removes a rectangle.
     *
     * @returns `true` when the rectangle was stored in the tree.
     */
    public remove(box: T): boolean {
        const map = this.root.map;
        const tree = map.get(box);
        if (!tree) {
            return false;
        }
        map.delete(box);
        const index = tree.values.indexOf(box);
        if (index >= 0) {
            tree.values.splice(index, 1);
        }

        return true;
    }

    /** Returns the children. */
    private getChildren(quarter: QuadQuarter): QuadTreeWithRect<T> {
        if (!this.children) {
            const boxes = this.box.split();
            this.children = [
                new QuadTreeWithRect<T>(boxes[0], this.maxDepth, this),
                new QuadTreeWithRect<T>(boxes[1], this.maxDepth, this),
                new QuadTreeWithRect<T>(boxes[2], this.maxDepth, this),
                new QuadTreeWithRect<T>(boxes[3], this.maxDepth, this),
            ];
        }

        return this.children[QUARTER_INDEX[quarter]];
    }

    /** Adds internally. */
    private addInternally(box: T): QuadTreeWithRect<T> {
        if (!this.box.overlapsMinMax(box)) {
            throw new Error("Box outside of range");
        }

        // nodes in max depth keep everything
        if (this.depth === this.maxDepth) {
            this.values.push(box);

            return this;
        }

        const quarter = this.box.isOnlyOneQuarter(box);
        // spans more quarters, so it stays in this node
        if (!quarter) {
            this.values.push(box);

            return this;
        }

        return this.getChildren(quarter).addInternally(box);
    }
}

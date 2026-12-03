import { Vector2 } from "@g43/math";
import type { ReadonlySimpleVector2 } from "@g43/types";
import { QuadBox, QuadTree } from "./quad-tree.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

// ---------------------------------------------------------------------------
// Previous implementation kept as baseline
// ---------------------------------------------------------------------------

class QuadTreeOld<T> {
    private children:
        | [QuadTreeOld<T>, QuadTreeOld<T>, QuadTreeOld<T>, QuadTreeOld<T>]
        | null = null;
    private value: { point: ReadonlySimpleVector2; value: T }[] = [];
    public readonly box: QuadBox;
    private readonly max: number;

    /**
     * @param box
     * @param max max number of points in one quad
     */
    public constructor(
        box: QuadBox,
        max = 10,
    ) {
        this.box = box;
        this.max = max;
    }

    public iterateTree(
        callback: (
            tree: QuadTreeOld<T>,
            values: readonly {
                point: ReadonlySimpleVector2;
                value: T;
            }[],
            depth: number,
        ) => unknown,
        depth = 0,
    ): void {
        callback(this, this.value, depth);
        this.children?.forEach((subTree) => subTree.iterateTree(callback, depth + 1));
    }
    public insert(point: ReadonlySimpleVector2, value: T): this | void {
        // check if this box contains point
        if (!this.box.contains(point)) {
            return this;
        }

        // if is a leaf node and not full, then insert
        // need to check if it already exists though
        if (this.children === null && this.value.length < this.max) {
            for (const item of this.value) {
                // Update existing point
                if (Vector2.equals(item.point, point)) {
                    item.value = value;

                    return;
                }
            }
            this.value.push({ point, value });

            return this;
        }

        // if is a leaf node but full, call subdivide
        if (this.children === null) {
            // create children and insert all existing values
            this.subdivide();
        }

        // if is not a leaf node, call insert on child nodes
        this.children?.forEach((child) => {
            child.insert(point, value);
        });

        return this;
    }

    private subdivide(): void {
        // use box quadrant method to create 4 new equal child quadrants
        this.children = this.box
            .split()
            .map((child) => new QuadTreeOld<T>(child, this.max)) as [
                QuadTreeOld<T>,
                QuadTreeOld<T>,
                QuadTreeOld<T>,
                QuadTreeOld<T>,
            ];

        // try inserting each value into the new child nodes
        this.value.forEach((item) => {
            this.children?.forEach((child) => {
                child.insert(item.point, item.value);
            });
        });
        this.value = [];
    }

    public queryRange(
        box: QuadBox,
    ): readonly { point: ReadonlySimpleVector2; value: T }[] {
        // return all point/value pairs contained in range
        const result: { point: ReadonlySimpleVector2; value: T }[] = [];
        this.queryRangeRecursively(box, result);

        return result;
    }

    private queryRangeRecursively(
        box: QuadBox,
        result: { point: ReadonlySimpleVector2; value: T }[],
    ): void {
        // if query area doesn't overlap this box then return
        if (!this.box.overlaps(box)) {
            return;
        }
        // if leaf node with contained value(s), then check against contained objects
        if (this.value.length > 0) {
            for (let i = 0; i < this.value.length; i++) {
                if (box.contains(this.value[i].point)) {
                    result.push(this.value[i]);
                }
            }

            return;
        }
        // if children exist, then make recursive call on children
        if (this.children === null) {
            return;
        }

        this.children.forEach((child) => {
            child.queryRangeRecursively(box, result);
        });
    }

    public queryPoint(point: ReadonlySimpleVector2): null | T {
        // return value if tree contains point
        if (!this.box.contains(point)) {
            return null;
        }

        if (this.value.length > 0) {
            const result = this.value.find((item) => Vector2.equals(item.point, point));
            if (result) {
                return result.value;
            }
        }

        if (this.children !== null) {
            for (const child of this.children) {
                const result = child.queryPoint(point);
                if (result) {
                    return result;
                }
            }
        }

        return null;
    }
    public removePoint(point: ReadonlySimpleVector2): void {
        // return if tree doesn't contain point
        if (!this.box.contains(point)) {
            return;
        }

        let i;
        if (this.value.length > 0) {
            for (i = 0; i < this.value.length; i++) {
                if (Vector2.equals(this.value[i].point, point)) {
                    this.value.splice(i, 1);

                    return;
                }
            }

            return; // didn't contain point and is leaf node
        }

        if (this.children !== null) {
            for (i = 0; i < this.children.length; i++) {
                this.children[i].removePoint(point);
            }
        }
    }

    public clear(): void {
        this.children = null;
        this.value = [];
    }
}

// ---------------------------------------------------------------------------
// Benchmarks
// ---------------------------------------------------------------------------

let seed = 1;
const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
};
// Half of the points use integer coordinates, so many lie on split lines.
const points = Array.from({ length: 5000 }, (_, i) => ({
    x: i % 2 ? random() * 1024 : Math.floor(random() * 64) * 16,
    y: i % 2 ? random() * 1024 : Math.floor(random() * 64) * 16,
}));
const queries = Array.from({ length: 200 }, () => {
    const x = random() * 1000;
    const y = random() * 1000;
    return new QuadBox({ x, y }, { x: x + 50, y: y + 50 });
});
const rootBox = new QuadBox({ x: 0, y: 0 }, { x: 1024, y: 1024 });

const oldTree = new QuadTreeOld<number>(rootBox);
const newTree = new QuadTree<number>(rootBox);
points.forEach((point, i) => {
    oldTree.insert(point, i);
    newTree.insert(point, i);
});

Deno.bench("QuadTree.insert old", { group: "QuadTree.insert", baseline: true }, () => {
    const tree = new QuadTreeOld<number>(rootBox);
    for (let i = 0; i < points.length; i++) tree.insert(points[i], i);
});
Deno.bench("QuadTree.insert new", { group: "QuadTree.insert" }, () => {
    const tree = new QuadTree<number>(rootBox);
    for (let i = 0; i < points.length; i++) tree.insert(points[i], i);
});

Deno.bench("QuadTree.queryRange old", { group: "QuadTree.queryRange", baseline: true }, () => {
    let found = 0;
    for (const query of queries) found += oldTree.queryRange(query).length;
    sink = (sink + found) | 0;
});
Deno.bench("QuadTree.queryRange new", { group: "QuadTree.queryRange" }, () => {
    let found = 0;
    for (const query of queries) found += newTree.queryRange(query).length;
    sink = (sink + found) | 0;
});

Deno.bench("QuadTree.queryPoint old", { group: "QuadTree.queryPoint", baseline: true }, () => {
    let found = 0;
    for (let i = 0; i < 500; i++) found += oldTree.queryPoint(points[i]) ?? 0;
    sink = (sink + found) | 0;
});
Deno.bench("QuadTree.queryPoint new", { group: "QuadTree.queryPoint" }, () => {
    let found = 0;
    for (let i = 0; i < 500; i++) found += newTree.queryPoint(points[i]) ?? 0;
    sink = (sink + found) | 0;
});

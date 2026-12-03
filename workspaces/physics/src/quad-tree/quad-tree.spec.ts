import { expect } from "@std/expect";
import { describe, it } from "@std/testing/bdd";
import { SimpleVector } from "@g43/math";
import { QuadBox, QuadTree } from "./quad-tree.ts";
import { assertEquals } from "@std/assert";
import {
    QuadBoxWithRect,
    type QuadTreeEntry,
    QuadTreeWithPoint,
    QuadTreeWithPointProvider,
    QuadTreeWithRect,
} from "./quad-tree.ts";
import type { MinMax2D, SimpleVector2 } from "@g43/types";

describe("Quad tree", () => {
    it("Basic testing", () => {
        const tree = new QuadTree(
            new QuadBox(
                SimpleVector.create2(0, 0),
                SimpleVector.create2(100, 100),
            ),
        );

        expect(tree.queryRange(
            new QuadBox(
                SimpleVector.create2(0, 0),
                SimpleVector.create2(100, 100),
            ),
        )).toEqual([]);
    });

    it("Basic testing 2", () => {
        const tree = new QuadTree(
            new QuadBox(
                SimpleVector.create2(0, 0),
                SimpleVector.create2(100, 100),
            ),
        );

        tree.insert(SimpleVector.create2(10, 10), null);

        expect(tree.queryRange(
            new QuadBox(
                SimpleVector.create2(0, 5),
                SimpleVector.create2(100, 5),
            ),
        )).toEqual([]);
        expect(tree.queryRange(
            new QuadBox(
                SimpleVector.create2(0, 15),
                SimpleVector.create2(100, 15),
            ),
        )).toEqual([]);
        expect(tree.queryRange(
            new QuadBox(
                SimpleVector.create2(5, 0),
                SimpleVector.create2(5, 100),
            ),
        )).toEqual([]);
        expect(tree.queryRange(
            new QuadBox(
                SimpleVector.create2(15, 0),
                SimpleVector.create2(15, 100),
            ),
        )).toEqual([]);
        expect(
            tree.queryRange(
                new QuadBox(
                    SimpleVector.create2(5, 5),
                    SimpleVector.create2(15, 15),
                ),
            ).length,
        ).toEqual(1);
    });

    it("Basic testing 2", () => {
        const tree = new QuadTree(
            new QuadBox(
                SimpleVector.create2(0, 0),
                SimpleVector.create2(100, 100),
            ),
        );

        tree.insert(SimpleVector.create2(10, 10), "A");

        expect(tree.queryPoint(SimpleVector.create2(10, 10))).toEqual("A");
        tree.insert(SimpleVector.create2(10, 10), "B");
        expect(tree.queryPoint(SimpleVector.create2(10, 10))).toEqual("B");
        tree.removePoint(SimpleVector.create2(10, 10));
        expect(tree.queryPoint(SimpleVector.create2(10, 10))).toBeNull();
    });
});

/** Deterministic pseudo random generator (mulberry32). */
function createRandom(seed: number): () => number {
    return () => {
        seed |= 0;
        seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const byPosition = (a: SimpleVector2, b: SimpleVector2) => a.x - b.x || a.y - b.y;
const box100 = () => new QuadBox(SimpleVector.create2(0, 0), SimpleVector.create2(100, 100));

Deno.test("QuadTree matches brute force", () => {
    const random = createRandom(42);
    const tree = new QuadTree<number>(box100(), 4);
    const reference = new Map<string, QuadTreeEntry<number>>();

    for (let i = 0; i < 2000; i++) {
        // integer coordinates create many duplicates and points on split lines
        const point = { x: Math.floor(random() * 101), y: Math.floor(random() * 101) };
        const leaf = tree.insert(point, i);
        assertEquals(leaf !== undefined, true);
        reference.set(`${point.x}_${point.y}`, { point, value: i });
    }
    assertEquals(tree.size, reference.size);
    assertEquals(tree.insert({ x: 101, y: 0 }, 0), undefined);

    for (let q = 0; q < 100; q++) {
        const x = random() * 100;
        const y = random() * 100;
        const query = new QuadBox({ x, y }, { x: x + random() * 30, y: y + random() * 30 });
        const expected = [...reference.values()].filter((entry) => query.contains(entry.point));
        const actual = tree.queryRange(query);
        assertEquals(
            actual.map((entry) => entry.point).sort(byPosition),
            expected.map((entry) => entry.point).sort(byPosition),
        );
    }

    for (const [, entry] of reference) {
        assertEquals(tree.queryPoint(entry.point), entry.value);
    }

    let removed = 0;
    for (const [key, entry] of reference) {
        if (removed++ % 2) {
            assertEquals(tree.removePoint(entry.point), true);
            assertEquals(tree.removePoint(entry.point), false);
            reference.delete(key);
        }
    }
    assertEquals(tree.size, reference.size);
});

Deno.test("QuadTree returns falsy values and iterates the tree", () => {
    const tree = new QuadTree<number>(box100(), 1);
    tree.insert({ x: 1, y: 1 }, 0);
    tree.insert({ x: 99, y: 99 }, 5);
    assertEquals(tree.queryPoint({ x: 1, y: 1 }), 0);

    let nodes = 0;
    let maxDepth = 0;
    tree.iterateTree((_, __, depth) => {
        nodes++;
        maxDepth = Math.max(maxDepth, depth);
    });
    assertEquals(nodes, 5);
    assertEquals(maxDepth, 1);

    tree.clear();
    assertEquals(tree.size, 0);
});

Deno.test("QuadTreeWithPoint and QuadTreeWithPointProvider", () => {
    const pointTree = new QuadTreeWithPoint<SimpleVector2>(box100(), 2);
    const providerTree = new QuadTreeWithPointProvider<{ id: number; position: SimpleVector2 }>(
        box100(),
        (item) => item.position,
        2,
    );
    for (let i = 0; i < 50; i++) {
        const position = { x: i * 2, y: 100 - i * 2 };
        pointTree.insert(position);
        providerTree.insert({ id: i, position });
    }
    // replacing an item at the same position does not duplicate it
    pointTree.insert({ x: 0, y: 100 });
    providerTree.insert({ id: 100, position: { x: 0, y: 100 } });

    assertEquals(pointTree.size, 50);
    assertEquals(providerTree.size, 50);
    assertEquals(providerTree.queryPoint({ x: 0, y: 100 })?.id, 100);
    assertEquals(pointTree.queryPoint({ x: 1, y: 1 }), null);

    const query = new QuadBox({ x: 10, y: 10 }, { x: 20, y: 90 });
    assertEquals(pointTree.queryRange(query).length, 6);
    assertEquals(providerTree.queryRange(query).map((item) => item.id).sort((a, b) => a - b), [5, 6, 7, 8, 9, 10]);
    assertEquals(pointTree.removePoint({ x: 10, y: 90 }), true);
    assertEquals(pointTree.queryRange(query).length, 5);
});

Deno.test("QuadTreeWithRect matches brute force while moving", () => {
    const random = createRandom(7);
    const tree = new QuadTreeWithRect<MinMax2D>(
        new QuadBoxWithRect(SimpleVector.create2(0, 0), SimpleVector.create2(1000, 1000)),
        6,
    );
    const randomRect = (): MinMax2D => {
        const x = random() * 980;
        const y = random() * 980;
        return { min: { x, y }, max: { x: x + random() * 20, y: y + random() * 20 } };
    };
    let rects = Array.from({ length: 300 }, randomRect);
    rects.forEach((rect) => tree.add(rect));

    for (let round = 0; round < 5; round++) {
        rects = rects.map((rect) => {
            const moved = randomRect();
            tree.move(rect, moved);
            return moved;
        });

        let stored = 0;
        tree.iterateValues(() => stored++);
        assertEquals(stored, rects.length);

        for (let q = 0; q < 30; q++) {
            const query = randomRect();
            const expected = rects.filter((rect) =>
                rect.min.x <= query.max.x && rect.max.x >= query.min.x &&
                rect.min.y <= query.max.y && rect.max.y >= query.min.y
            );
            assertEquals(new Set(tree.query(query)), new Set(expected));
        }
    }

    assertEquals(tree.remove(rects[0]), true);
    assertEquals(tree.remove(rects[0]), false);
});

Deno.test("QuadBoxWithRect helpers", () => {
    const box = new QuadBoxWithRect({ x: 0, y: 0 }, { x: 10, y: 10 });
    assertEquals(box.isOnlyOneQuarter({ min: { x: 1, y: 1 }, max: { x: 2, y: 2 } }), "TL");
    assertEquals(box.isOnlyOneQuarter({ min: { x: 6, y: 1 }, max: { x: 7, y: 2 } }), "TR");
    assertEquals(box.isOnlyOneQuarter({ min: { x: 6, y: 6 }, max: { x: 7, y: 7 } }), "BR");
    assertEquals(box.isOnlyOneQuarter({ min: { x: 1, y: 6 }, max: { x: 2, y: 7 } }), "BL");
    assertEquals(box.isOnlyOneQuarter({ min: { x: 4, y: 4 }, max: { x: 6, y: 6 } }), null);
    assertEquals(box.containsMinMax({ min: { x: 4, y: 4 }, max: { x: 6, y: 6 } }), true);
    assertEquals(box.overlapsMinMax({ min: { x: 11, y: 4 }, max: { x: 16, y: 6 } }), false);
    assertEquals(box.containsBox(new QuadBox({ x: 1, y: 1 }, { x: 11, y: 2 })), false);
});

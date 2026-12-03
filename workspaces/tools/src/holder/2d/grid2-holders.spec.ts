import { expect } from "@std/expect";
import { describe, it } from "@std/testing/bdd";
import { Grid2ArrayHolder } from "./grid2-array-holder.ts";
import { Grid2HashMapHolder } from "./grid2-hash-map-holder.ts";
import type { Grid2Holder } from "./grid2-holder.ts";
import { Grid2MapHolder } from "./grid2-map-holder.ts";
import { Grid2ObjectHolder } from "./grid2-object-holder.ts";
import { Grid2ObjectMapHolder } from "./grid2-object-map-holder.ts";
import { Grid2StringHolder } from "./grid2-string-holder.ts";

/** Holder factories; dense holders are 4x4 and initialized with `undefined`. */
const factories: [name: string, create: () => Grid2Holder<number>, dense: boolean][] = [
    [
        "Grid2ArrayHolder",
        () => Grid2ArrayHolder.initWithProvider<number>(4, 4, () => undefined as unknown as number),
        true,
    ],
    ["Grid2MapHolder", () => Grid2MapHolder.initWithProvider<number>(4, 4, () => undefined as unknown as number), true],
    ["Grid2HashMapHolder", () => new Grid2HashMapHolder<number>(), false],
    ["Grid2StringHolder", () => new Grid2StringHolder<number>(), false],
    ["Grid2ObjectHolder", () => new Grid2ObjectHolder<number>(), false],
    ["Grid2ObjectMapHolder", () => new Grid2ObjectMapHolder<number>(), false],
];

for (const [name, create, dense] of factories) {
    describe(`${name} (Grid2Holder contract)`, () => {
        it("stores and returns values", () => {
            const holder = create();
            holder.set(1, 2, 5);
            holder.set(2, 1, 7);
            expect(holder.get(1, 2)).toBe(5);
            expect(holder.get(2, 1)).toBe(7);
            expect(holder.get(3, 3)).toBeUndefined();
        });

        it("reports length", () => {
            const holder = create();
            holder.set(0, 0, 1);
            holder.set(0, 0, 2);
            holder.set(1, 0, 3);
            expect(holder.length).toBe(dense ? 16 : 2);
        });

        it("stops forEach when the callback returns false", () => {
            const holder = create();
            holder.set(0, 0, 1);
            holder.set(1, 1, 2);
            holder.set(2, 2, 3);
            let calls = 0;
            const result = holder.forEach(() => {
                calls++;
                return false;
            });
            expect(result).toBe(false);
            expect(calls).toBe(1);
        });

        it("returns true from forEach when not stopped", () => {
            const holder = create();
            holder.set(0, 0, 1);
            expect(holder.forEach(() => undefined)).toBe(true);
        });

        it("clears values", () => {
            const holder = create();
            holder.set(1, 1, 1);
            holder.clear();
            expect(holder.get(1, 1)).toBeUndefined();
            if (!dense) {
                expect(holder.length).toBe(0);
            }
        });

        it("returns the area values", () => {
            const holder = create();
            holder.set(1, 1, 1);
            holder.set(2, 1, 2);
            holder.set(1, 2, 3);
            holder.set(3, 3, 4);
            const area = holder.getArea({ x: 1, y: 1 }, { x: 2, y: 2 }).filter((item) => item !== undefined);
            expect(area).toEqual([1, 2, 3]);
        });

        it("returns blocks around a position", () => {
            const holder = create();
            holder.set(1, 1, 1);
            holder.set(2, 1, 2);
            holder.set(2, 2, 3); // distance sqrt(2) > 1
            const around = holder.getAroundData(1, 1, 1).filter((block) => block.item !== undefined);
            expect(around).toEqual([
                { item: 1, coordinates: { x: 1, y: 1 } },
                { item: 2, coordinates: { x: 2, y: 1 } },
            ]);
        });

        it("returns a random block matching the filter", () => {
            const holder = create();
            holder.set(1, 1, 1);
            holder.set(2, 2, 2);
            holder.set(3, 3, 3);
            for (let i = 0; i < 20; i++) {
                const block = holder.getRandomBlock((item) => item === 2);
                expect(block).toEqual({ item: 2, coordinates: { x: 2, y: 2 } });
            }
            expect(holder.getRandomBlock((item) => item === 42)).toBeUndefined();
        });
    });
}

describe("Grid2ArrayHolder specifics", () => {
    it("initWithProvider passes cell coordinates", () => {
        const holder = Grid2ArrayHolder.initWithProvider(3, 2, (x, y) => x * 10 + y);
        expect([...holder.data]).toEqual([0, 10, 20, 1, 11, 21]);
    });

    it("clear keeps the size and resets values", () => {
        const holder = Grid2ArrayHolder.initEmpty(2, 2, 1);
        holder.clear();
        expect(holder.length).toBe(4);
        expect([...holder.data]).toEqual([undefined, undefined, undefined, undefined]);
    });

    it("setData replaces values and validates the length", () => {
        const holder = Grid2ArrayHolder.initEmpty(2, 2, 0);
        holder.setData([1, 2, 3, 4]);
        expect(holder.get(1, 1)).toBe(4);
        expect(() => holder.setData([1])).toThrow("same size");
    });

    it("getNearest returns an empty array when nothing matches", () => {
        const holder = Grid2ArrayHolder.initEmpty(5, 5, 0);
        expect(holder.getNearest(2, 2, (item) => item === 1)).toEqual([]);
    });

    it("getNearest respects maxDistance", () => {
        const holder = Grid2ArrayHolder.initEmpty(5, 5, 0);
        holder.set(4, 4, 1);
        expect(holder.getNearest(0, 0, (item) => item === 1, 7)).toEqual([]);
        expect(holder.getNearest(0, 0, (item) => item === 1, 8)).toEqual([{ item: 1, coordinates: { x: 4, y: 4 } }]);
    });

    it("repeated searches do not leak visited state", () => {
        const holder = Grid2ArrayHolder.initEmpty(3, 3, 1);
        expect(holder.expandConditionally(0, 0, (item) => item === 1)).toHaveLength(9);
        expect(holder.expandConditionally(0, 0, (item) => item === 1)).toHaveLength(9);
    });

    it("getRandomBlock2 picks only matching blocks", () => {
        const holder = Grid2ArrayHolder.initWithProvider(4, 4, (x, y) => x + y);
        for (let i = 0; i < 20; i++) {
            expect(holder.getRandomBlock2((item) => item === 6)).toEqual({ item: 6, coordinates: { x: 3, y: 3 } });
        }
        expect(holder.getRandomBlock2((item) => item === 100)).toBeUndefined();
        expect(holder.getRandomBlock2()).toBeDefined();
    });

    it("transformAll visits every cell with its coordinates", () => {
        const holder = Grid2ArrayHolder.initEmpty(2, 2, 0);
        holder.transformAll((_, x, y) => x + y * 2);
        expect([...holder.data]).toEqual([0, 1, 2, 3]);
    });
});

describe("Grid2MapHolder specifics", () => {
    it("initWithProvider passes cell coordinates", () => {
        const holder = Grid2MapHolder.initWithProvider(2, 2, (x, y) => `${x}${y}`);
        expect(holder.get(1, 0)).toBe("10");
        expect(holder.get(0, 1)).toBe("01");
    });

    it("get outside of the grid returns undefined", () => {
        expect(Grid2MapHolder.initEmpty(2, 2, 0).get(10, 10)).toBeUndefined();
    });
});

describe("Grid2ObjectHolder specifics", () => {
    it("reading does not create rows or change the length", () => {
        const holder = new Grid2ObjectHolder<number>();
        holder.get(5, 5);
        let calls = 0;
        holder.forEach(() => calls++);
        expect(calls).toBe(0);
        expect(holder.length).toBe(0);
    });

    it("swap and remove keep the length consistent", () => {
        const holder = new Grid2ObjectHolder<number>();
        holder.set(0, 0, 1);
        holder.swap(0, 0, 3, 3);
        expect(holder.get(0, 0)).toBeUndefined();
        expect(holder.get(3, 3)).toBe(1);
        expect(holder.length).toBe(1);
        holder.remove(3, 3);
        holder.remove(3, 3);
        expect(holder.length).toBe(0);
    });

    it("getOrSet creates missing values only once", () => {
        const holder = new Grid2ObjectHolder<number>();
        expect(holder.getOrSet(1, 1, () => 5)).toBe(5);
        expect(holder.getOrSet(1, 1, () => 6)).toBe(5);
        expect(holder.length).toBe(1);
    });
});

describe("Grid2ObjectMapHolder specifics", () => {
    it("remove returns whether a value was removed", () => {
        const holder = new Grid2ObjectMapHolder<number>();
        holder.set(1, 1, 1);
        expect(holder.remove(1, 1)).toBe(true);
        expect(holder.remove(1, 1)).toBe(false);
        expect(holder.length).toBe(0);
    });
});

describe("Grid2StringHolder specifics", () => {
    it("require throws for missing values", () => {
        const holder = new Grid2StringHolder<number>();
        holder.set(1, 1, 3);
        expect(holder.require(1, 1)).toBe(3);
        expect(() => holder.require(2, 2)).toThrow("Cannot find item at 2_2");
    });

    it("getOrCreate, map and delete", () => {
        const holder = new Grid2StringHolder<number>();
        expect(holder.getOrCreate(0, 0, () => 1)).toBe(1);
        expect(holder.getOrCreate(0, 0, () => 2)).toBe(1);
        expect(holder.map((value, x, y) => value + x + y)).toEqual([1]);
        holder.delete(0, 0);
        expect(holder.length).toBe(0);
    });
});

describe("Grid2HashMapHolder specifics", () => {
    it("length counts stored cells", () => {
        const holder = new Grid2HashMapHolder<number>();
        holder.set(-1, -1, 1);
        holder.set(1, 1, 1);
        expect(holder.length).toBe(2);
        holder.delete(1, 1);
        expect(holder.length).toBe(1);
    });
});

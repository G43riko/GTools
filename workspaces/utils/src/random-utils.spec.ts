import { describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";
import {
    randomAngleInDegrees,
    randomAngleInRadians,
    randomBoolean,
    randomChance,
    randomFloatBetween,
    randomInt,
    randomIntBetween,
    randomItem,
    SeededRandom,
} from "./random-utils.ts";

describe("Random utils", () => {
    it("Should test randomIntBetween", () => {
        const min = 5;
        const max = 10;

        for (let i = 0; i < 1000; i++) {
            const result = randomIntBetween(min, max);

            expect(result).toBeGreaterThanOrEqual(min);
            expect(result).toBeLessThanOrEqual(max);
            expect(result % 1).toBe(0);
        }
    });

    it("randomIntBetween is uniform including both bounds", () => {
        const counts = [0, 0, 0];
        const samples = 30_000;
        for (let i = 0; i < samples; i++) {
            counts[randomIntBetween(0, 2)]++;
        }
        for (const count of counts) {
            // each value should get ~1/3; the old rounding gave the bounds only ~1/4
            expect(count / samples).toBeGreaterThan(0.3);
        }
    });

    it("other helpers stay in their ranges", () => {
        for (let i = 0; i < 500; i++) {
            const float = randomFloatBetween(-2, 3);
            expect(float).toBeGreaterThanOrEqual(-2);
            expect(float).toBeLessThan(3);
            expect(randomAngleInRadians()).toBeLessThan(Math.PI * 2);
            const degrees = randomAngleInDegrees();
            expect(degrees).toBeLessThan(360);
            expect(degrees % 1).toBe(0);
            expect(Number.isSafeInteger(randomInt())).toBe(true);
            expect(typeof randomBoolean()).toBe("boolean");
            expect(["a", "b", "c"]).toContain(randomItem("a", "b", "c"));
        }
        expect(randomChance(0)).toBe(false);
        expect(randomChance(1)).toBe(true);
    });
});

describe("SeededRandom", () => {
    it("is deterministic and resettable", () => {
        const a = new SeededRandom(123);
        const b = new SeededRandom(123);
        const sequence = Array.from({ length: 10 }, () => a.next());
        expect(Array.from({ length: 10 }, () => b.next())).toEqual(sequence);

        a.reset();
        expect(a.next()).toBe(sequence[0]);
        a.skip(2);
        expect(a.next()).toBe(sequence[3]);

        expect(new SeededRandom("seed").next()).toBe(new SeededRandom("seed").next());
        expect(new SeededRandom("seed").next()).not.toBe(new SeededRandom("other").next());
        // the zero seed must not get stuck
        const zero = new SeededRandom(0);
        expect(zero.nextUint32()).not.toBe(0);
    });

    it("produces values in range with a reasonable distribution", () => {
        const random = new SeededRandom(7);
        const buckets = new Array(10).fill(0);
        for (let i = 0; i < 20_000; i++) {
            const value = random.next();
            expect(value).toBeGreaterThanOrEqual(0);
            expect(value).toBeLessThan(1);
            buckets[Math.floor(value * 10)]++;
        }
        for (const bucket of buckets) {
            expect(bucket).toBeGreaterThan(1700);
            expect(bucket).toBeLessThan(2300);
        }

        for (let i = 0; i < 200; i++) {
            const int = random.nextInt(-3, 3);
            expect(int).toBeGreaterThanOrEqual(-3);
            expect(int).toBeLessThanOrEqual(3);
            expect(random.next(5, 6)).toBeGreaterThanOrEqual(5);
        }
        expect(random.nextBoolean(0)).toBe(false);
        expect(random.nextBoolean(1)).toBe(true);
        expect(random.nextItem([])).toBeUndefined();
        expect([1, 2]).toContain(random.nextItem([1, 2]));
        expect(random.shuffle([1, 2, 3, 4, 5]).sort()).toEqual([1, 2, 3, 4, 5]);
    });
});

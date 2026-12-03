/**
 * Random helpers based on `Math.random()` plus a small, fast seeded generator ({@link SeededRandom}).
 *
 * @module
 */

/**
 * Returns a random float in `[min, max)`.
 *
 * @param min - Lower bound (inclusive).
 * @param max - Upper bound (exclusive).
 */
export function randomFloatBetween(min: number, max: number): number {
    return min + Math.random() * (max - min);
}

/** Returns a random angle in radians in `[0, 2π)`. */
export function randomAngleInRadians(): number {
    return Math.random() * Math.PI * 2;
}

/**
 * Returns `true` with the given probability.
 *
 * @param probability - value between 0 and 1 (0 = never, 1 = always)
 */
export function randomChance(probability: 1): true;
/**
 * Returns `true` with the given probability.
 *
 * @param probability - value between 0 and 1 (0 = never, 1 = always)
 */
export function randomChance(probability: 0): false;
/**
 * Returns `true` with the given probability.
 *
 * @param probability - value between 0 and 1 (0 = never, 1 = always)
 */
export function randomChance(probability: number): boolean;
/**
 * Returns `true` with the given probability.
 *
 * @param probability - value between 0 and 1 (0 = never, 1 = always)
 */
export function randomChance(probability: number): boolean {
    return Math.random() < probability;
}

/** Returns a random integer angle in degrees in `[0, 360)`. */
export function randomAngleInDegrees(): number {
    return Math.floor(Math.random() * 360);
}

/** Returns a random non-negative integer below `Number.MAX_SAFE_INTEGER`. */
export function randomInt(): number {
    return Math.floor(Math.random() * Number.MAX_SAFE_INTEGER);
}

/**
 * Returns a uniformly distributed random integer in `[min, max]` (both inclusive).
 *
 * The previous implementation rounded a float, so both bounds were half as likely as the other values.
 *
 * @param min - Lower bound (inclusive, rounded up to an integer).
 * @param max - Upper bound (inclusive, rounded down to an integer).
 */
export function randomIntBetween(min: number, max: number): number {
    const low = Math.ceil(min);

    return low + Math.floor(Math.random() * (Math.floor(max) - low + 1));
}

/** Returns `true` or `false` with the same probability. */
export function randomBoolean(): boolean {
    return Math.random() < 0.5;
}

/**
 * Returns a random item of the arguments.
 *
 * @example
 * ```ts
 * import { assert } from "@std/assert";
 *
 * assert(["a", "b"].includes(randomItem("a", "b")));
 * ```
 */
export function randomItem<T>(...items: T[]): T {
    return items[Math.floor(Math.random() * items.length)];
}

/**
 * Hashes a string to a 32-bit integer (FNV-1a), used to seed {@link SeededRandom} with strings.
 */
function hashString(value: string): number {
    let hash = 0x811C9DC5;
    for (let i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
    }

    return hash >>> 0;
}

/**
 * Deterministic pseudo random generator (xorshift32), inspired by
 * [Prando](https://github.com/zeh/prando/blob/main/src/Prando.ts).
 *
 * The same seed always produces the same sequence, which makes it suitable for procedural generation and tests.
 * It is **not** cryptographically secure.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const a = new SeededRandom("world-1");
 * const b = new SeededRandom("world-1");
 * assertEquals(a.next(), b.next());
 *
 * const dice = new SeededRandom(42);
 * const roll = dice.nextInt(1, 6);
 * assertEquals(roll >= 1 && roll <= 6, true);
 * ```
 */
export class SeededRandom {
    private readonly seed: number;
    private state: number;

    /**
     * Creates a new {@link SeededRandom}.
     *
     * @param seed - Number or string seed. Defaults to a random seed.
     */
    public constructor(seed: number | string = Math.floor(Math.random() * 0xFFFFFFFF)) {
        const numericSeed = typeof seed === "string" ? hashString(seed) : seed >>> 0;
        // xorshift must never be in the zero state
        this.seed = numericSeed === 0 ? 0x9E3779B9 : numericSeed;
        this.state = this.seed;
    }

    /** Returns the next 32-bit unsigned integer. */
    public nextUint32(): number {
        let x = this.state;
        x ^= x << 13;
        x ^= x >>> 17;
        x ^= x << 5;
        this.state = x >>> 0;

        return this.state;
    }

    /**
     * Returns the next float in `[min, max)` (default `[0, 1)`).
     */
    public next(min = 0, max = 1): number {
        return min + (this.nextUint32() / 0x100000000) * (max - min);
    }

    /**
     * Returns the next integer in `[min, max]` (both inclusive).
     */
    public nextInt(min: number, max: number): number {
        const low = Math.ceil(min);

        return low + Math.floor(this.next() * (Math.floor(max) - low + 1));
    }

    /** Returns `true` with the given probability (default `0.5`). */
    public nextBoolean(probability = 0.5): boolean {
        return this.next() < probability;
    }

    /** Returns a random item of `items` (`undefined` for an empty array). */
    public nextItem<T>(items: readonly T[]): T | undefined {
        return items[Math.floor(this.next() * items.length)];
    }

    /** Shuffles `items` in place (Fisher–Yates) and returns it. */
    public shuffle<T>(items: T[]): T[] {
        for (let i = items.length - 1; i > 0; i--) {
            const j = Math.floor(this.next() * (i + 1));
            const tmp = items[i];
            items[i] = items[j];
            items[j] = tmp;
        }

        return items;
    }

    /** Skips `iterations` values. */
    public skip(iterations = 1): void {
        for (let i = 0; i < iterations; i++) {
            this.nextUint32();
        }
    }

    /** Restarts the sequence from the initial seed. */
    public reset(): void {
        this.state = this.seed;
    }
}

/**
 * Small, allocation-free numeric helpers.
 *
 * @see https://github.com/mrdoob/three.js/blob/dev/src/math/MathUtils.js
 * @module
 */

const RAD_TO_DEG_RATIO = 180 / Math.PI;
const DEG_TO_RAD_RATIO = Math.PI / 180;

/**
 * Rounds a number to the given number of decimal places and returns it as a fixed-point string.
 *
 * @param num - Number to round.
 * @param decimals - Number of decimal places (default `2`).
 * @param type - Rounding strategy: `"round"` (default), `"floor"` or `"ceil"`.
 * @returns The rounded number formatted with exactly `decimals` decimal places.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(roundToDecimals(1.005, 2), "1.00");
 * assertEquals(roundToDecimals(1.001, 2, "ceil"), "1.01");
 * ```
 */
export function roundToDecimals(num: number, decimals = 2, type: "floor" | "ceil" | "round" = "round"): string {
    const multiplier = Math.pow(10, decimals);

    return (Math[type](num * multiplier) / multiplier).toFixed(decimals);
}

/** Maps any integer to a non-negative integer (zig-zag encoding): 0→0, -1→1, 1→2, -2→3, ... */
const finalizeNumberToHash = (num: number): number => num >= 0 ? num * 2 : -num * 2 - 1;

/**
 * Creates a unique non-negative number for a pair of integers using
 * zig-zag encoding followed by the Cantor pairing function.
 *
 * The mapping is a bijection, so two different pairs never collide.
 * Results stay exact (below `Number.MAX_SAFE_INTEGER`) while `|x| + |y|` is below roughly `4.7e7`.
 *
 * @param x - First integer.
 * @param y - Second integer.
 * @returns Unique hash of the pair.
 *
 * @example
 * ```ts
 * import { assertEquals, assertNotEquals } from "@std/assert";
 *
 * assertEquals(hash2Numbers(0, 0), 0);
 * assertNotEquals(hash2Numbers(1, 2), hash2Numbers(2, 1));
 * ```
 */
export function hash2Numbers(x: number, y: number): number {
    const xFinal = finalizeNumberToHash(x);
    const yFinal = finalizeNumberToHash(y);

    return (xFinal + yFinal) * (xFinal + yFinal + 1) / 2 + yFinal;
}

/**
 * Creates a unique non-negative number for a triple of integers by applying
 * the Cantor pairing function twice (see {@link hash2Numbers}).
 *
 * Because the pairing is applied twice, results stay exact only for small inputs
 * (roughly `|x| + |y| + |z|` below `6e3`).
 *
 * @param x - First integer.
 * @param y - Second integer.
 * @param z - Third integer.
 * @returns Unique hash of the triple.
 */
export function hash3Numbers(x: number, y: number, z: number): number {
    const xFinal = finalizeNumberToHash(x);
    const yFinal = finalizeNumberToHash(y);
    const zFinal = finalizeNumberToHash(z);

    const xySum = xFinal + yFinal;
    const xyHash = xySum * (xySum + 1) / 2 + yFinal;
    const sum = xyHash + zFinal;

    return sum * (sum + 1) / 2 + zFinal;
}

/**
 * Constrains a value to be within a specified range.
 *
 * This function ensures that the value is not less than the minimum and not greater than the maximum.
 * When `min > max`, `min` wins (same as `Math.max(min, Math.min(value, max))`).
 *
 * @param value - The value to constrain
 * @param min - The lower bound of the range
 * @param max - The upper bound of the range
 * @returns The constrained value
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(clamp(15, 0, 10), 10);
 * assertEquals(clamp(-5, 0, 10), 0);
 * assertEquals(clamp(5, 0, 10), 5);
 * ```
 */
export function clamp(value: number, min: number, max: number): number {
    // Ternaries avoid two variadic Math.* calls (see math-utils.bench.ts).
    const upper = value > max ? max : value;

    return upper < min ? min : upper;
}

/**
 * Computes the binomial coefficient "n choose k".
 *
 * @param n - Size of the set.
 * @param k - Number of chosen elements.
 * @returns Number of ways to choose `k` elements from `n`, or `0` when `k > n`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(binomialCoefficient(5, 2), 10);
 * assertEquals(binomialCoefficient(2, 5), 0);
 * ```
 */
export function binomialCoefficient(n: number, k: number): number {
    if (k > n) {
        return 0;
    }

    let result = 1;
    for (let d = 1; d <= k; d++) {
        result *= n;
        n--;
        result /= d;
    }

    return result;
}

/**
 * Linearly interpolates between two values.
 *
 * This function performs a linear interpolation between two numbers.
 * The t parameter determines the interpolation factor between the two values.
 *
 * @param a - The starting value
 * @param b - The ending value
 * @param t - The interpolation factor (typically between 0.0 and 1.0)
 * @returns The interpolated value
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(lerp(0, 100, 0.5), 50);
 * assertEquals(lerp(20, 80, 0.25), 35);
 * assertEquals(lerp(-10, 10, 0.5), 0);
 * ```
 */
export function lerp(a: number, b: number, t: number): number {
    return a * (1 - t) + b * t;
}

/**
 * Returns the smallest power of two that is greater than or equal to `x`.
 *
 * Uses a single `Math.clz32` instead of the classic bit-smearing loop.
 * Returns `0` for `x <= 0`.
 *
 * @param x - Positive number (non-integer values are truncated).
 * @returns Smallest power of two `>= x`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(nextHighestPowerOfTwo(5), 8);
 * assertEquals(nextHighestPowerOfTwo(8), 8);
 * assertEquals(nextHighestPowerOfTwo(1), 1);
 * ```
 */
export function nextHighestPowerOfTwo(x: number): number {
    if (x <= 1) {
        return x <= 0 ? 0 : 1;
    }

    const shift = 32 - Math.clz32(x - 1);

    // `1 << 31` overflows into the sign bit, fall back to exponentiation for huge inputs.
    return shift < 31 ? 1 << shift : 2 ** shift;
}

/**
 * Returns `x` when it is already a power of two, otherwise the next higher power of two.
 *
 * @param x - Positive integer.
 * @returns A power of two `>= x`.
 */
export function ensurePowerOfTwo(x: number): number {
    if (!isPowerOf2(x)) {
        return nextHighestPowerOfTwo(x);
    }

    return x;
}

/**
 * Integer (floored) base-2 logarithm.
 *
 * @param value - Positive number.
 * @returns `floor(log2(value))`.
 */
export function log2i(value: number): number {
    return Math.floor(Math.log2(value));
}

/**
 * Computes the arithmetic mean of the given numbers.
 *
 * @param args - Numbers to average.
 * @returns The average, or `NaN` for an empty array.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(average([1, 2, 3]), 2);
 * assertEquals(average([]), NaN);
 * ```
 */
export function average(args: readonly number[]): number {
    const length = args.length;
    let sum = 0;
    // Indexed loop avoids the iterator protocol of `for...of` (~4x faster, see math-utils.bench.ts).
    for (let i = 0; i < length; i++) {
        sum += args[i];
    }

    return sum / length;
}

/**
 * Returns the power of two closest to `n` (rounded in logarithmic space).
 *
 * @param n - Positive number.
 * @returns The nearest power of two.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(nearestPowerOf2(5), 4);
 * assertEquals(nearestPowerOf2(7), 8);
 * ```
 */
export function nearestPowerOf2(n: number): number {
    return Math.pow(2, Math.round(Math.log2(n)));
}

/**
 * Checks whether an integer is a power of two.
 *
 * Note: `0` is reported as a power of two (bitwise check).
 *
 * @param value - Integer to test.
 * @returns `true` when `value` has at most one bit set.
 */
export function isPowerOf2(value: number): boolean {
    return (value & value - 1) === 0;
}

/**
 * Converts radians to degrees.
 *
 * @param radians - Angle in radians.
 * @returns Angle in degrees.
 */
export function toDegrees(radians: number): number {
    return radians * RAD_TO_DEG_RATIO;
}

/**
 * Converts degrees to radians.
 *
 * @param degrees - Angle in degrees.
 * @returns Angle in radians.
 */
export function toRadians(degrees: number): number {
    return degrees * DEG_TO_RAD_RATIO;
}

/**
 * Modulo operation that always returns a non-negative result for a positive `mod`.
 *
 * @param value - Dividend.
 * @param mod - Divisor.
 * @returns `value mod mod` in the range `[0, mod)`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(modPos(-1, 5), 4);
 * assertEquals(modPos(6, 5), 1);
 * ```
 */
export function modPos(value: number, mod: number): number {
    const res = value % mod;

    return res < 0 ? res + mod : res;
}

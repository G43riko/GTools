/** Reusable "already matched" flags for both strings; grown on demand to avoid per-call allocations. */
let matchedBuffer1 = new Uint8Array(64);
let matchedBuffer2 = new Uint8Array(64);

/** Default Winkler scaling factor. */
const SCALING_FACTOR = 0.1;
/** Maximal common prefix length taken into account by the Winkler adjustment. */
const MAX_PREFIX_LENGTH = 4;

/**
 * Computes the Jaro-Winkler similarity between two strings.
 * The similarity is a value between 0 and 1, where:
 * - 1 means the strings are identical
 * - 0 means the strings are completely dissimilar (or at least one of them is empty)
 *
 * Matching characters and transpositions are collected in a single pass using
 * reusable typed-array flags, so no memory is allocated per call.
 *
 * @param s1 - First string to compare.
 * @param s2 - Second string to compare.
 * @returns A similarity score between 0 and 1.
 *
 * @example
 * ```ts
 * import { assertAlmostEquals, assertEquals } from "@std/assert";
 *
 * assertAlmostEquals(jaroWinkler("martha", "marhta"), 0.961, 0.001);
 * assertAlmostEquals(jaroWinkler("dixon", "dicksonx"), 0.813, 0.001);
 * assertEquals(jaroWinkler("abc", "xyz"), 0);
 * ```
 */
export function jaroWinkler(s1: string, s2: string): number {
    const len1 = s1.length;
    const len2 = s2.length;

    // Empty strings have nothing in common (also when both are empty).
    if (len1 === 0 || len2 === 0) {
        return 0;
    }
    if (s1 === s2) {
        return 1;
    }

    const matchDistance = Math.max(0, Math.floor(Math.max(len1, len2) / 2) - 1);

    if (matchedBuffer1.length < len1) {
        matchedBuffer1 = new Uint8Array(Math.max(len1, matchedBuffer1.length * 2));
    }
    if (matchedBuffer2.length < len2) {
        matchedBuffer2 = new Uint8Array(Math.max(len2, matchedBuffer2.length * 2));
    }
    const matched1 = matchedBuffer1;
    const matched2 = matchedBuffer2;
    matched1.fill(0, 0, len1);
    matched2.fill(0, 0, len2);

    let matches = 0;
    for (let i = 0; i < len1; i++) {
        const start = i > matchDistance ? i - matchDistance : 0;
        const end = Math.min(i + matchDistance + 1, len2);
        const code = s1.charCodeAt(i);

        for (let j = start; j < end; j++) {
            if (matched2[j] === 0 && code === s2.charCodeAt(j)) {
                matched1[i] = 1;
                matched2[j] = 1;
                matches++;
                break;
            }
        }
    }

    if (matches === 0) {
        return 0;
    }

    // Matched characters are compared in the order they appear in each string;
    // every mismatch is half a transposition.
    let halfTranspositions = 0;
    for (let i = 0, k = 0; i < len1; i++) {
        if (matched1[i] === 0) {
            continue;
        }
        while (matched2[k] === 0) {
            k++;
        }
        if (s1.charCodeAt(i) !== s2.charCodeAt(k)) {
            halfTranspositions++;
        }
        k++;
    }

    const jaro = (matches / len1 + matches / len2 + (matches - halfTranspositions / 2) / matches) / 3;

    // Winkler adjustment for a common prefix.
    const maxPrefix = Math.min(MAX_PREFIX_LENGTH, len1, len2);
    let prefix = 0;
    while (prefix < maxPrefix && s1.charCodeAt(prefix) === s2.charCodeAt(prefix)) {
        prefix++;
    }

    return jaro + prefix * SCALING_FACTOR * (1 - jaro);
}

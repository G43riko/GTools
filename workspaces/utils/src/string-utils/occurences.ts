/**
 * Returns number of occurrences of a substring.
 *
 * @param text - Text to search in.
 * @param key - Searched substring. An empty key has no occurrences.
 * @param overlapping - When `true`, overlapping matches are counted as well.
 * @returns Number of occurrences of `key` in `text`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(occurrences("foofoofoo", "bar"), 0);
 * assertEquals(occurrences("foofoofoo", "foo"), 3);
 * assertEquals(occurrences("foofoofoo", "foofoo"), 1);
 * assertEquals(occurrences("foofoofoo", "foofoo", true), 2);
 * ```
 */
export function occurrences(text: string, key: string, overlapping = false): number {
    if (key.length === 0) {
        // Without this guard the loop below would never advance and never terminate.
        return 0;
    }
    let index = text.indexOf(key);
    let counter = 0;
    const step = overlapping ? 1 : key.length;
    while (index >= 0) {
        counter++;
        index = text.indexOf(key, index + step);
    }

    return counter;
}

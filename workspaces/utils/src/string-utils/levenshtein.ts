/**
 * Reusable row buffer shared by all calls. Growing it on demand avoids allocating a typed array
 * per call, which dominated the runtime for short strings.
 */
let rowBuffer = new Int32Array(64);
/** Char codes of the shorter string, cached so the inner loop reads from a typed array. */
let codeBuffer = new Int32Array(64);

function ensureBufferSize(size: number): void {
    if (rowBuffer.length < size) {
        let newSize = rowBuffer.length * 2;
        while (newSize < size) {
            newSize *= 2;
        }
        rowBuffer = new Int32Array(newSize);
        codeBuffer = new Int32Array(newSize);
    }
}

/**
 * Calculates the Levenshtein distance between two strings.
 *
 * The Levenshtein distance is the minimum number of single-character edits
 * (insertions, deletions, or substitutions) required to change one string
 * into the other. It is commonly used in approximate string matching,
 * spell checking, and natural language processing.
 *
 * Implementation details:
 * - common prefix and suffix are skipped (they never contribute to the distance),
 * - a single rolling row over the shorter string is used (`O(min(m, n))` memory),
 * - the row lives in a reusable `Int32Array`, so no allocation happens per call.
 *
 * Strings are compared by UTF-16 code units.
 *
 * @param a - The first string.
 * @param b - The second string.
 * @returns The Levenshtein distance between `a` and `b`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(levenshtein("kitten", "sitting"), 3);
 * assertEquals(levenshtein("flaw", "lawn"), 2);
 * assertEquals(levenshtein("gumbo", "gambol"), 2);
 * ```
 */
export function levenshtein(a: string, b: string): number {
    if (a === b) {
        return 0;
    }

    // Make `a` the shorter string so the row is as small as possible.
    if (a.length > b.length) {
        const tmp = a;
        a = b;
        b = tmp;
    }

    let lenA = a.length;
    let lenB = b.length;

    // Skip common suffix.
    while (lenA > 0 && a.charCodeAt(lenA - 1) === b.charCodeAt(lenB - 1)) {
        lenA--;
        lenB--;
    }

    // Skip common prefix.
    let start = 0;
    while (start < lenA && a.charCodeAt(start) === b.charCodeAt(start)) {
        start++;
    }

    lenA -= start;
    lenB -= start;

    if (lenA === 0) {
        return lenB;
    }

    ensureBufferSize(lenA);
    const row = rowBuffer;
    const codes = codeBuffer;

    for (let i = 0; i < lenA; i++) {
        codes[i] = a.charCodeAt(start + i);
        row[i] = i + 1;
    }

    let current = 0;
    for (let j = 0; j < lenB; j++) {
        const codeB = b.charCodeAt(start + j);
        let diagonal = j;
        current = j + 1;

        for (let i = 0; i < lenA; i++) {
            const above = row[i];
            // substitution (or match) / deletion / insertion
            let value = codes[i] === codeB ? diagonal : diagonal + 1;
            if (above + 1 < value) {
                value = above + 1;
            }
            if (current + 1 < value) {
                value = current + 1;
            }
            diagonal = above;
            row[i] = value;
            current = value;
        }
    }

    return current;
}

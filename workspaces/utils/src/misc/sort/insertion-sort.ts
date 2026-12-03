/**
 * Sorts `list[from..to]` (inclusive) in place using insertion sort.
 *
 * Shared by {@link insertionSort}, `mergeSort` and `quickSort` for small ranges.
 *
 * @param list - Array sorted in place.
 * @param from - First index of the range (inclusive).
 * @param to - Last index of the range (inclusive).
 * @param comparator - Returns a negative number when `a < b`, positive when `a > b` and `0` when equal.
 */
export function insertionSortRange<T>(
    list: T[],
    from: number,
    to: number,
    comparator: (a: T, b: T) => number,
): void {
    for (let i = from + 1; i <= to; i++) {
        const item = list[i];
        let j = i - 1;
        // Shift larger elements one slot to the right instead of using `splice` twice.
        while (j >= from && comparator(list[j], item) > 0) {
            list[j + 1] = list[j];
            j--;
        }
        list[j + 1] = item;
    }
}

/**
 * Sorts an array using insertion sort.
 *
 * Stable, `O(n²)` in general but `O(n)` for already sorted input.
 * The input array is not modified.
 *
 * @param list - Array to sort.
 * @param comparator - Returns a negative number when `a < b`, positive when `a > b` and `0` when equal.
 * @returns A new sorted array.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(insertionSort([3, 1, 2], (a, b) => a - b), [1, 2, 3]);
 * ```
 */
export function insertionSort<T>(list: readonly T[], comparator: (a: T, b: T) => number): T[] {
    const result = list.slice();
    insertionSortRange(result, 0, result.length - 1, comparator);

    return result;
}

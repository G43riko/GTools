import { insertionSortRange } from "./insertion-sort.ts";

/** Ranges up to this size are sorted with insertion sort, which is faster for tiny inputs. */
const INSERTION_SORT_THRESHOLD = 16;

/**
 * Sorts an array using quicksort (Hoare partitioning with a middle pivot).
 *
 * Not stable, `O(n log n)` on average. Small partitions are finished with insertion sort and
 * recursion always descends into the smaller partition, so the stack depth stays `O(log n)`.
 * The input array is not modified.
 *
 * @param arr - Array to sort.
 * @param comparator - Returns a negative number when `a < b`, positive when `a > b` and `0` when equal.
 * @returns A new sorted array.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(quickSort([3, 1, 2], (a, b) => a - b), [1, 2, 3]);
 * ```
 */
export function quickSort<T>(arr: readonly T[], comparator: (a: T, b: T) => number): T[] {
    const result = arr.slice();
    if (result.length > 1) {
        doQuickSort(result, 0, result.length - 1, comparator);
    }

    return result;
}

function doQuickSort<T>(array: T[], lowerIndex: number, higherIndex: number, comparator: (a: T, b: T) => number): void {
    while (higherIndex - lowerIndex >= INSERTION_SORT_THRESHOLD) {
        let i = lowerIndex;
        let j = higherIndex;
        const pivot = array[(lowerIndex + higherIndex) >>> 1];

        while (i <= j) {
            while (comparator(array[i], pivot) < 0) {
                i++;
            }
            while (comparator(array[j], pivot) > 0) {
                j--;
            }
            if (i <= j) {
                const tmp = array[i];
                array[i++] = array[j];
                array[j--] = tmp;
            }
        }

        // Recurse into the smaller part, loop over the bigger one.
        if (j - lowerIndex < higherIndex - i) {
            doQuickSort(array, lowerIndex, j, comparator);
            lowerIndex = i;
        } else {
            doQuickSort(array, i, higherIndex, comparator);
            higherIndex = j;
        }
    }

    insertionSortRange(array, lowerIndex, higherIndex, comparator);
}

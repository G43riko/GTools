import { insertionSortRange } from "./insertion-sort.ts";

/** Ranges up to this size are sorted with insertion sort, which is faster for tiny inputs. */
const INSERTION_SORT_THRESHOLD = 16;

/**
 * Sorts an array using a top-down merge sort.
 *
 * Stable, `O(n log n)`. Small ranges are sorted with insertion sort and merging is skipped
 * when two neighbouring runs are already in order, so sorted input is handled in `O(n)`.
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
 * assertEquals(mergeSort([3, 1, 2], (a, b) => a - b), [1, 2, 3]);
 * ```
 */
export function mergeSort<T>(arr: readonly T[], comparator: (a: T, b: T) => number): T[] {
    const result = arr.slice();
    if (result.length > 1) {
        doMergeSort(result, new Array<T>(result.length), 0, result.length - 1, comparator);
    }

    return result;
}

function doMergeSort<T>(
    array: T[],
    temp: T[],
    lowerIndex: number,
    higherIndex: number,
    comparator: (a: T, b: T) => number,
): void {
    if (higherIndex - lowerIndex < INSERTION_SORT_THRESHOLD) {
        insertionSortRange(array, lowerIndex, higherIndex, comparator);

        return;
    }
    const middle = (lowerIndex + higherIndex) >>> 1;
    doMergeSort(array, temp, lowerIndex, middle, comparator);
    doMergeSort(array, temp, middle + 1, higherIndex, comparator);

    // Both halves are sorted: nothing to merge when they are already in order.
    if (comparator(array[middle], array[middle + 1]) <= 0) {
        return;
    }

    mergeParts(array, temp, lowerIndex, middle, higherIndex, comparator);
}

function mergeParts<T>(
    array: T[],
    temp: T[],
    lowerIndex: number,
    middle: number,
    higherIndex: number,
    comparator: (a: T, b: T) => number,
): void {
    // Only the left half needs to be copied; the right half is read in place.
    for (let index = lowerIndex; index <= middle; index++) {
        temp[index] = array[index];
    }

    let i = lowerIndex;
    let j = middle + 1;
    let k = lowerIndex;
    while (i <= middle && j <= higherIndex) {
        if (comparator(temp[i], array[j]) <= 0) {
            array[k++] = temp[i++];
        } else {
            array[k++] = array[j++];
        }
    }
    while (i <= middle) {
        array[k++] = temp[i++];
    }
}

import { expect } from "@std/expect";
import { describe, it } from "@std/testing/bdd";
import { insertionSort, insertionSortRange } from "./insertion-sort.ts";
import { mergeSort } from "./merge-sort.ts";
import { quickSort } from "./quick-sort.ts";

const numericComparator = (a: number, b: number) => a - b;

function randomArray(length: number, maxValue = 1000): number[] {
    return Array.from({ length }, () => Math.floor(Math.random() * maxValue));
}

const algorithms = [
    ["insertionSort", insertionSort],
    ["mergeSort", mergeSort],
    ["quickSort", quickSort],
] as const;

for (const [name, sort] of algorithms) {
    describe(name, () => {
        it("returns an empty array for empty input", () => {
            expect(sort([], numericComparator)).toEqual([]);
        });

        it("returns a single-element array unchanged", () => {
            expect(sort([42], numericComparator)).toEqual([42]);
        });

        it("does not mutate the original array and returns a new one", () => {
            const input = [3, 1, 2];
            const result = sort(input, numericComparator);
            expect(input).toEqual([3, 1, 2]);
            expect(result).toEqual([1, 2, 3]);
            expect(result).not.toBe(input);
        });

        it("sorts already sorted, reverse sorted and duplicate input", () => {
            expect(sort([1, 2, 3, 4, 5], numericComparator)).toEqual([1, 2, 3, 4, 5]);
            expect(sort([5, 4, 3, 2, 1], numericComparator)).toEqual([1, 2, 3, 4, 5]);
            expect(sort([3, 1, 4, 1, 5, 9, 2, 6], numericComparator)).toEqual([1, 1, 2, 3, 4, 5, 6, 9]);
            expect(sort([7, 7, 7, 7], numericComparator)).toEqual([7, 7, 7, 7]);
        });

        it("respects the comparator", () => {
            expect(sort([1, 3, 2], (a, b) => b - a)).toEqual([3, 2, 1]);
            expect(sort(["bb", "a", "ccc"], (a, b) => a.length - b.length)).toEqual(["a", "bb", "ccc"]);
        });

        it("matches Array.prototype.sort for random input of various sizes", () => {
            for (const length of [2, 3, 15, 16, 17, 33, 100, 1000]) {
                const input = randomArray(length, length < 50 ? 5 : 1000);
                expect(sort(input, numericComparator)).toEqual(input.slice().sort(numericComparator));
            }
        });
    });
}

describe("stable sorts", () => {
    for (const [name, sort] of [["insertionSort", insertionSort], ["mergeSort", mergeSort]] as const) {
        it(`${name} keeps the order of equal elements`, () => {
            const input = Array.from({ length: 200 }, (_, index) => ({ key: index % 7, index }));
            const result = sort(input, (a, b) => a.key - b.key);
            for (let i = 1; i < result.length; i++) {
                const prev = result[i - 1];
                const curr = result[i];
                expect(prev.key <= curr.key).toBe(true);
                if (prev.key === curr.key) {
                    expect(prev.index < curr.index).toBe(true);
                }
            }
        });
    }
});

describe("insertionSortRange", () => {
    it("sorts only the requested inclusive range in place", () => {
        const input = [9, 5, 4, 3, 0];
        insertionSortRange(input, 1, 3, numericComparator);
        expect(input).toEqual([9, 3, 4, 5, 0]);
    });
});

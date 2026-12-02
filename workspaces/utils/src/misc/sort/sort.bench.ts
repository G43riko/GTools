import { insertionSort } from "./insertion-sort.ts";
import { mergeSort } from "./merge-sort.ts";
import { quickSort } from "./quick-sort.ts";

// ---------------------------------------------------------------------------
// Previous implementations kept as baselines.
// They used module-level state and returned nothing (the sorted copy was discarded).
// ---------------------------------------------------------------------------

// deno-lint-ignore no-explicit-any
let oldArray: any[] = [];
// deno-lint-ignore no-explicit-any
let oldTemp: any[] = [];

function insertionSortOld<T>(list: readonly T[], comparator: (a: T, b: T) => number): void {
    const listCopy = [...list];
    for (let i = 1; i < listCopy.length; i++) {
        const item = listCopy[i];
        if (comparator(item, listCopy[i - 1]) < 0) {
            let attemptPos = i - 1;
            while (attemptPos !== 0 && comparator(listCopy[attemptPos - 1], item) > 0) {
                attemptPos--;
            }
            listCopy.splice(i, 1);
            listCopy.splice(attemptPos, 0, item);
        }
    }
}

function mergeSortOld<T>(arr: readonly T[], comparator: (a: T, b: T) => number): void {
    oldArray = [...arr];
    oldTemp = new Array<T>(arr.length);
    doMergeSortOld(0, arr.length - 1, comparator);
}

function doMergeSortOld<T>(lowerIndex: number, higherIndex: number, comparator: (a: T, b: T) => number): void {
    if (lowerIndex >= higherIndex) {
        return;
    }
    const middle = Math.floor(lowerIndex + (higherIndex - lowerIndex) / 2);
    doMergeSortOld(lowerIndex, middle, comparator);
    doMergeSortOld(middle + 1, higherIndex, comparator);
    for (let index = lowerIndex; index <= higherIndex; index++) {
        oldTemp[index] = oldArray[index];
    }
    let i = lowerIndex;
    let j = middle + 1;
    let k = lowerIndex;
    while (i <= middle && j <= higherIndex) {
        if (comparator(oldTemp[i], oldTemp[j]) <= 0) {
            oldArray[k] = oldTemp[i++];
        } else {
            oldArray[k] = oldTemp[j++];
        }
        k++;
    }
    while (i <= middle) {
        oldArray[k++] = oldTemp[i++];
    }
}

function quickSortOld<T>(arr: readonly T[], comparator: (a: T, b: T) => number): void {
    if (!arr?.length) {
        return;
    }
    oldArray = [...arr];
    doQuickSortOld(0, oldArray.length - 1, comparator);
}

function doQuickSortOld<T>(lowerIndex: number, higherIndex: number, comparator: (a: T, b: T) => number): void {
    let i = lowerIndex;
    let j = higherIndex;
    const pivot = oldArray[~~(lowerIndex + (higherIndex - lowerIndex) / 2)];
    while (i <= j) {
        while (comparator(oldArray[i], pivot) < 0) i++;
        while (comparator(oldArray[j], pivot) > 0) j--;
        if (i <= j) {
            const tmp = oldArray[i];
            oldArray[i++] = oldArray[j];
            oldArray[j--] = tmp;
        }
    }
    if (lowerIndex < j) doQuickSortOld(lowerIndex, j, comparator);
    if (i < higherIndex) doQuickSortOld(i, higherIndex, comparator);
}

// ---------------------------------------------------------------------------
// Benchmarks
// ---------------------------------------------------------------------------

const SIZE = 10000;
const comparator = (a: number, b: number) => a - b;
const datasets: [string, number[]][] = [
    ["random", Array.from({ length: SIZE }, () => Math.floor(Math.random() * Number.MAX_SAFE_INTEGER))],
    ["asc", Array.from({ length: SIZE }, (_, i) => i)],
    ["desc", Array.from({ length: SIZE }, (_, i) => SIZE - i)],
];

for (const [name, data] of datasets) {
    Deno.bench(`quickSort old (${name})`, { group: `quickSort.${name}`, baseline: true }, () => {
        quickSortOld(data, comparator);
    });
    Deno.bench(`quickSort new (${name})`, { group: `quickSort.${name}` }, () => {
        quickSort(data, comparator);
    });
    Deno.bench(`mergeSort old (${name})`, { group: `mergeSort.${name}`, baseline: true }, () => {
        mergeSortOld(data, comparator);
    });
    Deno.bench(`mergeSort new (${name})`, { group: `mergeSort.${name}` }, () => {
        mergeSort(data, comparator);
    });
}

// Insertion sort is O(n²); use a smaller input to keep the benchmark short.
const smallRandom = datasets[0][1].slice(0, 2000);
const smallDesc = datasets[2][1].slice(0, 2000);
for (const [name, data] of [["random", smallRandom], ["desc", smallDesc]] as const) {
    Deno.bench(`insertionSort old (${name})`, { group: `insertionSort.${name}`, baseline: true }, () => {
        insertionSortOld(data, comparator);
    });
    Deno.bench(`insertionSort new (${name})`, { group: `insertionSort.${name}` }, () => {
        insertionSort(data, comparator);
    });
}

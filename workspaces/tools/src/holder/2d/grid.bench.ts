import { getOrSetProperty } from "@g43/utils";
import { Vector2 } from "@g43/math";
import { Grid2ArrayHolder } from "./grid2-array-holder.ts";
import type { Grid2Block, Grid2Holder } from "./grid2-holder.ts";
import { Grid2HashMapHolder } from "./grid2-hash-map-holder.ts";
import { Grid2MapHolder } from "./grid2-map-holder.ts";
import { Grid2ObjectHolder } from "./grid2-object-holder.ts";
import { Grid2ObjectMapHolder } from "./grid2-object-map-holder.ts";
import { Grid2StringHolder } from "./grid2-string-holder.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

// ---------------------------------------------------------------------------
// Comparison of all holders
// ---------------------------------------------------------------------------

const size = { x: 256, y: 256 };
const holders: [holder: Grid2Holder<number>, name: string][] = [
    [Grid2ArrayHolder.initEmpty<number>(size.x, size.y, 0), "arrayHolder"],
    [Grid2MapHolder.initEmpty<number>(size.x, size.y, 0), "mapHolder"],
    [new Grid2ObjectHolder<number>(), "objectHolder"],
    [new Grid2ObjectMapHolder<number>(), "objectMapHolder"],
    [new Grid2StringHolder<number>(), "stringHolder"],
    [new Grid2HashMapHolder<number>(), "hashMapHolder"],
];

for (const [holder, name] of holders) {
    Deno.bench(`${name}.set`, { group: "holder.set" }, () => {
        for (let x = 0; x < size.x; x++) {
            for (let y = 0; y < size.y; y++) {
                holder.set(x, y, x + y);
            }
        }
    });

    Deno.bench(`${name}.get`, { group: "holder.get" }, () => {
        for (let x = 0; x < size.x; x++) {
            for (let y = 0; y < size.y; y++) {
                sink = (sink + (holder.get(x, y) ?? 0)) | 0;
            }
        }
    });

    Deno.bench(`${name}.forEach`, { group: "holder.forEach" }, () => {
        holder.forEach((item) => {
            sink = (sink + item) | 0;
        });
    });
}

// ---------------------------------------------------------------------------
// Previous implementations kept as baselines
// ---------------------------------------------------------------------------

const width = 256;
const arrayHolder = Grid2ArrayHolder.initWithProvider(width, width, (x, y) => (x * 7 + y * 13) % 100);
const rawData = arrayHolder.data;

function forEachOld(data: readonly number[], w: number, callback: (item: number, x: number, y: number) => unknown) {
    for (let i = 0; i < data.length; i++) {
        if (callback(data[i], i % w, Math.floor(i / w)) === false) {
            return false;
        }
    }

    return true;
}

Deno.bench("Grid2ArrayHolder.forEach old", { group: "Grid2ArrayHolder.forEach", baseline: true }, () => {
    forEachOld(rawData, width, (item, x, y) => {
        sink = (sink + (item + x + y)) | 0;
    });
});
Deno.bench("Grid2ArrayHolder.forEach new", { group: "Grid2ArrayHolder.forEach" }, () => {
    arrayHolder.forEach((item, x, y) => {
        sink = (sink + (item + x + y)) | 0;
    });
});

function getAround4(index: number, w: number, length: number): number[] {
    const x = index % w;
    const result = [];
    if (x > 0) result.push(index - 1);
    if (index >= w) result.push(index - w);
    if (x + 1 < w) result.push(index + 1);
    if (index + w < length) result.push(index + w);
    return result;
}

function expandConditionallyOld(
    data: readonly number[],
    w: number,
    start: number,
    condition: (item: number) => boolean,
) {
    const status: { [index: number]: string } = {};
    const current = [start];
    const result: Grid2Block<number>[] = [];
    while (current.length) {
        const actual = current.shift() as number;
        if (status[actual] === "ADDED" || status[actual] === "FALSE") {
            continue;
        }
        if (condition(data[actual])) {
            status[actual] = "ADDED";
            const coordinates = { x: actual % w, y: Math.floor(actual / w) };
            result.push({ coordinates, item: data[actual] });
            current.push(...getAround4(actual, w, data.length));
        } else {
            status[actual] = "FALSE";
        }
    }

    return result;
}

function getNearestOld(data: readonly number[], w: number, start: number, condition: (item: number) => boolean) {
    const status: { [index: number]: string } = {};
    const result: Grid2Block<number>[] = [];
    const current = [[start]];
    while (!result.length) {
        const actualLevel = current.shift() as number[];
        const nextLevel: number[] = [];
        actualLevel.forEach((actual) => {
            if (status[actual] === "ADDED" || status[actual] === "FALSE") {
                return;
            }
            const coordinates = { x: actual % w, y: Math.floor(actual / w) };
            if (condition(data[actual])) {
                status[actual] = "ADDED";
                result.push({ coordinates, item: data[actual] });
            } else {
                status[actual] = "FALSE";
                nextLevel.push(...getAround4(actual, w, data.length));
            }
        });
        current.push(nextLevel);
    }

    return result;
}

const lessThan90 = (item: number) => item < 90;
Deno.bench("Grid2ArrayHolder.expandConditionally old", {
    group: "Grid2ArrayHolder.expandConditionally",
    baseline: true,
}, () => {
    sink = (sink + (expandConditionallyOld(rawData, width, 0, lessThan90).length)) | 0;
});
Deno.bench("Grid2ArrayHolder.expandConditionally new", { group: "Grid2ArrayHolder.expandConditionally" }, () => {
    sink = (sink + (arrayHolder.expandConditionally(0, 0, lessThan90).length)) | 0;
});

const is99 = (item: number) => item === 99;
const center = (width / 2) * width + width / 2;
Deno.bench("Grid2ArrayHolder.getNearest old", { group: "Grid2ArrayHolder.getNearest", baseline: true }, () => {
    sink = (sink + (getNearestOld(rawData, width, center, is99).length)) | 0;
});
Deno.bench("Grid2ArrayHolder.getNearest new", { group: "Grid2ArrayHolder.getNearest" }, () => {
    sink = (sink + (arrayHolder.getNearest(width / 2, width / 2, is99).length)) | 0;
});

function getAroundDataOld(x: number, y: number, radius: number): Grid2Block<number>[] {
    const minX = Math.max(0, x - radius);
    const minY = Math.max(0, y - radius);
    const maxX = Math.min(width - 1, radius + x);
    const maxY = Math.min(width - 1, radius + y);
    const blocks: Grid2Block<number>[] = [];
    for (let j = minY; j <= maxY; j++) {
        for (let i = minX; i <= maxX; i++) {
            blocks.push({ item: rawData[j * width + i], coordinates: { x: i, y: j } });
        }
    }

    return blocks.filter((e) => Vector2.dist(e.coordinates, { x, y }) <= radius);
}

Deno.bench("Grid2ArrayHolder.getAroundData old", { group: "Grid2ArrayHolder.getAroundData", baseline: true }, () => {
    sink = (sink + (getAroundDataOld(100, 100, 10).length)) | 0;
});
Deno.bench("Grid2ArrayHolder.getAroundData new", { group: "Grid2ArrayHolder.getAroundData" }, () => {
    sink = (sink + (arrayHolder.getAroundData(100, 100, 10).length)) | 0;
});

// Grid2ObjectHolder.get used to allocate (and insert) an empty row for every read.
const objectData: { [x: number]: { [y: number]: number } } = {};
const objectHolder = new Grid2ObjectHolder<number>();
for (let x = 0; x < 64; x++) {
    for (let y = 0; y < 64; y++) {
        objectData[x] ??= {};
        objectData[x][y] = x + y;
        objectHolder.set(x, y, x + y);
    }
}
Deno.bench("Grid2ObjectHolder.get old", { group: "Grid2ObjectHolder.get", baseline: true }, () => {
    for (let x = 0; x < 128; x++) {
        for (let y = 0; y < 64; y++) {
            sink = (sink + (getOrSetProperty(objectData, x, {})[y] ?? 0)) | 0;
        }
    }
});
Deno.bench("Grid2ObjectHolder.get new", { group: "Grid2ObjectHolder.get" }, () => {
    for (let x = 0; x < 128; x++) {
        for (let y = 0; y < 64; y++) {
            sink = (sink + (objectHolder.get(x, y) ?? 0)) | 0;
        }
    }
});

// Grid2StringHolder used a plain object, so `length` was O(n) (`Object.keys`).
const stringObject: { [key: string]: { value: number; x: number; y: number } } = {};
const stringHolder = new Grid2StringHolder<number>();
for (let x = 0; x < 64; x++) {
    for (let y = 0; y < 64; y++) {
        stringObject[`${x}_${y}`] = { x, y, value: x + y };
        stringHolder.set(x, y, x + y);
    }
}
Deno.bench("Grid2StringHolder.get+length old", { group: "Grid2StringHolder", baseline: true }, () => {
    for (let x = 0; x < 64; x++) {
        sink = (sink + (stringObject[`${x}_${x}`]?.value ?? 0)) | 0;
    }
    sink = (sink + (Object.keys(stringObject).length)) | 0;
});
Deno.bench("Grid2StringHolder.get+length new", { group: "Grid2StringHolder" }, () => {
    for (let x = 0; x < 64; x++) {
        sink = (sink + (stringHolder.get(x, x) ?? 0)) | 0;
    }
    sink = (sink + (stringHolder.length)) | 0;
});

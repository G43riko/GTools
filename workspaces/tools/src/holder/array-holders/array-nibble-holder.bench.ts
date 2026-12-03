import { ArrayNibbleHolder, type NibbleType } from "./array-nibble-holder.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

// ---------------------------------------------------------------------------
// Previous implementations kept as baselines
// ---------------------------------------------------------------------------

const getLowerNibbleOld = (byte: number) => byte & 0x0F;
const getUpperNibbleOld = (byte: number) => (byte & 0xF0) >> 4;
const combineNibblesOld = (upper: number, lower: number) => (upper << 4) | (lower & 0x0F);

function getOld(data: readonly number[], index: number): number {
    const item = data[Math.floor(index / 2)];
    return index % 2 ? getLowerNibbleOld(item) : getUpperNibbleOld(item);
}

function setOld(data: number[], index: number, item: number): void {
    const realIndex = Math.floor(index / 2);
    const prevItem = data[realIndex];
    if (index % 2) {
        data[realIndex] = combineNibblesOld(getUpperNibbleOld(prevItem), item);
    } else {
        data[realIndex] = combineNibblesOld(item, getLowerNibbleOld(prevItem));
    }
}

function toReadonlyArrayOld(data: readonly number[]): number[] {
    const result = new Array<number>(data.length / 2);
    data.forEach((item, i) => {
        result[i * 2 + 1] = getLowerNibbleOld(item);
        result[i * 2] = getUpperNibbleOld(item);
    });
    return result;
}

function overrideDataOld(data: number[], values: readonly number[]): void {
    const packed = new Array<number>();
    for (let i = 0; i < values.length;) {
        packed.push(combineNibblesOld(values[i++], values[i++]));
    }
    data.splice(0, data.length, ...packed);
}

// ---------------------------------------------------------------------------
// Benchmarks
// ---------------------------------------------------------------------------

const BYTES = 4096;
const rawData = Array.from({ length: BYTES }, (_, i) => (i * 37) & 0xFF);
const oldData = rawData.slice();
const holder = ArrayNibbleHolder.fromData(rawData.slice());
const nibbles = holder.toReadonlyArray() as NibbleType[];

Deno.bench("ArrayNibbleHolder.get old", { group: "ArrayNibbleHolder.get", baseline: true }, () => {
    for (let i = 0; i < BYTES * 2; i++) sink = (sink + (getOld(oldData, i))) | 0;
});
Deno.bench("ArrayNibbleHolder.get new", { group: "ArrayNibbleHolder.get" }, () => {
    for (let i = 0; i < BYTES * 2; i++) sink = (sink + (holder.get(i))) | 0;
});

Deno.bench("ArrayNibbleHolder.set old", { group: "ArrayNibbleHolder.set", baseline: true }, () => {
    for (let i = 0; i < BYTES * 2; i++) setOld(oldData, i, i & 0x0F);
});
Deno.bench("ArrayNibbleHolder.set new", { group: "ArrayNibbleHolder.set" }, () => {
    for (let i = 0; i < BYTES * 2; i++) holder.set(i, (i & 0x0F) as NibbleType);
});

Deno.bench(
    "ArrayNibbleHolder.toReadonlyArray old",
    { group: "ArrayNibbleHolder.toReadonlyArray", baseline: true },
    () => {
        sink = (sink + (toReadonlyArrayOld(oldData).length)) | 0;
    },
);
Deno.bench("ArrayNibbleHolder.toReadonlyArray new", { group: "ArrayNibbleHolder.toReadonlyArray" }, () => {
    sink = (sink + (holder.toReadonlyArray().length)) | 0;
});

Deno.bench("ArrayNibbleHolder.overrideData old", { group: "ArrayNibbleHolder.overrideData", baseline: true }, () => {
    overrideDataOld(oldData, nibbles);
});
Deno.bench("ArrayNibbleHolder.overrideData new", { group: "ArrayNibbleHolder.overrideData" }, () => {
    holder.overrideData(nibbles);
});

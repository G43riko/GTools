import { IteratorUtils } from "./iterator-utils.ts";

// ---------------------------------------------------------------------------
// Previous implementations kept as baselines
// ---------------------------------------------------------------------------

function iterateXYOld(x: number, y: number, callback: (x: number, y: number, index: number) => void): void {
    const sizeSQ = x * y;
    for (let i = 0; i < sizeSQ; i++) {
        callback(i % x, Math.floor(i / x), i);
    }
}

function iterateAround2DOld(
    centerX: number,
    centerY: number,
    radius: number,
    callback: (x: number, y: number) => unknown,
): void {
    for (let x = centerX - radius; x <= centerX + radius; x++) {
        for (let y = centerY - radius; y <= centerY + radius; y++) {
            const distX = x - centerX;
            const distY = y - centerY;
            if (Math.sqrt(distX * distX + distY * distY) <= radius) {
                callback(x, y);
            }
        }
    }
}

// ---------------------------------------------------------------------------
// Benchmarks
// ---------------------------------------------------------------------------

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;
const callback = (x: number, y: number) => {
    sink = (sink + (x + y)) | 0;
};

for (const size of [100, 1000]) {
    Deno.bench(`iterateXY old ${size}x${size}`, { group: `IteratorUtils.iterateXY ${size}`, baseline: true }, () => {
        iterateXYOld(size, size, callback);
    });
    Deno.bench(`iterateXY new ${size}x${size}`, { group: `IteratorUtils.iterateXY ${size}` }, () => {
        IteratorUtils.iterateXY(size, size, callback);
    });
}

for (const r of [10, 100]) {
    Deno.bench(`iterateAround2D circle old r=${r}`, {
        group: `IteratorUtils.iterateAround2D r=${r}`,
        baseline: true,
    }, () => {
        iterateAround2DOld(0, 0, r, callback);
    });
    Deno.bench(`iterateAround2D circle new r=${r}`, { group: `IteratorUtils.iterateAround2D r=${r}` }, () => {
        IteratorUtils.iterateAround2D(0, 0, r, false, callback);
    });
}

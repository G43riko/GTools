import { randomIntBetween } from "./random-utils.ts";

const counts = [1, 10, 100, 1000, 10000, 16384];

counts.forEach((count) => {
    Deno.bench(`Math.random() and push -${count}`, { group: `random-${count}` }, () => {
        const arr = new Array(count);
        for (let i = 0; i < count; i++) {
            arr[i] = Math.random();
        }
    });
    Deno.bench(`Math.random() and Array.from-${count}`, { group: `random-${count}` }, () => {
        Array.from({ length: count }, () => Math.random());
    });
    Deno.bench(`Crypto.getRandomValues()-${count}`, { group: `random-${count}` }, () => {
        const array = new Uint32Array(count);
        self.crypto.getRandomValues(array);
    });
});

// ---------------------------------------------------------------------------
// randomIntBetween: previous (biased) implementation kept as baseline
// ---------------------------------------------------------------------------

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

function randomIntBetweenOld(min: number, max: number): number {
    return Math.round(min + Math.random() * (max - min));
}

Deno.bench("randomIntBetween old", { group: "randomIntBetween", baseline: true }, () => {
    let acc = 0;
    for (let i = 0; i < 1000; i++) acc += randomIntBetweenOld(0, 255);
    sink = (sink + acc) | 0;
});
Deno.bench("randomIntBetween new", { group: "randomIntBetween" }, () => {
    let acc = 0;
    for (let i = 0; i < 1000; i++) acc += randomIntBetween(0, 255);
    sink = (sink + acc) | 0;
});

import { hamming } from "./index.ts";

/** Previous implementation kept as baseline. */
function hammingOld(hash1: string, hash2: string): number {
    if (hash1.length !== hash2.length) {
        throw new Error("Strings must be of equal length to compute Hamming distance");
    }
    return [...hash1].reduce((acc, bit, i) => acc + (bit !== hash2[i] ? 1 : 0), 0);
}

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

const shortA = "karolin";
const shortB = "kathrin";
const longA = "0123456789abcdef".repeat(64);
const longB = "0123456789abcdeF".repeat(64);

// Short and long inputs are mixed in one iteration: benchmarking them in separate groups makes the
// result depend on group order because of JIT tier-up (on-stack replacement) of the long loop.
Deno.bench("hamming old (mixed)", { group: "hamming", baseline: true }, () => {
    sink = (sink + (hammingOld(shortA, shortB) + hammingOld(longA, longB))) | 0;
});
Deno.bench("hamming new (mixed)", { group: "hamming" }, () => {
    sink = (sink + (hamming(shortA, shortB) + hamming(longA, longB))) | 0;
});

import { average, clamp, nearestPowerOf2, nextHighestPowerOfTwo, toRadians } from "./math-utils.ts";

// ---------------------------------------------------------------------------
// Previous implementations kept as baselines
// ---------------------------------------------------------------------------

function averageOld(args: number[]): number {
    let sum = 0;
    for (const item of args) {
        sum += item;
    }

    return sum / args.length;
}

function clampOld(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(value, max));
}

function nextHighestPowerOfTwoOld(x: number): number {
    --x;
    for (let i = 1; i < 32; i <<= 1) {
        x |= x >> i;
    }

    return x + 1;
}

const RAD_TO_DEG_RATIO = 180 / Math.PI;
function toRadiansOld(degrees: number): number {
    return degrees / RAD_TO_DEG_RATIO;
}

function nearestPowerOf2Floor(num: number): number {
    return 1 << 31 - Math.clz32(num);
}

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------

const small = Array.from({ length: 100 }, () => Math.random() * 1e6);
const medium = Array.from({ length: 10_000 }, () => Math.random() * 1e9);
const large = Array.from({ length: 500_000 }, () => Math.random() * 1e12);
const clampInputs = Array.from({ length: 1000 }, () => Math.random() * 300 - 100);
const powInputs = Array.from({ length: 1000 }, () => 1 + Math.floor(Math.random() * 1_000_000));

// ---------------------------------------------------------------------------
// Benchmarks
// ---------------------------------------------------------------------------

for (const [label, arr] of [["small (100)", small], ["medium (10k)", medium], ["large (500k)", large]] as const) {
    Deno.bench(`average old ${label}`, { group: `math-utils.average (${label})`, baseline: true }, () => {
        averageOld(arr);
    });
    Deno.bench(`average new ${label}`, { group: `math-utils.average (${label})` }, () => {
        average(arr);
    });
}

Deno.bench("clamp old", { group: "math-utils.clamp", baseline: true }, () => {
    let sum = 0;
    for (let i = 0; i < clampInputs.length; i++) sum += clampOld(clampInputs[i], 0, 100);
    sink = sum;
});
Deno.bench("clamp new", { group: "math-utils.clamp" }, () => {
    let sum = 0;
    for (let i = 0; i < clampInputs.length; i++) sum += clamp(clampInputs[i], 0, 100);
    sink = sum;
});

Deno.bench("nextHighestPowerOfTwo old", { group: "math-utils.nextHighestPowerOfTwo", baseline: true }, () => {
    let sum = 0;
    for (let i = 0; i < powInputs.length; i++) sum += nextHighestPowerOfTwoOld(powInputs[i]);
    sink = sum;
});
Deno.bench("nextHighestPowerOfTwo new", { group: "math-utils.nextHighestPowerOfTwo" }, () => {
    let sum = 0;
    for (let i = 0; i < powInputs.length; i++) sum += nextHighestPowerOfTwo(powInputs[i]);
    sink = sum;
});

Deno.bench("toRadians old", { group: "math-utils.toRadians", baseline: true }, () => {
    let sum = 0;
    for (let i = 0; i < clampInputs.length; i++) sum += toRadiansOld(clampInputs[i]);
    sink = sum;
});
Deno.bench("toRadians new", { group: "math-utils.toRadians" }, () => {
    let sum = 0;
    for (let i = 0; i < clampInputs.length; i++) sum += toRadians(clampInputs[i]);
    sink = sum;
});

// nearestPowerOf2 rounds in log space; the clz32 variant only floors, so it is kept for comparison only.
Deno.bench("nearestPowerOf2 (round, current)", { group: "math-utils.nearestPowerOf2", baseline: true }, () => {
    nearestPowerOf2(123456789);
});
Deno.bench("nearestPowerOf2 (floor via clz32)", { group: "math-utils.nearestPowerOf2" }, () => {
    nearestPowerOf2Floor(123456789);
});

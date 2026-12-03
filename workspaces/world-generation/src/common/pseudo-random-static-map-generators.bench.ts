import { makeNoise2D } from "./noise/make-noise-2d.ts";
import { PerlinNoise } from "./noise/perlin-noise.ts";
import { PerlinStaticMapGenerator } from "./pseudo-random-static-map-generators.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

// Previous implementation: the noise was evaluated on every read.
const provider = PerlinNoise.createDynamicProvider2(makeNoise2D(1 + 13874), { frequency: 0.01, octaves: 2 });
const getTileForOld = (x: number, y: number) => (provider(x, y) + 1) / 2;

const size = 64;
const generator = new PerlinStaticMapGenerator({ x: size, y: size });

// A typical usage reads every tile several times (e.g. neighbours in a smoothing pass).
Deno.bench("PerlinStaticMapGenerator.getTileFor old", { group: "PerlinStaticMapGenerator", baseline: true }, () => {
    let acc = 0;
    for (let pass = 0; pass < 4; pass++) {
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) acc += getTileForOld(x, y);
    }
    sink = (sink + acc) | 0;
});
Deno.bench("PerlinStaticMapGenerator.getTileFor new", { group: "PerlinStaticMapGenerator" }, () => {
    let acc = 0;
    for (let pass = 0; pass < 4; pass++) {
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) acc += generator.getTileFor(x, y);
    }
    sink = (sink + acc) | 0;
});

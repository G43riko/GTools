import { makeNoise2D } from "./make-noise-2d.ts";
import { PerlinNoise } from "./perlin-noise.ts";
import { PerlinNoiseOld } from "./perlin-noise.baseline.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

const noise2 = makeNoise2D(7);
const options = { frequency: 0.01, octaves: 4 };
const providerOld = PerlinNoiseOld.createDynamicProvider2(noise2, options);
const providerNew = PerlinNoise.createDynamicProvider2(noise2, options);

Deno.bench("PerlinNoise.createDynamicProvider2 old", { group: "createDynamicProvider2", baseline: true }, () => {
    let acc = 0;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) acc += providerOld(x, y);
    sink = (sink + acc * 1000) | 0;
});
Deno.bench("PerlinNoise.createDynamicProvider2 new", { group: "createDynamicProvider2" }, () => {
    let acc = 0;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) acc += providerNew(x, y);
    sink = (sink + acc * 1000) | 0;
});

Deno.bench("PerlinNoise.makeRectangle old", { group: "makeRectangle", baseline: true }, () => {
    sink = (sink + PerlinNoiseOld.makeRectangle(64, 64, noise2, options).length) | 0;
});
Deno.bench("PerlinNoise.makeRectangle new", { group: "makeRectangle" }, () => {
    sink = (sink + PerlinNoise.makeRectangle(64, 64, noise2, options).length) | 0;
});

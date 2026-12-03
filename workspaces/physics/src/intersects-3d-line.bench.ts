import { cylinderLine, intersection3dLineMinMax } from "./intersects-3d.ts";
import { cylinderLineOld, intersection3dLineMinMaxOld } from "./intersects-3d.baseline.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

let seed = 1;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 20 - 10;
const rays = Array.from(
    { length: 256 },
    () => [{ x: rand(), y: rand(), z: rand() }, { x: rand(), y: rand(), z: rand() }],
);
const box = { min: { x: -5, y: -5, z: -5 }, max: { x: 5, y: 5, z: 5 } };
const center = { x: 0, y: 0, z: 0 };

Deno.bench("intersection3dLineMinMax old", { group: "intersection3dLineMinMax", baseline: true }, () => {
    for (const [start, end] of rays) {
        sink = (sink + (intersection3dLineMinMaxOld(start, end, box) ? 1 : 0)) | 0;
    }
});
Deno.bench("intersection3dLineMinMax new", { group: "intersection3dLineMinMax" }, () => {
    for (const [start, end] of rays) {
        sink = (sink + (intersection3dLineMinMax(start, end, box) ? 1 : 0)) | 0;
    }
});

Deno.bench("cylinderLine old", { group: "cylinderLine", baseline: true }, () => {
    for (const [start, end] of rays) {
        sink = (sink + (cylinderLineOld(center, 5, 10, start, end) ? 1 : 0)) | 0;
    }
});
Deno.bench("cylinderLine new", { group: "cylinderLine" }, () => {
    for (const [start, end] of rays) {
        sink = (sink + (cylinderLine(center, 5, 10, start, end) ? 1 : 0)) | 0;
    }
});

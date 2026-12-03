import { StaticSpatialHashOld } from "./spatial-hash.baseline.ts";
import { type SpatialHashEntity, StaticSpatialHash } from "./spatial-hash.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

let seed = 1;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const entities: SpatialHashEntity[] = Array.from({ length: 2000 }, () => ({
    x: random() * 1024,
    y: random() * 1024,
    r: 2 + random() * 20,
}));

const oldHash = new StaticSpatialHashOld(32, 32, 32);
const newHash = new StaticSpatialHash(32, 32, 32);
entities.forEach((entity) => {
    oldHash.addEntity(entity);
    newHash.addEntity(entity);
});

Deno.bench("StaticSpatialHash.getNearby old", { group: "StaticSpatialHash.getNearby", baseline: true }, () => {
    for (let i = 0; i < 200; i++) sink = (sink + oldHash.getNearby(entities[i]).size) | 0;
});
Deno.bench("StaticSpatialHash.getNearby new", { group: "StaticSpatialHash.getNearby" }, () => {
    for (let i = 0; i < 200; i++) sink = (sink + newHash.getNearby(entities[i]).size) | 0;
});

Deno.bench("StaticSpatialHash.addEntity old", { group: "StaticSpatialHash.addEntity", baseline: true }, () => {
    const hash = new StaticSpatialHashOld(32, 32, 32);
    for (const entity of entities) hash.addEntity(entity);
    sink = (sink + 1) | 0;
});
Deno.bench("StaticSpatialHash.addEntity new", { group: "StaticSpatialHash.addEntity" }, () => {
    const hash = new StaticSpatialHash(32, 32, 32);
    for (const entity of entities) hash.addEntity(entity);
    sink = (sink + 1) | 0;
});

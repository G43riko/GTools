import type { ReadonlySimpleVector2, SimpleVector2 } from "@g43/types";
import { Vector2 } from "./vector2.ts";

// ---------------------------------------------------------------------------
// Previous implementations kept as baselines
// ---------------------------------------------------------------------------

function centerOld<T extends SimpleVector2>(points: readonly ReadonlySimpleVector2[], result: T): T {
    result.x = 0;
    result.y = 0;
    points.forEach((point) => {
        result.x += point.x;
        result.y += point.y;
    });
    result.x /= points.length;
    result.y /= points.length;

    return result;
}

function distHypot(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): number {
    return Math.hypot(vecA.x - vecB.x, vecA.y - vecB.y);
}

// ---------------------------------------------------------------------------
// Benchmarks
// ---------------------------------------------------------------------------

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

const points = Array.from({ length: 1000 }, () => new Vector2(Math.random() * 100, Math.random() * 100));
const out = new Vector2();

Deno.bench("center old", { group: "Vector2.center", baseline: true }, () => {
    centerOld(points, out);
});
Deno.bench("center new", { group: "Vector2.center" }, () => {
    Vector2.center(points, out);
});

// Math.hypot is kept as a reference showing why `dist` uses Math.sqrt.
const v1 = { x: 2, y: 3 };
const v2 = { x: 4, y: 5 };
Deno.bench("dist (Math.hypot)", { group: "Vector2.dist" }, () => {
    sink = (sink + distHypot(v1, v2)) | 0;
});
Deno.bench("dist current (Math.sqrt)", { group: "Vector2.dist", baseline: true }, () => {
    sink = (sink + Vector2.dist(v1, v2)) | 0;
});

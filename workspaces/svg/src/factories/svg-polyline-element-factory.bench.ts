import type { ReadonlySimpleVector2 } from "@g43/types";
import { SvgPolylineElementFactory } from "./svg-polyline-element-factory.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

/** Previous implementation (array join, trailing spaces). */
function getPathFromPointsOld(points: readonly ReadonlySimpleVector2[]): string {
    if (!points.length) {
        return "";
    }
    const result: string[] = [`M${points[0].x} ${points[0].y}`, "L"];
    for (let i = 1; i < points.length; i++) {
        result.push(`${points[i].x} ${points[i].y} `);
    }
    return result.join("");
}

const points = Array.from({ length: 500 }, (_, i) => ({ x: i, y: (i * 7) % 100 }));

Deno.bench("getPathFromPoints old", { group: "getPathFromPoints", baseline: true }, () => {
    sink = (sink + getPathFromPointsOld(points).length) | 0;
});
Deno.bench("getPathFromPoints new", { group: "getPathFromPoints" }, () => {
    sink = (sink + SvgPolylineElementFactory.getPathFromPoints(points).length) | 0;
});

import { Vector3 } from "@g43/math";
import type { ReadonlySimpleVector3 } from "@g43/types";
import { Plane3D } from "./plane-3d.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

// Previous implementation kept as baseline.
function isFacingToOld(plane: Plane3D, point: ReadonlySimpleVector3): boolean {
    return Vector3.dot(plane.normal, Vector3.sub(point, plane.point, Vector3.TMP)) > 0;
}

const plane = Plane3D.fromNormalAndDistance({ x: 1, y: 2, z: 3 }, 4);
const points = Array.from({ length: 256 }, (_, i) => ({ x: (i % 7) - 3, y: (i % 11) - 5, z: (i % 13) - 6 }));

Deno.bench("isFacingTo old", { group: "Plane3D.isFacingTo", baseline: true }, () => {
    let facing = 0;
    for (const point of points) if (isFacingToOld(plane, point)) facing++;
    sink = (sink + facing) | 0;
});
Deno.bench("isFacingTo new", { group: "Plane3D.isFacingTo" }, () => {
    let facing = 0;
    for (const point of points) if (plane.isFacingTo(point)) facing++;
    sink = (sink + facing) | 0;
});

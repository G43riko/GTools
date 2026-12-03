import { Vector3 } from "@g43/math";
import type { SimpleVector3 } from "@g43/types";
import { collision3dLineRectangle } from "./collisions-3d.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

// Previous implementation (`intersection3dVectorSquare_2`) kept as baseline.
function intersection3dVectorSquareOld(
    R1: SimpleVector3,
    R2: SimpleVector3,
    S1: SimpleVector3,
    S2: SimpleVector3,
    S3: SimpleVector3,
    limit = 1e-6,
): boolean {
    const dS21 = Vector3.sub(S2, S1);
    const dS31 = Vector3.sub(S3, S1);
    const squareNormal = dS21.cross(dS31);

    const dR = Vector3.sub(R1, R2);

    const ndotdR = squareNormal.dot(dR);

    if (Math.abs(ndotdR) < limit) {
        return false;
    }

    const t = -squareNormal.dot(Vector3.sub(R1, S1)) / ndotdR;
    const M = Vector3.sub(R1, dR.mulNum(t));

    const dMS1 = M.sub(S1);
    const u = dMS1.dot(dS21);
    const v = dMS1.dot(dS31);

    return (u >= 0 && u <= dS21.dot(dS21) && v >= 0 && v <= dS31.dot(dS31));
}

let seed = 3;
const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647 * 20 - 10;
};
const lines = Array.from({ length: 256 }, () => [random(), random(), -5, random(), random(), 5]);

Deno.bench("lineRectangle old", { group: "collision3dLineRectangle", baseline: true }, () => {
    let hits = 0;
    for (const [ax, ay, az, bx, by, bz] of lines) {
        if (
            intersection3dVectorSquareOld(
                new Vector3(ax, ay, az),
                new Vector3(bx, by, bz),
                new Vector3(-5, -5, 0),
                new Vector3(5, -5, 0),
                new Vector3(-5, 5, 0),
            )
        ) hits++;
    }
    sink = (sink + hits) | 0;
});
Deno.bench("lineRectangle new", { group: "collision3dLineRectangle" }, () => {
    let hits = 0;
    for (const [ax, ay, az, bx, by, bz] of lines) {
        if (collision3dLineRectangle(ax, ay, az, bx, by, bz, -5, -5, 0, 5, -5, 0, -5, 5, 0)) hits++;
    }
    sink = (sink + hits) | 0;
});

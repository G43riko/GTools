/**
 * Previous (incorrect) implementations of the line intersections, kept only as benchmark baselines.
 *
 * @module
 */
import { Vector3 } from "@g43/math";
import type { MinMax3D, ReadonlySimpleVector3 } from "@g43/types";

export function cylinderLineOld(
    center: ReadonlySimpleVector3,
    radius: number,
    height: number,
    start: ReadonlySimpleVector3,
    end: ReadonlySimpleVector3,
): ReadonlySimpleVector3 | undefined {
    const point = drawIntersection(
        Vector3.sub(start, center),
        Vector3.sub(end, start),
        radius,
        height,
    );

    if (point) {
        return {
            x: point.x + center.x,
            y: point.y + center.y,
            z: point.z + center.z,
        };
    }
}

function drawIntersection(
    P: ReadonlySimpleVector3,
    RD: ReadonlySimpleVector3,
    Radius: number,
    Height: number,
): undefined | ReadonlySimpleVector3 {
    Vector3.normalize(RD);

    const RD2D = new Vector3();
    RD2D.set(RD);
    RD2D.y = 0;
    RD2D.normalize();

    const C = new Vector3(0, P.y, 0);
    const CP = new Vector3();
    Vector3.sub(C, P, CP);

    const CPLen = CP.length;
    const TP = CP.dot(RD2D);
    const TC = Math.sqrt(CPLen * CPLen - TP * TP);

    // Discard ray.
    if (TC > Radius) {
        return;
    }

    const TI = Math.sqrt(Math.max(Radius * Radius - TC * TC, 0));
    const IP = TP - TI;

    const CPnorm = new Vector3();
    CPnorm.set(CP);
    CPnorm.normalize();
    const cosB = Vector3.dot(RD, CPnorm);
    const PpP = IP / cosB;

    const Pinter = new Vector3();
    Pinter.set(P);
    Pinter.add(Vector3.mulNum(RD, PpP));

    // Finally, we need to check for the cylinder height:
    Pinter.y = Math.abs(Pinter.y); // Flip point y

    const halfCylinderHeight = Height * 0.5;
    if (Pinter.y > halfCylinderHeight) {
        // Check if we hit the cylinder cap:
        let YDir = new Vector3(0, -1, 0);
        if (RD.y > 0) {
            YDir = new Vector3(0, 1, 0);
        }
        const H = Math.abs(P.y) - halfCylinderHeight; // Flip y!
        const cosw = Vector3.dot(RD, YDir);
        const D = H / cosw;

        const Pcap = new Vector3();
        Pcap.set(P); // we now copy the original point
        Pcap.add(Vector3.mulNum(RD, D)); // Also use original dir
        const rad = Math.sqrt(Pcap.x * Pcap.x + Pcap.z * Pcap.z);
        if (rad > Radius) {
            // Discard, ray misses the cap
            return;
        }

        return Vector3.sum(P, Vector3.mulNum(Vector3.normalize(RD), D));
    }

    return Vector3.sum(P, Vector3.mulNum(Vector3.normalize(RD), PpP));
}

export function intersection3dLineMinMaxOld(
    start: ReadonlySimpleVector3,
    end: ReadonlySimpleVector3,
    minMax: MinMax3D,
): ReadonlySimpleVector3 | undefined {
    const dir = Vector3.sub(end, start);
    const dirInv = {
        x: dir.x !== 0 ? 1 / dir.x : 0,
        y: dir.y !== 0 ? 1 / dir.y : 0,
        z: dir.z !== 0 ? 1 / dir.z : 0,
    };

    // This should be done outside and cached at the ray level for reuse on an array of aabb boxes. This sort of thing is only optimization for AABB checking.
    const b = [
        (dirInv.x < 0) ? 1 : 0,
        (dirInv.y < 0) ? 1 : 0,
        (dirInv.z < 0) ? 1 : 0,
    ];
    const bounds = [minMax.min, minMax.max];

    let tMin = (bounds[b[0]].x - start.x) * dirInv.x;
    let tMax = (bounds[1 - b[0]].x - start.x) * dirInv.x;

    // Y Axis ---------------------------
    let min = (bounds[b[1]].y - start.y) * dirInv.y;
    let max = (bounds[1 - b[1]].y - start.y) * dirInv.y;

    if (max < tMin || min > tMax) {
        return;
    } // if it criss crosses, its a miss
    if (min > tMin) {
        tMin = min;
    } // Get the greatest coordinates
    if (max < tMax) {
        tMax = max;
    } // Get the smallest imageSize

    // Z Axis ---------------------------
    min = (bounds[b[2]].z - start.z) * dirInv.z;
    max = (bounds[1 - b[2]].z - start.z) * dirInv.z;

    if (max < tMin || min > tMax) {
        return;
    } // if criss crosses, its a miss
    if (min > tMin) {
        tMin = min;
    } // Get the greatest coordinates
    if (max < tMax) {
        tMax = max;
    } // Get the smallest imageSize

    // Finish ------------------------------
    return Vector3.mulNum(dir, tMin, new Vector3()).add(start);
}

import { Vector3 } from "@g43/math";
import type { SimpleVector2 } from "@g43/types";
import { getClosestPointOnLine } from "./closest-3d.ts";
import { circleCircle2dCollision, circleRect2dCollision } from "./collisions-2d.ts";
import { distance2dPointPoint } from "./distances-2d.ts";
import { pointLine3dDistance, pointPoint3dDistance } from "./distances-3d.ts";

/** Whether two spheres overlap or touch. */
export function collision3dSphereSphere(
    ax: number,
    ay: number,
    az: number,
    aRadius: number,
    bx: number,
    by: number,
    bz: number,
    bRadius: number,
): boolean {
    const dist = pointPoint3dDistance(ax, ay, az, bx, by, bz);

    return dist <= aRadius + bRadius;
}

/** Whether the point `a` is inside or on the sphere `b`. */
export function collision3dPointSphere(
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    bRadius: number,
): boolean {
    const dist = pointPoint3dDistance(ax, ay, az, bx, by, bz);

    return dist <= bRadius;
}

/** Whether the segment `a–b` touches the sphere. */
export function collision3dLineSphere(
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    sx: number,
    sy: number,
    sz: number,
    sr: number,
): boolean {
    return pointLine3dDistance(ax, ay, az, bx, by, bz, sx, sy, sz) < sr;
}

/** Result of a segment/box test. */
export const IntersectionType = {
    OUTSIDE: "OUTSIDE",
    INSIDE: "INSIDE",
    ONE_INTERSECTION: "ONE_INTERSECTION",
    TWO_INTERSECTION: "TWO_INTERSECTION",
};
/** Result of a segment/box test. */
export type IntersectionType = (typeof IntersectionType)[keyof typeof IntersectionType];

// tslint:disable-next-line:cyclomatic-complexity
/** Classifies the segment `p0–p1` against a min/max box; the entry and exit parameters are written into `result`. */
export function collision3dLineBox2(
    p0X: number,
    p0Y: number,
    p0Z: number,
    p1X: number,
    p1Y: number,
    p1Z: number,
    minX: number,
    minY: number,
    minZ: number,
    maxX: number,
    maxY: number,
    maxZ: number,
    result: SimpleVector2,
): IntersectionType {
    const dirX = p1X - p0X;
    const dirY = p1Y - p0Y;
    const dirZ = p1Z - p0Z;
    const invDirX = 1 / dirX;
    const invDirY = 1 / dirY;
    const invDirZ = 1 / dirZ;

    let tNear;
    let tFar;
    let tymin;
    let tymax;
    let tzmin;
    let tzmax;

    if (invDirX >= 0) {
        tNear = (minX - p0X) * invDirX;
        tFar = (maxX - p0X) * invDirX;
    } else {
        tNear = (maxX - p0X) * invDirX;
        tFar = (minX - p0X) * invDirX;
    }
    if (invDirY >= 0) {
        tymin = (minY - p0Y) * invDirY;
        tymax = (maxY - p0Y) * invDirY;
    } else {
        tymin = (maxY - p0Y) * invDirY;
        tymax = (minY - p0Y) * invDirY;
    }
    if (tNear > tymax || tymin > tFar) {
        return IntersectionType.OUTSIDE;
    }
    if (invDirZ >= 0) {
        tzmin = (minZ - p0Z) * invDirZ;
        tzmax = (maxZ - p0Z) * invDirZ;
    } else {
        tzmin = (maxZ - p0Z) * invDirZ;
        tzmax = (minZ - p0Z) * invDirZ;
    }
    if (tNear > tzmax || tzmin > tFar) {
        return IntersectionType.OUTSIDE;
    }
    tNear = tymin > tNear || isNaN(tNear) ? tymin : tNear;
    tFar = tymax < tFar || isNaN(tFar) ? tymax : tFar;
    tNear = tzmin > tNear ? tzmin : tNear;
    tFar = tzmax < tFar ? tzmax : tFar;
    let type = IntersectionType.OUTSIDE;
    if (tNear < tFar && tNear <= 1 && tFar >= 0) {
        if (tNear > 0 && tFar > 1) {
            tFar = tNear;
            type = IntersectionType.ONE_INTERSECTION;
        } else if (tNear < 0 && tFar < 1) {
            tNear = tFar;
            type = IntersectionType.ONE_INTERSECTION;
        } else if (tNear < 0 && tFar > 1) {
            type = IntersectionType.INSIDE;
        } else {
            type = IntersectionType.TWO_INTERSECTION;
        }
        result.x = tNear;
        result.y = tFar;
    }

    return type;
}

/** Whether a position/size box overlaps a min/max box. */
export function collision3dBoxBoxMinMax(
    ax: number,
    ay: number,
    az: number,
    aWidth: number,
    aHeight: number,
    aDepth: number,
    minX: number,
    minY: number,
    minZ: number,
    maxX: number,
    maxY: number,
    maxZ: number,
): boolean {
    return ax + aWidth > minX && ax < maxX &&
        ay + aHeight > minY && ay < maxY &&
        az + aDepth > minZ && az < maxZ;
}

/** Whether two min/max boxes overlap or touch. */
export function collision3dMinMaxMinMax(
    minAX: number,
    minAY: number,
    minAZ: number,
    maxAX: number,
    maxAY: number,
    maxAZ: number,
    minBX: number,
    minBY: number,
    minBZ: number,
    maxBX: number,
    maxBY: number,
    maxBZ: number,
): boolean {
    return maxAX > minBX && minAX < maxBX &&
        maxAY > minBY && minAY < maxBY &&
        maxAZ > minBZ && minAZ < maxBZ;
}

/** Whether the point `b` is inside the position/size box `a`. */
export function collision3dPointBox(
    bx: number,
    by: number,
    bz: number,
    ax: number,
    ay: number,
    az: number,
    aWidth: number,
    aHeight: number,
    aDepth: number,
): boolean {
    return ax < bx && ax + aWidth > bx &&
        ay < by && ay + aHeight > by &&
        az < bz && az + aDepth > bz;
}

/** Whether a point is inside a min/max box. */
export function collision3dPointBoxMinMax(
    bPosX: number,
    bPosY: number,
    bPosZ: number,
    minX: number,
    minY: number,
    minZ: number,
    maxX: number,
    maxY: number,
    maxZ: number,
): boolean {
    return bPosX >= minX && bPosX <= maxX &&
        bPosY >= minY && bPosY <= maxY &&
        bPosZ >= minZ && bPosZ <= maxZ;
}

/** Whether the segment `a1–a2` touches a position/size box. */
export function collision3dLineBox(
    a1x: number,
    a1y: number,
    a1z: number,
    a2x: number,
    a2y: number,
    a2z: number,
    bPosX: number,
    bPosY: number,
    bPosZ: number,
    bSizeX: number,
    bSizeY: number,
    bSizeZ: number,
): boolean {
    return collision3dLineRectangle(
        a1x,
        a1y,
        a1z,
        a2x,
        a2y,
        a2z,
        bPosX - bSizeX,
        bPosY + bSizeY,
        bPosZ - bSizeZ,
        bPosX - bSizeX,
        bPosY - bSizeY,
        bPosZ - bSizeZ,
        bPosX + bSizeX,
        bPosY + bSizeY,
        bPosZ - bSizeZ,
    ) ||
        collision3dLineRectangle(
            a1x,
            a1y,
            a1z,
            a2x,
            a2y,
            a2z,
            bPosX - bSizeX,
            bPosY + bSizeY,
            bPosZ + bSizeZ,
            bPosX - bSizeX,
            bPosY - bSizeY,
            bPosZ + bSizeZ,
            bPosX + bSizeX,
            bPosY - bSizeY,
            bPosZ + bSizeZ,
        ) ||
        collision3dLineRectangle(
            a1x,
            a1y,
            a1z,
            a2x,
            a2y,
            a2z,
            bPosX + bSizeX,
            bPosY + bSizeY,
            bPosZ + bSizeZ,
            bPosX + bSizeX,
            bPosY - bSizeY,
            bPosZ + bSizeZ,
            bPosX + bSizeX,
            bPosY + bSizeY,
            bPosZ - bSizeZ,
        ) ||
        collision3dLineRectangle(
            a1x,
            a1y,
            a1z,
            a2x,
            a2y,
            a2z,
            bPosX - bSizeX,
            bPosY + bSizeY,
            bPosZ + bSizeZ,
            bPosX - bSizeX,
            bPosY - bSizeY,
            bPosZ + bSizeZ,
            bPosX - bSizeX,
            bPosY + bSizeY,
            bPosZ - bSizeZ,
        ) ||
        collision3dLineRectangle(
            a1x,
            a1y,
            a1z,
            a2x,
            a2y,
            a2z,
            bPosX + bSizeX,
            bPosY + bSizeY,
            bPosZ + bSizeZ,
            bPosX - bSizeX,
            bPosY + bSizeY,
            bPosZ + bSizeZ,
            bPosX + bSizeX,
            bPosY + bSizeY,
            bPosZ - bSizeZ,
        ) ||
        collision3dLineRectangle(
            a1x,
            a1y,
            a1z,
            a2x,
            a2y,
            a2z,
            bPosX + bSizeX,
            bPosY - bSizeY,
            bPosZ + bSizeZ,
            bPosX - bSizeX,
            bPosY - bSizeY,
            bPosZ + bSizeZ,
            bPosX + bSizeX,
            bPosY - bSizeY,
            bPosZ - bSizeZ,
        );
}

/** Whether the segment `p0–p1` touches a sphere given by its squared radius. */
export function collision3dLineSphere2(
    p0X: number,
    p0Y: number,
    p0Z: number,
    p1X: number,
    p1Y: number,
    p1Z: number,
    centerX: number,
    centerY: number,
    centerZ: number,
    radiusSquared: number,
): boolean {
    let dX = p1X - p0X;
    let dY = p1Y - p0Y;
    let dZ = p1Z - p0Z;
    const nom = (centerX - p0X) * dX + (centerY - p0Y) * dY + (centerZ - p0Z) * dZ;
    const den = dX * dX + dY * dY + dZ * dZ;
    const u = nom / den;
    if (u < 0) {
        dX = p0X - centerX;
        dY = p0Y - centerY;
        dZ = p0Z - centerZ;
    } else if (u > 1) {
        dX = p1X - centerX;
        dY = p1Y - centerY;
        dZ = p1Z - centerZ;
    } else { // contains to be >= 0 and <= 1
        const pX = p0X + u * dX;
        const pY = p0Y + u * dY;
        const pZ = p0Z + u * dZ;
        dX = pX - centerX;
        dY = pY - centerY;
        dZ = pZ - centerZ;
    }
    const dist = dX * dX + dY * dY + dZ * dZ;

    return dist <= radiusSquared;
}

/** Whether two position/size boxes overlap or touch. */
export function collision3dBoxBox(
    ax: number,
    ay: number,
    az: number,
    aw: number,
    ah: number,
    ad: number,
    bx: number,
    by: number,
    bz: number,
    bw: number,
    bh: number,
    bd: number,
): boolean {
    return ax + aw > bx && bx + bw > ax &&
        ay + ah > by && by + bh > ay &&
        az + ad > bz && bz + bd > az;
}

/** Whether a point is inside an ellipsoid given by its bounding box. */
export function collision3dPointEllipsoid(
    ax: number,
    ay: number,
    az: number,
    bPosX: number,
    bPosY: number,
    bPosZ: number,
    bSizeX: number,
    bSizeY: number,
    bSizeZ: number,
): boolean {
    const aposNewX = ax - bPosX;
    const aposNewY = ay - bPosY;
    const aposNewZ = az - bPosZ;

    const xa = (aposNewX * aposNewX) / (bSizeX * bSizeX);
    const yb = (aposNewY * aposNewY) / (bSizeY * bSizeY);
    const zc = (aposNewZ * aposNewZ) / (bSizeZ * bSizeZ);

    return xa + yb + zc <= 1;
}

/** Whether a segment touches an ellipsoid given by its bounding box. */
export function collision3dLineEllipsoid(
    aStartX: number,
    aStartY: number,
    aStartZ: number,
    aEndX: number,
    aEndY: number,
    aEndZ: number,
    bPosX: number,
    bPosY: number,
    bPosZ: number,
    bSizeX: number,
    bSizeY: number,
    bSizeZ: number,
): boolean {
    const point = getClosestPointOnLine(
        aStartX,
        aStartY,
        aStartZ,
        aEndX,
        aEndY,
        aEndZ,
        bPosX,
        bPosY,
        bPosZ,
    );

    return collision3dPointEllipsoid(point.x, point.y, point.z, bPosX, bPosY, bPosZ, bSizeX, bSizeY, bSizeZ);
}

/**
 * Whether a point is inside an upright (Y axis) capsule.
 *
 * @param aX - X center of the capsule.
 * @param aY - Y coordinate of the bottom of the bottom sphere.
 * @param aZ - Z center of the capsule.
 * @param aRadius - Radius of the capsule.
 * @param aHeight - Height from the bottom of the bottom sphere to the top of the top sphere.
 * @param bX - X of the point.
 * @param bY - Y of the point.
 * @param bZ - Z of the point.
 */
export function collision3dCapsulePoint(
    aX: number,
    aY: number,
    aZ: number,
    aRadius: number,
    aHeight: number,
    bX: number,
    bY: number,
    bZ: number,
): boolean {
    if (bY < aY) { // is under capsule
        return false;
    }

    if (bY > aY + aHeight) { // is above capsule
        return false;
    }

    if (distance2dPointPoint(bX, bZ, aX, aZ) > aRadius) {
        return false;
    }

    // inside bottom sphere
    if (pointPoint3dDistance(aX, aY + aRadius, aZ, bX, bY, bZ) <= aRadius) {
        return true;
    }

    // inside top sphere
    if (pointPoint3dDistance(aX, aY + aHeight - aRadius, aZ, bX, bY, bZ) <= aRadius) {
        return true;
    }

    // check if is inside body cylinder
    return bY > aY + aRadius && bY < aY + aHeight - aRadius;
}

/** Whether two upright cylinders (bottom center, radius, height) overlap. */
export function collision3dCylinderCylinder(
    aX: number,
    aY: number,
    aZ: number,
    aR: number,
    aH: number,
    bX: number,
    bY: number,
    bZ: number,
    bR: number,
    bH: number,
): boolean {
    if (aY + aH < bY || bY + bH < aY) {
        return false;
    }

    return circleCircle2dCollision(aX, aZ, aR, bX, bZ, bR);
}

/** Whether a point is inside an upright cylinder. */
export function collision3dPointCylinder(
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    bRadius: number,
    bHeight: number,
): boolean {
    const conditionOne = ay > by && ay < by + bHeight;
    const conditionTwo = distance2dPointPoint(ax, az, bx, bz) < bRadius;

    return conditionOne && conditionTwo;
}

/** Whether a position/size box overlaps an upright cylinder. */
export function collision3dBoxCylinder(
    ax: number,
    ay: number,
    az: number,
    aSizeX: number,
    aSizeY: number,
    aSizeZ: number,
    bx: number,
    by: number,
    bz: number,
    bRadius: number,
    bHeight: number,
): boolean {
    // vertical overlap of [ay, ay + aSizeY] and [by, by + bHeight]
    if (ay > by + bHeight || ay + aSizeY < by) {
        return false;
    }

    return circleRect2dCollision(
        bx,
        bz,
        bRadius,
        ax,
        az,
        aSizeX,
        aSizeZ,
    );
}

/** Whether a min/max box overlaps an upright cylinder. */
export function collision3dBoxMinMaxCylinder(
    minX: number,
    minY: number,
    minZ: number,
    maxX: number,
    maxY: number,
    maxZ: number,
    bx: number,
    by: number,
    bz: number,
    bRadius: number,
    bHeight: number,
): boolean {
    // vertical overlap of [minY, maxY] and [by, by + bHeight]
    if (minY > by + bHeight || maxY < by) {
        return false;
    }

    return circleRect2dCollision(
        bx,
        bz,
        bRadius,
        minX,
        minZ,
        maxX - minX,
        maxZ - minZ,
    );
}

/** Whether a sphere overlaps an upright cylinder. */
export function collision3dSphereCylinder(
    ax: number,
    ay: number,
    az: number,
    aRadius: number,
    bx: number,
    by: number,
    bz: number,
    bRadius: number,
    bHeight: number,
): boolean {
    const conditionOne = ay + aRadius > by && ay - aRadius < by + bHeight;
    const conditionTwo = distance2dPointPoint(ax, az, bx, bz) < aRadius + bRadius;

    return conditionOne && conditionTwo;
}

/** Whether a sphere (given by its squared radius) overlaps a min/max box. */
export function collision3dSphereBoxMinMax(
    centerX: number,
    centerY: number,
    centerZ: number,
    radiusSquared: number,
    minX: number,
    minY: number,
    minZ: number,
    maxX: number,
    maxY: number,
    maxZ: number,
): boolean {
    let radius2 = radiusSquared;

    /**
     * X - min
     * Y - max
     * Z - center
     */
    const func = (val: Vector3): number => {
        let d = 0;
        if (val.z < val.x) {
            d = val.z - val.x;
        } else if (val.z > val.y) {
            d = val.z - val.y;
        }

        return d * d;
    };
    const params = new Vector3();
    radius2 -= func(params.setData(minX, maxX, centerX));
    radius2 -= func(params.setData(minY, maxY, centerY));
    radius2 -= func(params.setData(minZ, maxZ, centerZ));

    return radius2 >= 0;
}

/**
 * Checks whether the infinite line through `r1` and `r2` crosses the rectangle with corner `s1`
 * and edges `s1 → s2` and `s1 → s3` (the edges are expected to be perpendicular).
 *
 * Allocation-free replacement of the former `intersection3dVectorSquare`.
 *
 * @param limit - Lines whose direction is closer than this to the rectangle plane count as parallel (no collision).
 * @returns `true` when the line crosses the rectangle (edges inclusive).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * // line along Z through the origin vs. a 10×10 square in the XY plane
 * assertEquals(collision3dLineRectangle(0, 0, -5, 0, 0, 5, -5, -5, 0, 5, -5, 0, -5, 5, 0), true);
 * assertEquals(collision3dLineRectangle(10, 0, -5, 10, 0, 5, -5, -5, 0, 5, -5, 0, -5, 5, 0), false);
 * ```
 */
export function collision3dLineRectangle(
    r1x: number,
    r1y: number,
    r1z: number,
    r2x: number,
    r2y: number,
    r2z: number,
    s1x: number,
    s1y: number,
    s1z: number,
    s2x: number,
    s2y: number,
    s2z: number,
    s3x: number,
    s3y: number,
    s3z: number,
    limit = 1e-6,
): boolean {
    // rectangle edges
    const e1x = s2x - s1x;
    const e1y = s2y - s1y;
    const e1z = s2z - s1z;
    const e2x = s3x - s1x;
    const e2y = s3y - s1y;
    const e2z = s3z - s1z;

    // plane normal = e1 × e2
    const nx = e1y * e2z - e1z * e2y;
    const ny = e1z * e2x - e1x * e2z;
    const nz = e1x * e2y - e1y * e2x;

    const dx = r1x - r2x;
    const dy = r1y - r2y;
    const dz = r1z - r2z;
    const nDotD = nx * dx + ny * dy + nz * dz;
    if (nDotD < limit && nDotD > -limit) {
        return false;
    }

    const t = -(nx * (r1x - s1x) + ny * (r1y - s1y) + nz * (r1z - s1z)) / nDotD;
    // intersection with the plane, relative to s1
    const mx = r1x - dx * t - s1x;
    const my = r1y - dy * t - s1y;
    const mz = r1z - dz * t - s1z;

    const u = mx * e1x + my * e1y + mz * e1z;
    if (u < 0 || u > e1x * e1x + e1y * e1y + e1z * e1z) {
        return false;
    }
    const v = mx * e2x + my * e2y + mz * e2z;

    return v >= 0 && v <= e2x * e2x + e2y * e2y + e2z * e2z;
}

import { SimpleVector, Vector3 } from "@g43/math";
import type { MinMax3D, ReadonlySimpleVector3, SimpleVector3 } from "@g43/types";
import { collision3dLineRectangle } from "./collisions-3d.ts";

/**
 * @see https://github.com/BennyQBD/3DGameProgrammingTutorial/blob/master/src/math/intersects.hpp
 */

/** Line given by a point and a direction. */
export interface Line3dIntersection {
    /** A point on the line. */
    readonly point: ReadonlySimpleVector3;
    /** Direction of the line (`normalA × normalB`, not normalized). */
    readonly direction: ReadonlySimpleVector3;
}

/**
 * Computes the line where two planes intersect. Planes are given in the form `normal · x + d = 0`
 * (the same form as `Plane3D.normal` / `Plane3D.d`).
 *
 * @param normalA - Normal of the first plane (does not have to be normalized).
 * @param dA - Offset of the first plane.
 * @param normalB - Normal of the second plane.
 * @param dB - Offset of the second plane.
 * @param epsilon - Planes whose normals' cross product is shorter than this are treated as parallel.
 * @returns The intersection line, or `undefined` for parallel (or identical) planes.
 *
 * @see https://github.com/BennyQBD/3DGameProgrammingTutorial/blob/master/src/math/plane.cpp
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * // plane z = 0 and plane x = 2 meet in the line x = 2, z = 0 (along Y)
 * const line = intersection3dPlane3dPlane({ x: 0, y: 0, z: 1 }, 0, { x: 1, y: 0, z: 0 }, -2);
 * assertEquals(line?.point, { x: 2, y: 0, z: 0 });
 * assertEquals(line?.direction, { x: 0, y: 1, z: 0 });
 * assertEquals(intersection3dPlane3dPlane({ x: 0, y: 0, z: 1 }, 0, { x: 0, y: 0, z: 2 }, 3), undefined);
 * ```
 */
export function intersection3dPlane3dPlane(
    normalA: ReadonlySimpleVector3,
    dA: number,
    normalB: ReadonlySimpleVector3,
    dB: number,
    epsilon = 1e-12,
): Line3dIntersection | undefined {
    const direction = {
        x: normalA.y * normalB.z - normalA.z * normalB.y,
        y: normalA.z * normalB.x - normalA.x * normalB.z,
        z: normalA.x * normalB.y - normalA.y * normalB.x,
    };
    const directionLengthSq = direction.x * direction.x + direction.y * direction.y + direction.z * direction.z;
    if (directionLengthSq < epsilon) {
        return undefined;
    }

    // point = c1 * normalA + c2 * normalB, with normal · point = -d for both planes
    const aa = normalA.x * normalA.x + normalA.y * normalA.y + normalA.z * normalA.z;
    const bb = normalB.x * normalB.x + normalB.y * normalB.y + normalB.z * normalB.z;
    const ab = normalA.x * normalB.x + normalA.y * normalB.y + normalA.z * normalB.z;
    const determinant = aa * bb - ab * ab;
    const c1 = (-dA * bb + dB * ab) / determinant;
    const c2 = (-dB * aa + dA * ab) / determinant;

    return {
        point: {
            x: c1 * normalA.x + c2 * normalB.x,
            y: c1 * normalA.y + c2 * normalB.y,
            z: c1 * normalA.z + c2 * normalB.z,
        },
        direction,
    };
}

/**
 * Intersection points of a line and a sphere.
 *
 * @see  https://stackoverflow.com/questions/41727704/function-to-find-point-of-intersection-between-a-ray-and-a-sphere-javascript
 */
export function intersection3dLineSphere(
    start: ReadonlySimpleVector3,
    end: ReadonlySimpleVector3,
    center: ReadonlySimpleVector3,
    radius: number,
): ReadonlySimpleVector3 | undefined {
    // Solve |O + t D - C|^2 = R^2
    //       t^2 |D|^2 + 2 t < D, O - C > + |O - C|^2 - R^2 = 0
    const OC = { x: 0, y: 0, z: 0 }; // Use the output parameter as temporary workspace

    const direction = Vector3.sub(end, start);
    const origin = start;

    OC.x = origin.x - center.x;
    OC.y = origin.y - center.y;
    OC.z = origin.z - center.z;

    // Solve the quadratic equation a t^2 + 2 t b + c = 0
    const a = Vector3.sizeSQ(direction);
    const b = Vector3.dot(direction, OC);
    const c = Vector3.sizeSQ(OC) - radius * radius;
    const delta = b * b - a * c;

    if (delta < 0) { // No solution
        return;
    }

    // One or two solutions, take the closest (positive) intersection
    const sqrtDelta = Math.sqrt(delta);

    // a >= 0
    const tMin = (-b - sqrtDelta) / a;
    const tMax = (-b + sqrtDelta) / a;

    if (tMax < 0) { // All intersection points are behind the origin of the ray
        return;
    }

    // tMax >= 0
    const t = tMin >= 0 ? tMin : tMax;

    return {
        x: origin.x + t * direction.x,
        y: origin.y + t * direction.y,
        z: origin.z + t * direction.z,
    };
}

/**
 * Checks whether the infinite line through `R1` and `R2` crosses the rectangle with corner `S1`
 * and edges `S1 → S2`, `S1 → S3`.
 *
 * @deprecated Use the allocation-free {@link collision3dLineRectangle} instead.
 *
 * @param R1 - First point of the line.
 * @param R2 - Second point of the line.
 * @param S1 - Corner of the rectangle.
 * @param S2 - End of the first edge.
 * @param S3 - End of the second edge.
 * @param limit - Parallel tolerance.
 */
export function intersection3dVectorSquare_2(
    R1: SimpleVector3,
    R2: SimpleVector3,
    S1: SimpleVector3,
    S2: SimpleVector3,
    S3: SimpleVector3,
    limit = 1e-6,
): boolean {
    return collision3dLineRectangle(
        R1.x,
        R1.y,
        R1.z,
        R2.x,
        R2.y,
        R2.z,
        S1.x,
        S1.y,
        S1.z,
        S2.x,
        S2.y,
        S2.z,
        S3.x,
        S3.y,
        S3.z,
        limit,
    );
}

/**
 * Intersects a ray with a vertical (Y axis aligned) cylinder.
 *
 * The ray starts at `start` and goes through `end` (hits behind `start` are ignored, hits beyond `end` are not).
 * When `start` lies inside the cylinder, the exit point is returned.
 *
 * @param bottomCenter - Center of the bottom cap.
 * @param radius - Radius of the cylinder.
 * @param height - Height of the cylinder.
 * @param start - Origin of the ray.
 * @param end - Another point on the ray.
 * @returns The nearest intersection point or `undefined`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const hit = intersection3dLineCylinder({ x: 0, y: 0, z: 0 }, 1, 2, { x: -5, y: 1, z: 0 }, { x: 5, y: 1, z: 0 });
 * assertEquals(hit, { x: -1, y: 1, z: 0 });
 * ```
 */
export function intersection3dLineCylinder(
    bottomCenter: ReadonlySimpleVector3,
    radius: number,
    height: number,
    start: ReadonlySimpleVector3,
    end: ReadonlySimpleVector3,
): ReadonlySimpleVector3 | undefined {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const dz = end.z - start.z;
    const ox = start.x - bottomCenter.x;
    const oz = start.z - bottomCenter.z;

    // Infinite cylinder (XZ circle): solve |o + t·d|² = r².
    let enter = -Infinity;
    let exit = Infinity;
    const a = dx * dx + dz * dz;
    const c = ox * ox + oz * oz - radius * radius;
    if (a === 0) {
        if (c > 0) {
            return;
        }
    } else {
        const b = ox * dx + oz * dz;
        const discriminant = b * b - a * c;
        if (discriminant < 0) {
            return;
        }
        const sqrtDiscriminant = Math.sqrt(discriminant);
        enter = (-b - sqrtDiscriminant) / a;
        exit = (-b + sqrtDiscriminant) / a;
    }

    // Caps (Y slab).
    const bottom = bottomCenter.y;
    const top = bottom + height;
    if (dy === 0) {
        if (start.y < bottom || start.y > top) {
            return;
        }
    } else {
        let t0 = (bottom - start.y) / dy;
        let t1 = (top - start.y) / dy;
        if (t0 > t1) {
            const tmp = t0;
            t0 = t1;
            t1 = tmp;
        }
        if (t0 > enter) enter = t0;
        if (t1 < exit) exit = t1;
    }

    if (enter > exit || exit < 0) {
        return;
    }
    const t = enter >= 0 ? enter : exit;

    return { x: start.x + t * dx, y: start.y + t * dy, z: start.z + t * dz };
}

/**
 * Intersects a ray with a vertical cylinder given by the center of its axis.
 *
 * @deprecated Use {@link intersection3dLineCylinder}, which takes the bottom center (same as the `Cylinder` class).
 *
 * @param center - Center of the cylinder (in the middle of its height).
 * @param radius - Radius of the cylinder.
 * @param height - Height of the cylinder.
 * @param start - Origin of the ray.
 * @param end - Another point on the ray.
 * @returns The nearest intersection point or `undefined`.
 */
export function cylinderLine(
    center: ReadonlySimpleVector3,
    radius: number,
    height: number,
    start: ReadonlySimpleVector3,
    end: ReadonlySimpleVector3,
): ReadonlySimpleVector3 | undefined {
    return intersection3dLineCylinder(
        { x: center.x, y: center.y - height / 2, z: center.z },
        radius,
        height,
        start,
        end,
    );
}

/**
 * Intersects a ray with an axis-aligned box (slab method).
 *
 * The ray starts at `start` and goes through `end` (hits behind `start` are ignored, hits beyond `end` are not).
 * When `start` lies inside the box, the exit point is returned.
 *
 * @param start - Origin of the ray.
 * @param end - Another point on the ray.
 * @param minMax - The box.
 * @returns The nearest intersection point or `undefined`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const box = { min: { x: -1, y: -1, z: -1 }, max: { x: 1, y: 1, z: 1 } };
 * assertEquals(intersection3dLineMinMax({ x: -5, y: 0, z: 0 }, { x: 5, y: 0, z: 0 }, box), { x: -1, y: 0, z: 0 });
 * assertEquals(intersection3dLineMinMax({ x: -5, y: 3, z: 0 }, { x: 5, y: 3, z: 0 }, box), undefined);
 * ```
 */
export function intersection3dLineMinMax(
    start: ReadonlySimpleVector3,
    end: ReadonlySimpleVector3,
    minMax: MinMax3D,
): ReadonlySimpleVector3 | undefined {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const dz = end.z - start.z;
    let enter = -Infinity;
    let exit = Infinity;

    // X slab
    if (dx === 0) {
        if (start.x < minMax.min.x || start.x > minMax.max.x) return;
    } else {
        const inv = 1 / dx;
        let t0 = (minMax.min.x - start.x) * inv;
        let t1 = (minMax.max.x - start.x) * inv;
        if (t0 > t1) {
            const tmp = t0;
            t0 = t1;
            t1 = tmp;
        }
        enter = t0;
        exit = t1;
    }

    // Y slab
    if (dy === 0) {
        if (start.y < minMax.min.y || start.y > minMax.max.y) return;
    } else {
        const inv = 1 / dy;
        let t0 = (minMax.min.y - start.y) * inv;
        let t1 = (minMax.max.y - start.y) * inv;
        if (t0 > t1) {
            const tmp = t0;
            t0 = t1;
            t1 = tmp;
        }
        if (t0 > enter) enter = t0;
        if (t1 < exit) exit = t1;
        if (enter > exit) return;
    }

    // Z slab
    if (dz === 0) {
        if (start.z < minMax.min.z || start.z > minMax.max.z) return;
    } else {
        const inv = 1 / dz;
        let t0 = (minMax.min.z - start.z) * inv;
        let t1 = (minMax.max.z - start.z) * inv;
        if (t0 > t1) {
            const tmp = t0;
            t0 = t1;
            t1 = tmp;
        }
        if (t0 > enter) enter = t0;
        if (t1 < exit) exit = t1;
    }

    if (enter > exit || exit < 0) {
        return;
    }
    const t = enter >= 0 ? enter : exit;

    return { x: start.x + t * dx, y: start.y + t * dy, z: start.z + t * dz };
}

/**
 * Checks whether the infinite line through `r1` and `r2` crosses the rectangle with corner `s1`
 * and edges `s1 → s2`, `s1 → s3`.
 *
 * @deprecated Use {@link collision3dLineRectangle} (same arguments) instead.
 */
export function intersection3dVectorSquare(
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
): boolean {
    return collision3dLineRectangle(r1x, r1y, r1z, r2x, r2y, r2z, s1x, s1y, s1z, s2x, s2y, s2z, s3x, s3y, s3z);
}

/**
 * Determines the point of intersection between a plane defined by a point and a normal vector and a line defined by a point and a direction vector.
 *
 * @param planePoint    A point on the plane.
 * @param planeNormal   The normal vector of the plane.
 * @param linePoint     A point on the line.
 * @param lineDirection The direction vector of the line.
 * @param limit
 * @return The point of intersection between the line and the plane, null if the line is parallel to the plane.
 */
export function intersection3dPlaneLineIntersectionAdvanced(
    planePoint: ReadonlySimpleVector3,
    planeNormal: ReadonlySimpleVector3,
    linePoint: ReadonlySimpleVector3,
    lineDirection: ReadonlySimpleVector3,
    limit = 1e-6,
    result: Vector3 = new Vector3(),
): Vector3 | undefined {
    const unitLineDirection = Vector3.normalize(lineDirection, result);
    const planeNormalLineDirectionDot = Vector3.dot(planeNormal, unitLineDirection);

    if (Math.abs(planeNormalLineDirectionDot) < limit) {
        return;
    }

    const t = (Vector3.dot(planeNormal, planePoint) - Vector3.dot(planeNormal, linePoint)) /
        planeNormalLineDirectionDot;

    return unitLineDirection.mulNum(t).add(linePoint);
}

/** Intersection of a plane and a line. */
export function intersection3dPlaneLine(
    planePointX: number,
    planePointY: number,
    planePointZ: number,
    planeNormalX: number,
    planeNormalY: number,
    planeNormalZ: number,
    linePointX: number,
    linePointY: number,
    linePointZ: number,
    lineDirectionX: number,
    lineDirectionY: number,
    lineDirectionZ: number,
    limit?: number,
): Vector3 | undefined {
    return intersection3dPlaneLineIntersectionAdvanced(
        SimpleVector.create3(planePointX, planePointY, planePointZ),
        SimpleVector.create3(planeNormalX, planeNormalY, planeNormalZ),
        SimpleVector.create3(linePointX, linePointY, linePointZ),
        SimpleVector.create3(lineDirectionX, lineDirectionY, lineDirectionZ),
        limit,
    );
}

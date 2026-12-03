import type { ReadonlyPair } from "@g43/types";

/**
 * Checks whether a circle collides with (or touches) an axis-aligned rectangle.
 *
 * @param cPosX - Center X of the circle.
 * @param cPosY - Center Y of the circle.
 * @param cRadius - Radius of the circle.
 * @param rPosX - Left (minimal X) of the rectangle.
 * @param rPosY - Top (minimal Y) of the rectangle.
 * @param rSizeX - Width of the rectangle.
 * @param rSizeY - Height of the rectangle.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(circleRect2dCollision(-5, 5, 5, 0, 0, 10, 10), true); // touching the left side
 * assertEquals(circleRect2dCollision(-5, -5, 5, 0, 0, 10, 10), false); // close to the corner
 * ```
 */
export function circleRect2dCollision(
    cPosX: number,
    cPosY: number,
    cRadius: number,
    rPosX: number,
    rPosY: number,
    rSizeX: number,
    rSizeY: number,
): boolean {
    // distance from the circle center to the closest point of the rectangle, with early exits per axis
    const maxX = rPosX + rSizeX;
    const dx = cPosX < rPosX ? rPosX - cPosX : cPosX > maxX ? cPosX - maxX : 0;
    if (dx > cRadius) {
        return false;
    }
    const maxY = rPosY + rSizeY;
    const dy = cPosY < rPosY ? rPosY - cPosY : cPosY > maxY ? cPosY - maxY : 0;
    if (dy > cRadius) {
        return false;
    }

    return dx * dx + dy * dy <= cRadius * cRadius;
}

/**
 * Whether a segment touches a rectangle: an end point is inside, or the segment crosses one of its diagonals.
 *
 * @see https://gist.github.com/ChickenProp/3194723
 * @param aStartX - Segment start X.
 * @param aStartY - Segment start Y.
 * @param aEndX - Segment end X.
 * @param aEndY - Segment end Y.
 * @param bPosX - Rectangle left.
 * @param bPosY - Rectangle top.
 * @param bSizeX - Rectangle width.
 * @param bSizeY - Rectangle height.
 */
export function lineRectangle2dCollision(
    aStartX: number,
    aStartY: number,
    aEndX: number,
    aEndY: number,
    bPosX: number,
    bPosY: number,
    bSizeX: number,
    bSizeY: number,
): boolean {
    return pointRect2dCollision(aStartX, aStartY, bPosX, bPosY, bSizeX, bSizeY) ||
        pointRect2dCollision(aEndX, aEndY, bPosX, bPosY, bSizeX, bSizeY) ||
        lineLine2dCollision(aStartX, aStartY, aEndX, aEndY, bPosX, bPosY, bPosX + bSizeX, bPosY + bSizeY) ||
        lineLine2dCollision(aStartX, aStartY, aEndX, aEndY, bPosX + bSizeX, bPosY, bPosX, bPosY + bSizeY);
}

/**
 * Whether two segments intersect (touching end points and overlapping collinear segments included).
 *
 * @example
 * ```ts
 * import { assert, assertFalse } from "@std/assert";
 *
 * assert(lineLine2dCollision(0, 0, 2, 2, 0, 2, 2, 0));
 * assert(lineLine2dCollision(0, 0, 2, 0, 1, 0, 3, 0));
 * assertFalse(lineLine2dCollision(0, 0, 1, 0, 2, 0, 3, 0));
 * ```
 */
export function lineLine2dCollision(
    aStartX: number,
    aStartY: number,
    aEndX: number,
    aEndY: number,
    bStartX: number,
    bStartY: number,
    bEndX: number,
    bEndY: number,
): boolean {
    const denominator = (aEndX - aStartX) * (bEndY - bStartY) - (aEndY - aStartY) * (bEndX - bStartX);
    const numerator1 = (aStartY - bStartY) * (bEndX - bStartX) - (aStartX - bStartX) * (bEndY - bStartY);
    const numerator2 = (aStartY - bStartY) * (aEndX - aStartX) - (aStartX - bStartX) * (aEndY - aStartY);

    if (denominator === 0) {
        if (numerator1 !== 0 || numerator2 !== 0) {
            // parallel
            return false;
        }

        // collinear: the segments must overlap (used to return true for any two collinear segments)
        const useX = aStartX !== aEndX || bStartX !== bEndX;
        const aMin = useX ? Math.min(aStartX, aEndX) : Math.min(aStartY, aEndY);
        const aMax = useX ? Math.max(aStartX, aEndX) : Math.max(aStartY, aEndY);
        const bMin = useX ? Math.min(bStartX, bEndX) : Math.min(bStartY, bEndY);
        const bMax = useX ? Math.max(bStartX, bEndX) : Math.max(bStartY, bEndY);

        return aMin <= bMax && bMin <= aMax;
    }

    const r = numerator1 / denominator;
    const s = numerator2 / denominator;

    return r >= 0 && r <= 1 && (s >= 0 && s <= 1);
}

/**
 * Strict variant of {@link lineLine2dCollision}: touching end points and collinear segments do not collide.
 *
 * @returns true if the segment `(a, b)–(c, d)` crosses `(p, q)–(r, s)`.
 */
export function lineLine2dCollision2(
    a: number,
    b: number,
    c: number,
    d: number,
    p: number,
    q: number,
    r: number,
    s: number,
): boolean {
    const det = (c - a) * (s - q) - (r - p) * (d - b);
    if (det === 0) {
        return false;
    }

    const lambda = ((s - q) * (r - a) + (p - r) * (s - b)) / det;
    const gamma = ((b - d) * (r - a) + (c - a) * (s - b)) / det;

    return (0 < lambda && lambda < 1) && (0 < gamma && gamma < 1);
}

/** Whether two `x, y, w, h` rectangles overlap or touch. */
export function rectRect2dCollision(
    ax: number,
    ay: number,
    aw: number,
    ah: number,
    bx: number,
    by: number,
    bw: number,
    bh: number,
): boolean {
    return bx + bw >= ax && by + bh >= ay && bx <= ax + aw && by <= ay + ah;
}

/** Whether two circles overlap or touch. */
export function circleCircle2dCollision(
    aX: number,
    aY: number,
    aRadius: number,
    bX: number,
    bY: number,
    bRadius: number,
): boolean {
    const dx = bX - aX;
    const dy = bY - aY;
    const radius = aRadius + bRadius;

    return dx * dx + dy * dy <= radius * radius;
}

/** Whether a point is inside or on an `x, y, w, h` rectangle. */
export function pointRect2dCollision(
    pointX: number,
    pointY: number,
    rectX: number,
    rectY: number,
    rectW: number,
    rectH: number,
): boolean {
    return pointX >= rectX &&
        pointY >= rectY &&
        pointX <= rectX + rectW &&
        pointY <= rectY + rectH;
}

/** Whether a point is inside or on a min/max rectangle. */
export function pointRectMinMax2dCollision(
    pointX: number,
    pointY: number,
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
): boolean {
    return pointX >= minX &&
        pointY >= minY &&
        pointX <= maxX &&
        pointY <= maxY;
}

/** Whether two min/max rectangles overlap or touch. */
export function minMaxMinMax2dCollision(
    minAX: number,
    minAY: number,
    maxAX: number,
    maxAY: number,
    minBX: number,
    minBY: number,
    maxBX: number,
    maxBY: number,
): boolean {
    return (
        minAX <= maxBX &&
        maxAX >= minBX &&
        minAY <= maxBY &&
        maxAY >= minBY
    );
}

/** Whether a point is inside or on a circle. */
export function pointCircle2dCollision(
    pointX: number,
    pointY: number,
    circleX: number,
    circleY: number,
    circleRadius: number,
): boolean {
    const dx = pointX - circleX;
    const dy = pointY - circleY;

    return dx * dx + dy * dy <= circleRadius * circleRadius;
}

/**
 * Even-odd (ray casting) point in polygon test; the boundary is not handled specially.
 *
 * @see https://github.com/excaliburjs/Excalibur/blob/57443406c943ceebc208d120ece978fc46297dc2/src/engine/Collision/Colliders/PolygonCollider.ts#L392
 * @param x - Point X.
 * @param y - Point Y.
 * @param vs - Polygon vertices.
 */
export function pointPolygon2dCollision2(x: number, y: number, vs: readonly ReadonlyPair<number>[]): boolean {
    let inside = false;
    let i = 0;
    let j = vs.length - 1;
    for (; i < vs.length; j = i++) {
        const xi = vs[i][0];
        const yi = vs[i][1];
        const xj = vs[j][0];
        const yj = vs[j][1];

        const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
        if (intersect) {
            inside = !inside;
        }
    }

    return inside;
}

/**
 * Point in polygon with holes.
 *
 * @param pointX - Point X.
 * @param pointY - Point Y.
 * @param polys - Rings of one polygon: the first ring is the outline, the other rings are holes.
 * @param ignoreBoundary - When true, points on the outline are outside (and points on hole outlines inside).
 * @returns Whether the point is inside the outline and outside all holes.
 */
export function pointMultiPolygon2dCollision(
    pointX: number,
    pointY: number,
    polys: readonly (readonly ReadonlyPair<number>[])[],
    ignoreBoundary = false,
): boolean {
    if (polys.length === 0) {
        return false;
    }
    const pt = [pointX, pointY] as const;
    if (!pointPolygon2dCollision(pt, polys[0], ignoreBoundary)) {
        return false;
    }
    for (let k = 1; k < polys.length; k++) {
        if (pointPolygon2dCollision(pt, polys[k], !ignoreBoundary)) {
            return false;
        }
    }

    return true;
}

/**
 * Whether a ray hits a rectangle.
 *
 * @see https://www.youtube.com/watch?v=8JJ-4JgR7Dg
 *
 * @param originX - Ray origin X.
 * @param originY - Ray origin Y.
 * @param unitDirectionX - Ray direction X.
 * @param unitDirectionY - Ray direction Y.
 * @param size - Positive scale of the direction; it does not change the result of the (infinite) ray test.
 * @param positionX - Rectangle left.
 * @param positionY - Rectangle top.
 * @param sizeX - Rectangle width.
 * @param sizeY - Rectangle height.
 */
export function rayRect2dCollision(
    originX: number,
    originY: number,
    unitDirectionX: number,
    unitDirectionY: number,
    size: number,
    positionX: number,
    positionY: number,
    sizeX: number,
    sizeY: number,
): boolean {
    // the contact point and normal used to be computed here and thrown away
    return rayRect2dCollisionRaw(
        originX,
        originY,
        unitDirectionX / size,
        unitDirectionY / size,
        positionX,
        positionY,
        sizeX,
        sizeY,
    );
}

/**
 * Whether a ray (`t >= 0`) hits an `x, y, w, h` rectangle (slab test).
 *
 * @example
 * ```ts
 * import { assert, assertFalse } from "@std/assert";
 *
 * assert(rayRect2dCollisionRaw(0, 5, 1, 0, 10, 0, 10, 10));
 * assertFalse(rayRect2dCollisionRaw(0, 5, -1, 0, 10, 0, 10, 10));
 * ```
 */
export function rayRect2dCollisionRaw(
    originX: number,
    originY: number,
    directionX: number,
    directionY: number,
    positionX: number,
    positionY: number,
    sizeX: number,
    sizeY: number,
): boolean {
    let tNearX = (positionX - originX) / directionX;
    let tNearY = (positionY - originY) / directionY;

    let tFarX = (positionX + sizeX - originX) / directionX;
    let tFarY = (positionY + sizeY - originY) / directionY;

    if (tNearX > tFarX) {
        const temp = tNearX;
        tNearX = tFarX;
        tFarX = temp;
    }
    if (tNearY > tFarY) {
        const temp = tNearY;
        tNearY = tFarY;
        tFarY = temp;
    }

    if (tNearX > tFarY || tNearY > tFarX) {
        return false;
    }

    const tHitFar = Math.min(tFarX, tFarY);

    if (tHitFar < 0) {
        return false;
    }
    return true;
}

/**
 * Point in polygon test with explicit boundary handling.
 *
 * @param pt - `[x, y]`.
 * @param ring - Polygon vertices `[[x, y], ...]` (may be closed, i.e. the last vertex equals the first one).
 * @param ignoreBoundary - When true, points on the boundary are outside, otherwise inside.
 * @returns Whether the point is inside.
 *
 * @example
 * ```ts
 * import { assert, assertFalse } from "@std/assert";
 *
 * const square = [[0, 0], [2, 0], [2, 2], [0, 2]];
 * assert(pointPolygon2dCollision([1, 1], square, true));
 * assert(pointPolygon2dCollision([2, 1], square, false));
 * assertFalse(pointPolygon2dCollision([2, 1], square, true));
 * ```
 */
export function pointPolygon2dCollision(
    pt: readonly number[],
    ring: readonly (readonly number[])[],
    ignoreBoundary: boolean,
): boolean {
    let isInside = false;
    if (ring.length === 0) {
        return false;
    }
    if (
        ring[0][0] === ring[ring.length - 1][0] &&
        ring[0][1] === ring[ring.length - 1][1]
    ) {
        ring = ring.slice(0, ring.length - 1);
    }
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const xi = ring[i][0];
        const yi = ring[i][1];
        const xj = ring[j][0];
        const yj = ring[j][1];
        const onBoundary = pt[1] * (xi - xj) + yi * (xj - pt[0]) + yj * (pt[0] - xi) === 0 &&
            (xi - pt[0]) * (xj - pt[0]) <= 0 && (yi - pt[1]) * (yj - pt[1]) <= 0;
        if (onBoundary) {
            return !ignoreBoundary;
        }
        const intersect = yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi;
        if (intersect) {
            isInside = !isInside;
        }
    }

    return isInside;
}

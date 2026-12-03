/**
 * Distances between 2D primitives.
 *
 * Functions take raw coordinates (no object allocation). Distances between shapes are clamped to `0` when the shapes
 * overlap. `*Sqr` variants return the squared distance and avoid a square root where possible.
 *
 * @module
 */
import { clamp } from "@g43/utils";

/** Squared distance between the points `a` and `b`. */
export function distance2dPointPointSqr(ax: number, ay: number, bx: number, by: number): number {
    const distX = ax - bx;
    const distY = ay - by;

    return distX * distX + distY * distY;
}

/** Distance between the points `a` and `b`. */
export function distance2dPointPoint(ax: number, ay: number, bx: number, by: number): number {
    return Math.sqrt(distance2dPointPointSqr(ax, ay, bx, by));
}

/** Distance between the boundaries of two circles (`0` when they overlap). */
export function distance2dCircleCircle(
    ax: number,
    ay: number,
    ar: number,
    bx: number,
    by: number,
    br: number,
): number {
    return Math.max(distance2dPointPoint(ax, ay, bx, by) - br - ar, 0);
}

/**
 * Squared distance between a circle and an axis-aligned rectangle (`0` when they overlap).
 *
 * Note: previous versions returned `distance² - radius`, which is not a meaningful value.
 */
export function distance2dCircleMinMaxSqr(
    cx: number,
    cy: number,
    cr: number,
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
): number {
    const distance = distance2dCircleMinMax(cx, cy, cr, minX, minY, maxX, maxY);

    return distance * distance;
}

/** Distance between a circle and an axis-aligned rectangle (`0` when they overlap). */
export function distance2dCircleMinMax(
    cx: number,
    cy: number,
    cr: number,
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
): number {
    // Closest point of the rectangle to the circle center.
    const closestX = clamp(cx, minX, maxX);
    const closestY = clamp(cy, minY, maxY);
    const distanceSq = distance2dPointPointSqr(closestX, closestY, cx, cy);
    if (distanceSq <= cr * cr) {
        return 0;
    }

    return Math.sqrt(distanceSq) - cr;
}

/** Squared distance between the boundaries of two circles (`0` when they overlap). */
export function distance2dCircleCircleSqr(
    ax: number,
    ay: number,
    ar: number,
    bx: number,
    by: number,
    br: number,
): number {
    const distance = distance2dCircleCircle(ax, ay, ar, bx, by, br);

    return distance * distance;
}

/** Distance between a point and a circle (`0` when the point is inside). */
export function distance2dPointCircle(
    ax: number,
    ay: number,
    bx: number,
    by: number,
    br: number,
): number {
    return Math.max(distance2dPointPoint(ax, ay, bx, by) - br, 0);
}

/** Squared distance between a point and a circle (`0` when the point is inside). */
export function distance2dPointCircleSqr(
    ax: number,
    ay: number,
    bx: number,
    by: number,
    br: number,
): number {
    const distance = distance2dPointCircle(ax, ay, bx, by, br);

    return distance * distance;
}

/** Squared distance between the point `p` and the line segment `a → b`. */
export function distance2dPointLineSqr(
    aX: number,
    aY: number,
    bX: number,
    bY: number,
    pX: number,
    pY: number,
): number {
    const A = pX - aX;
    const B = pY - aY;
    const C = bX - aX;
    const D = bY - aY;

    const dot = A * C + B * D;
    const lengthSquare = C * C + D * D;
    let param = -1;
    if (lengthSquare !== 0) {
        param = dot / lengthSquare;
    }

    let xx: number;
    let yy: number;

    if (param < 0) {
        xx = aX;
        yy = aY;
    } else if (param > 1) {
        xx = bX;
        yy = bY;
    } else {
        xx = aX + param * C;
        yy = aY + param * D;
    }

    const dx = pX - xx;
    const dy = pY - yy;

    return dx * dx + dy * dy;
}

/**
 * Distance between the point `p` and the infinite line through `a` and `b`.
 *
 * @param signed - When `true`, the sign tells on which side of the line the point lies.
 */
export function distance2dPointLineNew(
    aX: number,
    aY: number,
    bX: number,
    bY: number,
    pX: number,
    pY: number,
    signed = false,
): number {
    const dy = bY - aY;
    const dx = bX - aX;
    const determinant = dy * pX - dx * pY + bX * aY - bY * aX;
    const lineLength = distance2dPointPoint(aX, aY, bX, bY);
    const distance = determinant / lineLength;

    return signed ? distance : Math.abs(distance);
}
/** Distance between the point `p` and the line segment `a → b`. */
export function distance2dPointLine(
    aX: number,
    aY: number,
    bX: number,
    bY: number,
    pX: number,
    pY: number,
): number {
    return Math.sqrt(distance2dPointLineSqr(aX, aY, bX, bY, pX, pY));
}

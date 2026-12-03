import type { ReadonlySimpleVector2 } from "@g43/types";
import { clamp } from "@g43/utils";
import { distance2dPointPoint } from "./distances-2d.ts";

/**
 * Intersection of the segments `(x1, y1)–(x2, y2)` and `(x3, y3)–(x4, y4)`.
 *
 * @see https://github.com/Silverwolf90/2d-visibility/blob/master/src/lineIntersection.js
 * @returns The intersection point, `undefined` for parallel or not intersecting segments.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(intersection2dLineLine(0, 0, 2, 2, 0, 2, 2, 0), { x: 1, y: 1 });
 * assertEquals(intersection2dLineLine(0, 0, 1, 0, 0, 1, 1, 1), undefined);
 * ```
 */
export function intersection2dLineLine(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
    x4: number,
    y4: number,
): undefined | ReadonlySimpleVector2 {
    const denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
    if (denom === 0) {
        return undefined;
    }

    const numeA = (x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3);
    const numeB = (x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3);

    const uA = numeA / denom;
    const uB = numeB / denom;

    if (uA >= 0 && uA <= 1 && uB >= 0 && uB <= 1) {
        const x = x1 + uA * (x2 - x1);
        const y = y1 + uA * (y2 - y1);

        return { x, y };
    }

    return undefined;
}

/**
 * Intersection points of two circle outlines.
 *
 * @returns One point for touching circles, two points for overlapping circles, `undefined` when the outlines do
 *  not intersect (distant, nested or concentric circles).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(intersectionCircleCircle(0, 0, 1, 2, 0, 1), [{ x: 1, y: 0 }]);
 * assertEquals(intersectionCircleCircle(0, 0, 1, 0, 0, 1), undefined);
 * ```
 */
export function intersectionCircleCircle(
    ax: number,
    ay: number,
    ar: number,
    bx: number,
    by: number,
    br: number,
): [ReadonlySimpleVector2] | [ReadonlySimpleVector2, ReadonlySimpleVector2] | undefined {
    /* dx and dy are the vertical and horizontal distances between
     * the circle centers.
     */
    const dx = bx - ax;
    const dy = by - ay;

    const d = Math.sqrt((dy * dy) + (dx * dx));

    if (d > (ar + br)) {
        return;
    }
    // nested or concentric circles (`d === 0` used to divide by zero)
    if (d < Math.abs(ar - br) || d === 0) {
        return;
    }

    const a = ((ar * ar) - (br * br) + (d * d)) / (2.0 * d);

    const x2 = ax + (dx * a / d);
    const y2 = ay + (dy * a / d);

    const h = Math.sqrt(Math.max(0, (ar * ar) - (a * a)));
    if (h === 0) {
        return [{ x: x2, y: y2 }];
    }

    const rx = -dy * (h / d);
    const ry = dx * (h / d);

    const xi = x2 + rx;
    const xi_prime = x2 - rx;
    const yi = y2 + ry;
    const yi_prime = y2 - ry;

    return [
        {
            x: xi,
            y: yi,
        },
        {
            x: xi_prime,
            y: yi_prime,
        },
    ];
}

/**
 * Overlap of a circle and an axis aligned rectangle.
 *
 * @returns The circle center when it is inside the rectangle, otherwise the point of the rectangle closest to the
 *  center when it is inside the circle, `undefined` when they do not overlap.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(intersection2dCircleMinMax(5, 12, 3, 0, 0, 10, 10), { x: 5, y: 10 });
 * assertEquals(intersection2dCircleMinMax(5, 15, 3, 0, 0, 10, 10), undefined);
 * ```
 */
export function intersection2dCircleMinMax(
    cx: number,
    cy: number,
    cr: number,
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
): ReadonlySimpleVector2 | undefined {
    if (cx > minX && cy > minY && cx < maxX && cy < maxY) {
        return { x: cx, y: cy };
    }

    // Find the closest point to the circle within the rectangle
    // used to be `clamp(cx, minX, minX)`, so x was always `minX`
    const closestX = clamp(cx, minX, maxX);
    const closestY = clamp(cy, minY, maxY);

    const distance = distance2dPointPoint(
        closestX,
        closestY,
        cx,
        cy,
    );

    if (distance < cr) {
        return { x: closestX, y: closestY };
    }

    return undefined;
}

/**
 * Finds the intersection point between the rectangle with parallel sides to the x and y axes the half-line pointing towards (x,y) originating from the middle of the rectangle
 *
 * Note: the function works given min[XY] <= max[XY], even though minY may not be the "top" of the rectangle because the coordinate system is flipped.
 * Note: if the input is inside the rectangle, the line segment wouldn't have an intersection with the rectangle, but the projected half-line does.
 * Warning: passing in the middle of the rectangle will return the midpoint itself there are infinitely many half-lines projected in all directions,
 * so let's just shortcut to midpoint (GIGO).
 *
 * @see https://stackoverflow.com/a/31254199
 *
 * @param x - X coordinate of point to build the half-line from.
 * @param y - Y coordinate of point to build the half-line from.
 * @param minX - The "left" side of the rectangle.
 * @param minY - The "top" side of the rectangle.
 * @param maxX - The "right" side of the rectangle.
 * @param maxY - The "bottom" side of the rectangle.
 * @param validate - Whether to treat a point inside the rect as an error.
 * @returns The intersection point.
 * @throws Error if `validate` is true and `(x, y)` is inside the rectangle.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(intersection2dRectCenterRay(20, 5, 0, 0, 10, 10), { x: 10, y: 5 });
 * ```
 */
export function intersection2dRectCenterRay(
    x: number,
    y: number,
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    validate = false,
): ReadonlySimpleVector2 {
    if (validate && (minX < x && x < maxX) && (minY < y && y < maxY)) {
        throw new Error(`Point [${x}, ${y}] cannot be inside the rectangle: [${minX}, ${minY}] - [${maxX}, ${maxY}].`);
    }
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;
    // if (midX - x == 0) -> m == ±Inf -> minYx/maxYx == x (because value / ±Inf = ±0)
    const m = (midY - y) / (midX - x);

    if (x <= midX) { // check "left" side
        const minXy = m * (minX - x) + y;
        if (minY <= minXy && minXy <= maxY) {
            return { x: minX, y: minXy };
        }
    }

    if (x >= midX) { // check "right" side
        const maxXy = m * (maxX - x) + y;
        if (minY <= maxXy && maxXy <= maxY) {
            return { x: maxX, y: maxXy };
        }
    }

    if (y <= midY) { // check "top" side
        const minYx = (minY - y) / m + x;
        if (minX <= minYx && minYx <= maxX) {
            return { x: minYx, y: minY };
        }
    }

    if (y >= midY) { // check "bottom" side
        const maxYx = (maxY - y) / m + x;
        if (minX <= maxYx && maxYx <= maxX) {
            return { x: maxYx, y: maxY };
        }
    }

    // edge case when finding midpoint intersection: m = 0/0 = NaN
    if (x === midX && y === midY) {
        return { x, y };
    }

    // unreachable for valid (finite, min <= max) input
    throw new Error(
        `Cannot find intersection for [${x}, ${y}] inside rectangle: [${minX}, ${minY}] - [${maxX}, ${maxY}].`,
    );
}

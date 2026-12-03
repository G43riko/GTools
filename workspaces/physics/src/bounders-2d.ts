import { SimpleVector } from "@g43/math";
import type { MinMax2D, PosSize2D, SimpleVector2, XYWH } from "@g43/types";
import type { Circle } from "./objects/2d/circle.ts";

/**
 * Moves a rectangle into the bounds (a rectangle bigger than the bounds is aligned to `min`).
 *
 * @returns The corrected top-left position.
 */
export function fixXYWH(minMax: MinMax2D, xywh: XYWH): SimpleVector2 {
    const result = SimpleVector.clone2(xywh);

    if (xywh.x < minMax.min.x) {
        result.x = minMax.min.x;
    } else if (xywh.x + xywh.w > minMax.max.x) {
        result.x = minMax.max.x - xywh.w;
    }

    if (xywh.y < minMax.min.y) {
        result.y = minMax.min.y;
    } else if (xywh.y + xywh.h > minMax.max.y) {
        result.y = minMax.max.y - xywh.h;
    }

    return result;
}

/**
 * Moves a position/size rectangle into the bounds.
 *
 * @returns The corrected position.
 */
export function fixPosSize(minMax: MinMax2D, target: PosSize2D): SimpleVector2 {
    const result = { ...target.position };
    if (target.position.x < minMax.min.x) {
        result.x = minMax.min.x;
    } else if (target.position.x + target.size.x > minMax.max.x) {
        result.x = minMax.max.x - target.size.x;
    }

    if (target.position.y < minMax.min.y) {
        result.y = minMax.min.y;
    } else if (target.position.y + target.size.y > minMax.max.y) {
        result.y = minMax.max.y - target.size.y;
    }

    return result;
}

/**
 * Moves a circle so it lies completely inside the bounds.
 *
 * @returns The corrected center.
 */
export function fixSphere(minMax: MinMax2D, sphere: Circle): SimpleVector2 {
    const result = { ...sphere.center };
    // used `radius / 2`, which let the circle stick out of the bounds by half of its radius
    const radius = sphere.radius;

    if (sphere.center.x - radius < minMax.min.x) {
        result.x = minMax.min.x + radius;
    } else if (sphere.center.x + radius > minMax.max.x) {
        result.x = minMax.max.x - radius;
    }

    if (sphere.center.y - radius < minMax.min.y) {
        result.y = minMax.min.y + radius;
    } else if (sphere.center.y + radius > minMax.max.y) {
        result.y = minMax.max.y - radius;
    }

    return result;
}

import type {
    MinMax2D,
    ReadonlyMinMax2D,
    ReadonlyMinMaxFlat2D,
    ReadonlyPosSize2D,
    ReadonlySimpleVector2,
} from "@g43/types";
import {
    circleRect2dCollision,
    minMaxMinMax2dCollision,
    pointCircle2dCollision,
    pointRectMinMax2dCollision,
    rectRect2dCollision,
} from "./collisions-2d.ts";
import type { Circle } from "./objects/2d/circle.ts";

/**
 * Collision checks between 2D objects, see the `*2dCollision` functions for the raw-coordinate variants.
 *
 * Rectangles use `position` as the minimal corner and `size` as their extent.
 */
export class CollisionTable2d {
    /** Whether a circle overlaps a rectangle. */
    public static circleRectangle(circle: Circle, rectangle: ReadonlyPosSize2D): boolean {
        return circleRect2dCollision(
            circle.center.x,
            circle.center.y,
            circle.radius,
            rectangle.position.x,
            rectangle.position.y,
            rectangle.size.x,
            rectangle.size.y,
        );
    }

    /** Whether two rectangles overlap. */
    public static rectangleRectangle(rectA: ReadonlyPosSize2D, rectB: ReadonlyPosSize2D): boolean {
        return rectRect2dCollision(
            rectA.position.x,
            rectA.position.y,
            rectA.size.x,
            rectA.size.y,
            rectB.position.x,
            rectB.position.y,
            rectB.size.x,
            rectB.size.y,
        );
    }
    /** Whether two min/max boxes overlap. */
    public static minMaxMinMax(minMaxA: MinMax2D, minMaxB: MinMax2D): boolean {
        return minMaxMinMax2dCollision(
            minMaxA.min.x,
            minMaxA.min.y,
            minMaxA.max.x,
            minMaxA.max.y,
            minMaxB.min.x,
            minMaxB.min.y,
            minMaxB.max.x,
            minMaxB.max.y,
        );
    }

    /** Whether a point lies inside a circle. */
    public static pointCircle(
        pointX: number,
        pointY: number,
        circleX: number,
        circleY: number,
        circleRadius: number,
    ): boolean {
        return pointCircle2dCollision(
            pointX,
            pointY,
            circleX,
            circleY,
            circleRadius,
        );
    }

    /** Whether a point lies inside a flat min/max box. */
    public static pointMinMaxFlat(point: ReadonlySimpleVector2, minMax: ReadonlyMinMaxFlat2D): boolean {
        return pointRectMinMax2dCollision(
            point.x,
            point.y,
            minMax.minX,
            minMax.minY,
            minMax.maxX,
            minMax.maxY,
        );
    }

    /** Whether a point lies inside a min/max box. */
    public static pointMinMax(point: ReadonlySimpleVector2, minMax: ReadonlyMinMax2D): boolean {
        return pointRectMinMax2dCollision(
            point.x,
            point.y,
            minMax.min.x,
            minMax.min.y,
            minMax.max.x,
            minMax.max.y,
        );
    }

    /** Whether a rectangle overlaps a min/max box. */
    public static rectangleMinMax(rectA: ReadonlyPosSize2D, minMax: ReadonlyMinMax2D): boolean {
        return rectRect2dCollision(
            rectA.position.x,
            rectA.position.y,
            rectA.size.x,
            rectA.size.y,
            minMax.min.x,
            minMax.min.y,
            minMax.max.x - minMax.min.x,
            minMax.max.y - minMax.min.y,
        );
    }
}

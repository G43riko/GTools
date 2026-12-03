import type { MinMax3D, ReadonlySimpleVector3 } from "@g43/types";
import { intersection3dLineCylinder, intersection3dLineMinMax, intersection3dLineSphere } from "./intersects-3d.ts";
import type { Cylinder } from "./objects/3d/cylinder.ts";
import type { Line3D } from "./objects/3d/line-3d.ts";
import type { Sphere } from "./objects/3d/sphere.ts";

/**
 * Ray intersections between 3D objects, see the `intersection3d*` functions for details.
 *
 * Every method returns the nearest intersection point of the ray `start → end` or `undefined`.
 */
export class IntersectionTable3d {
    /** Intersection of a sphere with the ray `line.pointA → line.pointB`. */
    public static sphereLine(sphere: Sphere, line: Line3D): ReadonlySimpleVector3 | undefined {
        return intersection3dLineSphere(line.pointA, line.pointB, sphere.center, sphere.radius);
    }

    /** Intersection of an axis-aligned box with the ray `start → end`. */
    public static minMaxLine(
        minMax: MinMax3D,
        start: ReadonlySimpleVector3,
        end: ReadonlySimpleVector3,
    ): ReadonlySimpleVector3 | undefined {
        return intersection3dLineMinMax(start, end, minMax);
    }

    /** Intersection of a cylinder with the ray `start → end`. */
    public static cylinderLine(
        cylinder: Cylinder,
        start: ReadonlySimpleVector3,
        end: ReadonlySimpleVector3,
    ): ReadonlySimpleVector3 | undefined {
        return intersection3dLineCylinder(cylinder.position, cylinder.radius, cylinder.height, start, end);
    }
}

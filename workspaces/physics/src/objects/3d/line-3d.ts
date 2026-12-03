import { Vector3 } from "@g43/math";
import type { MinMax3D, ReadonlySimpleVector3 } from "@g43/types";
import { collision3dLineSphere } from "../../collisions-3d.ts";
import { pointLine3dDistance } from "../../distances-3d.ts";
import { IntersectionTable3d } from "../../intersection-table-3d.ts";
import type { Cylinder } from "./cylinder.ts";
import type { DistanceAble3D } from "./object-3d.ts";
import type { Sphere } from "./sphere.ts";

/**
 * 3D line segment.
 *
 * @see https://github.com/mrdoob/three.js/blob/dev/src/math/Line3.js
 */
export class Line3D implements DistanceAble3D<"point"> {
    /** First point. */
    public readonly pointA: ReadonlySimpleVector3;
    /** Second point. */
    public readonly pointB: ReadonlySimpleVector3;
    /** Collision tests with other shapes, keyed by the shape type. */
    public readonly collideWith = {
        cylinder: (cylinder: Cylinder): boolean => this.isOnSegment(this.intersectionWith.cylinder(cylinder)),
        point: (point: ReadonlySimpleVector3, tolerance = 0.00001): boolean => this.distanceTo.point(point) < tolerance,
        sphere: (sphere: Sphere): boolean =>
            collision3dLineSphere(
                this.pointA.x,
                this.pointA.y,
                this.pointA.z,
                this.pointB.x,
                this.pointB.y,
                this.pointB.z,
                sphere.center.x,
                sphere.center.y,
                sphere.center.z,
                sphere.radius,
            ),
        // The segment collides when the ray `pointA → pointB` hits the box before reaching `pointB`
        // (previously the box size was computed as `max + min`).
        minMax: (minMax: MinMax3D): boolean => this.isOnSegment(this.intersectionWith.minMax(minMax)),
    };

    /** Intersection computations with other shapes, keyed by the shape type. */
    public readonly intersectionWith = {
        cylinder: (cylinder: Cylinder): ReadonlySimpleVector3 | undefined =>
            IntersectionTable3d.cylinderLine(cylinder, this.pointA, this.pointB),
        sphere: (sphere: Sphere): ReadonlySimpleVector3 | undefined => IntersectionTable3d.sphereLine(sphere, this),
        minMax: (minMax: MinMax3D): ReadonlySimpleVector3 | undefined =>
            IntersectionTable3d.minMaxLine(minMax, this.pointA, this.pointB),
    };

    /** Distance computations to other shapes, keyed by the shape type. */
    public readonly distanceTo = {
        point: (point: ReadonlySimpleVector3): number =>
            pointLine3dDistance(
                this.pointA.x,
                this.pointA.y,
                this.pointA.z,
                this.pointB.x,
                this.pointB.y,
                this.pointB.z,
                point.x,
                point.y,
                point.z,
            ),
    };

    /** Creates the smallest instance containing all points. */
    public static fromPoints(aX: number, aY: number, aZ: number, bX: number, bY: number, bZ: number): Line3D {
        return new Line3D(
            {
                x: aX,
                y: aY,
                z: aZ,
            },
            {
                x: bX,
                y: bY,
                z: bZ,
            },
        );
    }
    /** Creates a new `Line3D`. */
    public constructor(
        pointA: ReadonlySimpleVector3,
        pointB: ReadonlySimpleVector3,
    ) {
        this.pointA = pointA;
        this.pointB = pointB;
    }

    /** Whether a point found on the ray `pointA → pointB` lies on this segment. */
    private isOnSegment(point: ReadonlySimpleVector3 | undefined): boolean {
        return !!point && Vector3.distSqrt(this.pointA, point) <= this.lengthSQ;
    }

    /** Vector from the center to the first point. */
    public get vectorToPointA(): Vector3 {
        return Vector3.sub(this.pointA, this.pointB);
    }

    /** Vector from the center to the second point. */
    public get vectorToPointB(): Vector3 {
        return Vector3.sub(this.pointB, this.pointA);
    }

    /** Number of items. */
    public get length(): number {
        return Vector3.dist(this.pointA, this.pointB);
    }

    /** Squared length. */
    public get lengthSQ(): number {
        return Vector3.distSqrt(this.pointA, this.pointB);
    }

    /** Returns the center point. */
    public getCenter(): ReadonlySimpleVector3 {
        return {
            x: (this.pointA.x + this.pointB.x) / 2,
            y: (this.pointA.y + this.pointB.y) / 2,
            z: (this.pointA.z + this.pointB.z) / 2,
        };
    }

    /** Radius of the bounding sphere. */
    public get boundingRadius(): number {
        return this.length / 2;
    }

    /** Whether both objects are equal. */
    public equals(line: any): boolean {
        if (!line) {
            return false;
        }

        if (!(line instanceof Line3D)) {
            return false;
        }

        return Vector3.equals(line.pointA, this.pointA) && Vector3.equals(line.pointB, this.pointB);
    }

    /** Converts to a min/max (bounding box) representation. */
    public toMinMax(): MinMax3D {
        return {
            min: Vector3.min(this.pointA, this.pointB),
            max: Vector3.max(this.pointA, this.pointB),
        };
    }
}

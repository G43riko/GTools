import { Vector3 } from "@g43/math";
import type { ReadonlySimpleVector3 } from "@g43/types";
import type { Triangle3D } from "./triangle-3d.ts";

/**
 * Infinite plane given by its normal and distance from the origin.
 *
 * @see https://github.com/BennyQBD/3DEngineCpp/blob/master/src/physics/plane.h
 * @see https://github.com/mrdoob/three.js/blob/dev/src/math/Plane.js
 * @see https://github.com/G43riko/JavaUtils/blob/master/GLib2/src/main/java/org/physics/shapes/types/threeDimensional/plane/Plane.java
 */
export class Plane3D {
    /**
     * Creates a plane from its normal and distance from the origin.
     *
     * @param normal - The "up" direction from the plane's surface.
     * @param distance - The distance to the plane from the world origin along the normal
     */
    public static fromNormalAndDistance(normal: ReadonlySimpleVector3, distance: number): Plane3D {
        const unitNormal = Vector3.normalize(normal, new Vector3());

        return new Plane3D(unitNormal, Vector3.mulNum(unitNormal, distance));
    }

    /** Creates the smallest instance containing all points. */
    public static fromPoints(
        pointA: ReadonlySimpleVector3,
        pointB: ReadonlySimpleVector3,
        pointC: ReadonlySimpleVector3,
    ): Plane3D {
        return new Plane3D(
            Vector3.sub(pointA, pointB).cross(Vector3.sub(pointC, pointB)),
            pointA,
        );
    }

    /** Creates an instance from triangle. */
    public static fromTriangle(triangle: Triangle3D): Plane3D {
        return Plane3D.fromPointAndNormal(triangle.pointA, triangle.getNormal());
    }

    /** Creates an instance from point and normal. */
    public static fromPointAndNormal(point: ReadonlySimpleVector3, normal: ReadonlySimpleVector3): Plane3D {
        return new Plane3D(normal, point);
    }

    /** Normal vector. */
    public readonly normal: ReadonlySimpleVector3;

    /** Depth. */
    public readonly d: number;
    /** Point. */
    public readonly point: ReadonlySimpleVector3;

    /** Creates a new `Plane3D`. */
    public constructor(
        normal: ReadonlySimpleVector3,
        point: ReadonlySimpleVector3,
    ) {
        this.point = point;
        // normalize into a new vector, so the caller's vector is not mutated
        this.normal = Vector3.normalize(normal, new Vector3());
        this.d = -Vector3.mul(this.normal, this.point, Vector3.TMP).sum;
    }

    /**
     * Check plane is facing to point
     *
     * @param point - point to check
     */
    public isFacingTo(point: ReadonlySimpleVector3): boolean {
        return this.signedDistanceTo(point) > 0;
    }

    /**
     * Signed distance of `point` from the plane (positive on the side the normal points to).
     *
     * @param point - Point to measure.
     */
    public signedDistanceTo(point: ReadonlySimpleVector3): number {
        const n = this.normal;

        return n.x * point.x + n.y * point.y + n.z * point.z + this.d;
    }
}

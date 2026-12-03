import { Vector3 } from "@g43/math";
import type { MinMax3D, ReadonlySimpleVector3 } from "@g43/types";
import type { Object3D } from "./object-3d.ts";
import { Plane3D } from "./plane-3d.ts";

/**
 * 3D triangle.
 *
 * @see https://github.com/mrdoob/three.js/blob/dev/src/math/Triangle.js
 */
export class Triangle3D implements Object3D {
    /** First point. */
    public readonly pointA: ReadonlySimpleVector3;
    /** Second point. */
    public readonly pointB: ReadonlySimpleVector3;
    /** Point c. */
    public readonly pointC: ReadonlySimpleVector3;
    /** Area of the triangle `v1, v2, v3`. */
    public static area(v1: ReadonlySimpleVector3, v2: ReadonlySimpleVector3, v3: ReadonlySimpleVector3): number {
        const v1v2 = { x: v2.x - v1.x, y: v2.y - v1.y, z: v2.z - v1.z };
        const v1v3 = { x: v3.x - v1.x, y: v3.y - v1.y, z: v3.z - v1.z };

        const crossX = v1v2.y * v1v3.z - v1v2.z * v1v3.y;
        const crossY = v1v2.z * v1v3.x - v1v2.x * v1v3.z;
        const crossZ = v1v2.x * v1v3.y - v1v2.y * v1v3.x;

        const magnitude = Math.sqrt(crossX * crossX + crossY * crossY + crossZ * crossZ);
        const area = magnitude / 2;

        return area;
    }

    /** Creates a new `Triangle3D`. */
    public constructor(
        pointA: ReadonlySimpleVector3,
        pointB: ReadonlySimpleVector3,
        pointC: ReadonlySimpleVector3,
    ) {
        this.pointA = pointA;
        this.pointB = pointB;
        this.pointC = pointC;
    }

    /** Returns the normal. */
    public getNormal(): ReadonlySimpleVector3 {
        const AB = Vector3.sub(this.pointA, this.pointB);
        const AC = Vector3.sub(this.pointA, this.pointC);

        return AB.cross(AC).normalize();
    }

    /** Returns the center point. */
    public getCenter(): ReadonlySimpleVector3 {
        return {
            x: (this.pointA.x + this.pointB.x + this.pointC.x) / 3,
            y: (this.pointA.y + this.pointB.y + this.pointC.y) / 3,
            z: (this.pointA.z + this.pointB.z + this.pointC.z) / 3,
        };
    }

    /** Whether both objects are equal. */
    public equals(triangle: any): boolean {
        if (!triangle) {
            return false;
        }

        if (!(triangle instanceof Triangle3D)) {
            return false;
        }

        return Vector3.equals(triangle.pointA, this.pointA) && Vector3.equals(triangle.pointB, this.pointB) &&
            Vector3.equals(triangle.pointC, this.pointC);
    }

    /** Area of the triangle `v1, v2, v3`. */
    public get area(): number {
        return Triangle3D.area(this.pointA, this.pointB, this.pointC);
    }

    /** Returns the plane the triangle lies in. */
    public getPlane(): Plane3D {
        return Plane3D.fromTriangle(this);
    }

    /**
     * Checks whether the triangle intersects (or touches) the axis-aligned box.
     *
     * Separating axis test with the 13 axes of Akenine-Möller (box normals, triangle normal, edge crosses).
     *
     * @see https://fileadmin.cs.lth.se/cs/Personal/Tomas_Akenine-Moller/code/tribox3.txt
     *
     * @example
     * ```ts
     * import { assertEquals } from "@std/assert";
     *
     * const triangle = new Triangle3D({ x: 0, y: 0, z: 0 }, { x: 4, y: 0, z: 0 }, { x: 0, y: 4, z: 0 });
     * assertEquals(triangle.collideWithMinMax({ min: { x: 1, y: 1, z: -1 }, max: { x: 2, y: 2, z: 1 } }), true);
     * assertEquals(triangle.collideWithMinMax({ min: { x: 3, y: 3, z: -1 }, max: { x: 4, y: 4, z: 1 } }), false);
     * ```
     */
    public collideWithMinMax(minMax: MinMax3D): boolean {
        // box center and half sizes
        const cx = (minMax.min.x + minMax.max.x) / 2;
        const cy = (minMax.min.y + minMax.max.y) / 2;
        const cz = (minMax.min.z + minMax.max.z) / 2;
        const hx = (minMax.max.x - minMax.min.x) / 2;
        const hy = (minMax.max.y - minMax.min.y) / 2;
        const hz = (minMax.max.z - minMax.min.z) / 2;

        // triangle relative to the box center
        const v0x = this.pointA.x - cx, v0y = this.pointA.y - cy, v0z = this.pointA.z - cz;
        const v1x = this.pointB.x - cx, v1y = this.pointB.y - cy, v1z = this.pointB.z - cz;
        const v2x = this.pointC.x - cx, v2y = this.pointC.y - cy, v2z = this.pointC.z - cz;

        // 1) box normals (AABB of the triangle vs. the box)
        if (
            Math.min(v0x, v1x, v2x) > hx || Math.max(v0x, v1x, v2x) < -hx ||
            Math.min(v0y, v1y, v2y) > hy || Math.max(v0y, v1y, v2y) < -hy ||
            Math.min(v0z, v1z, v2z) > hz || Math.max(v0z, v1z, v2z) < -hz
        ) {
            return false;
        }

        const edges = [
            [v1x - v0x, v1y - v0y, v1z - v0z],
            [v2x - v1x, v2y - v1y, v2z - v1z],
            [v0x - v2x, v0y - v2y, v0z - v2z],
        ];

        // 2) the 9 axes `boxAxis × edge`
        const separatedOn = (ax: number, ay: number, az: number): boolean => {
            const p0 = ax * v0x + ay * v0y + az * v0z;
            const p1 = ax * v1x + ay * v1y + az * v1z;
            const p2 = ax * v2x + ay * v2y + az * v2z;
            const r = hx * Math.abs(ax) + hy * Math.abs(ay) + hz * Math.abs(az);

            return Math.min(p0, p1, p2) > r || Math.max(p0, p1, p2) < -r;
        };
        for (const [ex, ey, ez] of edges) {
            if (
                separatedOn(0, -ez, ey) || // X × edge
                separatedOn(ez, 0, -ex) || // Y × edge
                separatedOn(-ey, ex, 0) // Z × edge
            ) {
                return false;
            }
        }

        // 3) triangle normal
        const [e0x, e0y, e0z] = edges[0];
        const [e1x, e1y, e1z] = edges[1];

        return !separatedOn(e0y * e1z - e0z * e1y, e0z * e1x - e0x * e1z, e0x * e1y - e0y * e1x);
    }

    /** Converts to a min/max (bounding box) representation. */
    public toMinMax(): MinMax3D {
        return {
            min: {
                x: Math.min(this.pointA.x, this.pointB.x, this.pointC.x),
                y: Math.min(this.pointA.y, this.pointB.y, this.pointC.y),
                z: Math.min(this.pointA.z, this.pointB.z, this.pointC.z),
            },
            max: {
                x: Math.max(this.pointA.x, this.pointB.x, this.pointC.x),
                y: Math.max(this.pointA.y, this.pointB.y, this.pointC.y),
                z: Math.max(this.pointA.z, this.pointB.z, this.pointC.z),
            },
        };
    }
}

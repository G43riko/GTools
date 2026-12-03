import type { ReadonlySimpleVector3, SimpleVector3 } from "@g43/types";

/**
 * Mutable bounding sphere.
 *
 * @see Sphere
 *
 * @example
 * ```ts
 * import { assert } from "@std/assert";
 *
 * const sphere = BoundingSphere.fromPoints([{ x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }]);
 * assert(sphere.containsPoint({ x: 1, y: 0.5, z: 0 }));
 * ```
 */
export class BoundingSphere {
    /** Center point. */
    public readonly center: SimpleVector3;
    /** Radius. */
    public radius: number;

    /**
     * Creates a new {@link BoundingSphere}.
     *
     * @param center - Center of the sphere.
     * @param radius - Radius of the sphere.
     */
    public constructor(
        center: SimpleVector3,
        radius: number,
    ) {
        this.center = center;
        this.radius = radius;
    }

    /**
     * Sphere around the bounding box center containing all points (not necessarily the minimal one).
     *
     * @param points - Points to enclose (at least one).
     * @returns New bounding sphere.
     * @throws Error for an empty list.
     */
    public static fromPoints(points: readonly ReadonlySimpleVector3[]): BoundingSphere {
        if (points.length === 0) {
            throw new Error("At least one point is required");
        }
        let minX = Infinity;
        let minY = Infinity;
        let minZ = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        let maxZ = -Infinity;
        for (const point of points) {
            minX = Math.min(minX, point.x);
            minY = Math.min(minY, point.y);
            minZ = Math.min(minZ, point.z);
            maxX = Math.max(maxX, point.x);
            maxY = Math.max(maxY, point.y);
            maxZ = Math.max(maxZ, point.z);
        }
        const center = { x: (minX + maxX) / 2, y: (minY + maxY) / 2, z: (minZ + maxZ) / 2 };
        let radiusSqr = 0;
        for (const point of points) {
            const dx = point.x - center.x;
            const dy = point.y - center.y;
            const dz = point.z - center.z;
            radiusSqr = Math.max(radiusSqr, dx * dx + dy * dy + dz * dz);
        }

        // `sqrt(r²)²` can round below `r²`, which would leave the farthest point just outside
        return new BoundingSphere(center, Math.sqrt(radiusSqr) * (1 + Number.EPSILON));
    }

    /**
     * Returns whether the point is inside or on the sphere.
     *
     * @returns Whether the point is inside or on the sphere.
     */
    public containsPoint(point: ReadonlySimpleVector3): boolean {
        const dx = point.x - this.center.x;
        const dy = point.y - this.center.y;
        const dz = point.z - this.center.z;

        return dx * dx + dy * dy + dz * dz <= this.radius * this.radius;
    }

    /**
     * Returns whether the spheres overlap or touch.
     *
     * @returns Whether the spheres overlap or touch.
     */
    public intersectsSphere(other: BoundingSphere): boolean {
        const dx = other.center.x - this.center.x;
        const dy = other.center.y - this.center.y;
        const dz = other.center.z - this.center.z;
        const radius = this.radius + other.radius;

        return dx * dx + dy * dy + dz * dz <= radius * radius;
    }

    /**
     * Grows the radius (the center is kept) so the point is inside.
     *
     * @returns This sphere.
     */
    public expandByPoint(point: ReadonlySimpleVector3): this {
        const dx = point.x - this.center.x;
        const dy = point.y - this.center.y;
        const dz = point.z - this.center.z;
        this.radius = Math.max(this.radius, Math.sqrt(dx * dx + dy * dy + dz * dz));

        return this;
    }
}

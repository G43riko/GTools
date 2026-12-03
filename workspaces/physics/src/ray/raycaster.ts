import { Vector3 } from "@g43/math";
import type { MinMax3D, ReadonlySimpleVector3, SimpleVector3 } from "@g43/types";
import { Ray3D } from "../objects/3d/ray-3d.ts";

/** Result of a {@link RayCaster} cast. */
export interface RayCasterHit {
    /** Intersection point. */
    readonly point: SimpleVector3;
    /** Distance from the origin of the ray. */
    readonly distance: number;
}

/**
 * Casts a ray against primitives and accepts only hits between `near` and `far` (similar to three.js `Raycaster`).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const caster = new RayCaster({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, 0, 10);
 * assertEquals(caster.castSphere({ x: 5, y: 0, z: 0 }, 1), { point: { x: 4, y: 0, z: 0 }, distance: 4 });
 * assertEquals(caster.castSphere({ x: 50, y: 0, z: 0 }, 1), undefined);
 * ```
 */
export class RayCaster {
    /** Minimal accepted distance of a hit. */
    public readonly near: number;
    /** Maximal accepted distance of a hit. */
    public readonly far: number;
    /** The cast ray (its direction is normalized). */
    public readonly ray: Ray3D;

    /**
     * Creates a new {@link RayCaster}.
     *
     * @param origin - Origin of the ray.
     * @param direction - Direction of the ray (it does not need to be normalized).
     * @param near - Minimal accepted distance of a hit.
     * @param far - Maximal accepted distance of a hit.
     */
    public constructor(
        origin: ReadonlySimpleVector3,
        direction: ReadonlySimpleVector3,
        near = 0,
        far = Infinity,
    ) {
        this.near = near;
        this.far = far;
        this.ray = new Ray3D(origin, Vector3.normalize(Vector3.fromVec(direction)));
    }

    /**
     * Casts the ray against an axis-aligned box.
     *
     * @param minMax - The box.
     * @returns The nearest hit within `near..far` or `undefined`.
     */
    public castMinMax(minMax: MinMax3D): RayCasterHit | undefined {
        return this.toHit(this.ray.getMinMaxIntersection(minMax));
    }

    /**
     * Casts the ray against a sphere.
     *
     * @param center - Center of the sphere.
     * @param radius - Radius of the sphere.
     * @returns The nearest hit within `near..far` or `undefined`.
     */
    public castSphere(center: ReadonlySimpleVector3, radius: number): RayCasterHit | undefined {
        return this.toHit(this.ray.getSphereIntersection(center, radius));
    }

    /** Converts this to hit. */
    private toHit(point: SimpleVector3 | undefined): RayCasterHit | undefined {
        if (!point) {
            return undefined;
        }
        const distance = Vector3.dist(this.ray.origin, point);
        if (distance < this.near || distance > this.far) {
            return undefined;
        }

        return { point, distance };
    }
}

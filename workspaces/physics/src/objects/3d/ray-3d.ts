import { Vector3 } from "@g43/math";
import type { MinMax3D, ReadonlySimpleVector3, SimpleVector3 } from "@g43/types";
import { intersection3dLineMinMax, intersection3dLineSphere } from "../../intersects-3d.ts";

export class Ray3D {
    public readonly origin: ReadonlySimpleVector3;
    public readonly direction: ReadonlySimpleVector3;
    public readonly length: number;
    public constructor(
        origin: ReadonlySimpleVector3,
        direction: ReadonlySimpleVector3,
        length: number = Infinity,
    ) {
        this.origin = origin;
        this.direction = direction;
        this.length = length;
    }

    public get end(): SimpleVector3 {
        return Vector3.fromVec(this.direction).mulNum(this.length).add(this.origin);
    }

    /** Point one unit along the ray (finite even for rays of infinite length). */
    private get unitEnd(): SimpleVector3 {
        return Vector3.sum(this.origin, this.direction);
    }

    /** Returns `point` when it is within {@link length} from the origin. */
    private limitToLength(point: ReadonlySimpleVector3 | undefined): SimpleVector3 | undefined {
        if (!point) {
            return undefined;
        }
        if (this.length !== Infinity && Vector3.dist(this.origin, point) > this.length * Vector3.size(this.direction)) {
            return undefined;
        }

        return { x: point.x, y: point.y, z: point.z };
    }

    /**
     * Nearest intersection with an axis-aligned box within the length of the ray.
     *
     * @param minMax - The box.
     * @returns The intersection point or `undefined`.
     */
    public getMinMaxIntersection(minMax: MinMax3D): undefined | SimpleVector3 {
        return this.limitToLength(intersection3dLineMinMax(this.origin, this.unitEnd, minMax));
    }

    /**
     * Nearest intersection with a sphere within the length of the ray.
     *
     * @param center - Center of the sphere.
     * @param radius - Radius of the sphere.
     * @returns The intersection point or `undefined`.
     */
    public getSphereIntersection(center: ReadonlySimpleVector3, radius: number): undefined | SimpleVector3 {
        return this.limitToLength(intersection3dLineSphere(this.origin, this.unitEnd, center, radius));
    }

    public static fromLine(start: ReadonlySimpleVector3, end: ReadonlySimpleVector3): Ray3D {
        const direction = Vector3.sub(end, start);
        const length = direction.length;

        return new Ray3D(start, Vector3.normalize(direction), length);
    }
}

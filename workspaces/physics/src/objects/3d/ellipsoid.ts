import { Vector3 } from "@g43/math";
import type { MinMax3D, ReadonlySimpleVector3 } from "@g43/types";
import type { VolumeAble3D } from "./object-3d.ts";

/** Ellipsoid given by its center and radii. */
export class Ellipsoid implements VolumeAble3D {
    /** Volume. */
    public get volume(): number {
        return Math.PI * 4 / 3 * this.radius.x * this.radius.y * this.radius.z;
    }
    /** Center point. */
    public readonly center: ReadonlySimpleVector3;
    /** Radius. */
    public readonly radius: ReadonlySimpleVector3;

    /** Creates a new `Ellipsoid`. */
    public constructor(
        center: ReadonlySimpleVector3,
        radius: ReadonlySimpleVector3,
    ) {
        this.center = center;
        this.radius = radius;
    }

    /** Returns the center point. */
    public getCenter(): ReadonlySimpleVector3 {
        return this.center;
    }

    /** Whether both objects are equal. */
    public equals(ellipsoid: any): boolean {
        if (!ellipsoid) {
            return false;
        }

        if (!(ellipsoid instanceof Ellipsoid)) {
            return false;
        }

        return Vector3.equals(ellipsoid.center, this.center) && Vector3.equals(ellipsoid.radius, this.radius);
    }

    /** Converts to a min/max (bounding box) representation. */
    public toMinMax(): MinMax3D {
        return {
            min: {
                x: this.center.x - this.radius.x,
                y: this.center.y - this.radius.y,
                z: this.center.z - this.radius.z,
            },
            max: {
                x: this.center.x + this.radius.x,
                y: this.center.y + this.radius.y,
                z: this.center.z + this.radius.z,
            },
        };
    }
}

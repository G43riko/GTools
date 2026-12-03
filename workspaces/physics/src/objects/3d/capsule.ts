import { Vector3 } from "@g43/math";
import type { MinMax3D, ReadonlySimpleVector3 } from "@g43/types";
import { CollisionTable3d } from "../../collision-table-3d.ts";
import type { VolumeAble3D } from "./object-3d.ts";
import { Cylinder } from "./cylinder.ts";
import { Sphere } from "./sphere.ts";

/** Capsule: a segment swept by a sphere. */
export class Capsule implements VolumeAble3D {
    /** Position (top-left corner). */
    public readonly position: ReadonlySimpleVector3;
    /** Radius. */
    public readonly radius: number;
    /** Height (size along y). */
    public readonly height: number;
    /** Creates an instance from cylinder. */
    public static fromCylinder(cylinder: Cylinder): Capsule {
        return new Capsule(cylinder.position, cylinder.radius, cylinder.height);
    }

    /** Collision tests with other shapes, keyed by the shape type. */
    public readonly collideWith = {
        point: (point: ReadonlySimpleVector3): boolean => CollisionTable3d.pointCapsule(point, this),
    };

    /** Volume. */
    public get volume(): number {
        // cylindrical middle part + two half spheres
        return Cylinder.getVolume(this.height - this.radius * 2, this.radius) + Sphere.getVolume(this.radius);
    }

    /**
     * Creates a new {@link Capsule}.
     *
     * @param position - Lowest point of the capsule (bottom of the bottom hemisphere).
     * @param radius - Radius of the hemispheres and of the cylindrical part.
     * @param height - Total height, from the bottom of the bottom hemisphere to the top of the top hemisphere.
     */
    public constructor(
        position: ReadonlySimpleVector3,
        radius: number,
        height: number,
    ) {
        this.position = position;
        this.radius = radius;
        this.height = height;
    }
    /** Whether both objects are equal. */
    public equals(capsule: any): boolean {
        if (!capsule) {
            return false;
        }

        if (!(capsule instanceof Capsule)) {
            return false;
        }

        return this.height === capsule.height && this.radius === capsule.radius &&
            Vector3.equals(this.position, capsule.position);
    }

    /** Returns the center point. */
    public getCenter(): ReadonlySimpleVector3 {
        return {
            x: this.position.x,
            y: this.position.y + this.height / 2,
            z: this.position.z,
        };
    }

    /** Converts to a min/max (bounding box) representation. */
    public toMinMax(): MinMax3D {
        return {
            min: {
                x: this.position.x - this.radius,
                y: this.position.y,
                z: this.position.z - this.radius,
            },
            max: {
                x: this.position.x + this.radius,
                y: this.position.y + this.height,
                z: this.position.z + this.radius,
            },
        };
    }
}

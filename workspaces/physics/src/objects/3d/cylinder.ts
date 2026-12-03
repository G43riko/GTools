import { Vector3 } from "@g43/math";
import type { MinMax3D, ReadonlySimpleVector3 } from "@g43/types";
import { CollisionTable3d } from "../../collision-table-3d.ts";
import { IntersectionTable3d } from "../../intersection-table-3d.ts";
import type { Capsule } from "./capsule.ts";
import type { Line3D } from "./line-3d.ts";
import type { CollideAble3D, VolumeAble3D } from "./object-3d.ts";
import type { Sphere } from "./sphere.ts";

/** Upright (Y axis) cylinder given by its bottom center, radius and height. */
export class Cylinder implements VolumeAble3D, CollideAble3D<"minMax" | "cylinder" | "point" | "sphere"> {
    /** Collision tests with other shapes, keyed by the shape type. */
    public readonly collideWith = {
        cylinder: (cylinder: Cylinder): boolean => CollisionTable3d.cylinderCylinder(this, cylinder),
        point: (point: ReadonlySimpleVector3): boolean => CollisionTable3d.cylinderPoint(this, point),
        sphere: (sphere: Sphere): boolean => CollisionTable3d.sphereCylinder(sphere, this),
        minMax: (minMax: MinMax3D): boolean => CollisionTable3d.cylinderMinMax(this, minMax),
    };

    /** Creates an instance from capsule. */
    public static fromCapsule(capsule: Capsule): Cylinder {
        return new Cylinder(capsule.position, capsule.radius, capsule.height);
    }

    /** Intersection computations with other shapes, keyed by the shape type. */
    public readonly intersectionWith = {
        line: (line: Line3D): ReadonlySimpleVector3 | undefined =>
            IntersectionTable3d.cylinderLine(this, line.pointA, line.pointB),
    };
    /** Position (top-left corner). */
    public readonly position: ReadonlySimpleVector3;
    /** Radius. */
    public readonly radius: number;
    /** Height (size along y). */
    public readonly height: number;

    /**
     * Creates a new {@link Cylinder}.
     *
     * @param position - bottom center of cylinder
     * @param radius - radius of cylinder
     * @param height - height of cylinder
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
    public equals(cylinder: any): boolean {
        if (!cylinder) {
            return false;
        }

        if (!(cylinder instanceof Cylinder)) {
            return false;
        }

        return this.height === cylinder.height && this.radius === cylinder.radius &&
            Vector3.equals(this.position, cylinder.position);
    }

    /** Returns the center point. */
    public getCenter(): ReadonlySimpleVector3 {
        return {
            x: this.position.x,
            y: this.position.y + this.height / 2,
            z: this.position.z,
        };
    }

    /** Returns the volume. */
    public static getVolume(height: number, radius: number): number {
        return Math.PI * radius * radius * height;
    }

    /** Volume. */
    public get volume(): number {
        return Cylinder.getVolume(this.height, this.radius);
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

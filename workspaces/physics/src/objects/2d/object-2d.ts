import type { MinMax2D, ReadonlySimpleVector2 } from "@g43/types";
import type { Cylinder } from "../3d/cylinder.ts";
import type { Circle } from "./circle.ts";
import type { Ray2D, RayCast2D } from "./ray-2d.ts";

/** Base of 2D physics objects. */
export interface Object2D {
    /** Moment of inertia. */
    readonly momentOfInertia: number;
    /** Radius of the bounding sphere. */
    readonly boundingRadius: number;

    /** Casts the ray against the object and stores hits in `result`. */
    rayCast?(ray: Ray2D, result: RayCast2D): void;

    /** Converts to a min/max (bounding box) representation. */
    toMinMax(): MinMax2D;
}

/** 2D object with a mass. */
export interface MassAble2D extends Object2D {
    /** Area. */
    readonly area: number;
    /** Perimeter. */
    readonly circuit: number;
}

/** 2D object that can collide. */
export interface CollideAble2D extends Object2D {
    /** Collision test with point. */
    collideWithPoint(point: ReadonlySimpleVector2): boolean;

    /** Collision test with circle. */
    collideWithCircle(circle: Circle): boolean;

    /** Collision test with min max. */
    collideWithMinMax(minMax: MinMax2D): boolean;

    /** Collision test with cylinder. */
    collideWithCylinder(cylinder: Cylinder): boolean;
}

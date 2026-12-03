import type { MinMax3D, ReadonlySimpleVector3 } from "@g43/types";
import type { Cylinder } from "./cylinder.ts";
import type { Ellipsoid } from "./ellipsoid.ts";
import type { Line3D } from "./line-3d.ts";
import type { Plane3D } from "./plane-3d.ts";
import type { Ray3D } from "./ray-3d.ts";
import type { Sphere } from "./sphere.ts";
import type { Triangle3D } from "./triangle-3d.ts";

/** Base of 3D physics objects. */
export interface Object3D {
    /** Converts to a min/max (bounding box) representation. */
    toMinMax(): MinMax3D;

    /** Whether both objects are equal. */
    equals(object: any): boolean;

    /** Returns the center point. */
    getCenter(): ReadonlySimpleVector3;
}

/** One operation (e.g. collision test) implemented for every 3D shape. */
export interface GPhysics<T> {
    /** Operation with a cylinder. */
    cylinder(cylinder: Cylinder): T;

    /** Operation with an ellipsoid. */
    ellipsoid(ellipsoid: Ellipsoid): T;

    /** Operation with a triangle. */
    triangle(triangle: Triangle3D): T;

    /** Operation with a line segment. */
    line(line: Line3D): T;

    /** Operation with a plane. */
    plane(plane: Plane3D): T;

    /** Operation with a ray. */
    ray(ray: Ray3D): T;

    /** Operation with a point. */
    point(point: ReadonlySimpleVector3): T;

    /** Operation with a box. */
    box(box: ReadonlySimpleVector3): T;

    /** Operation with a sphere. */
    sphere(sphere: Sphere): T;

    /** Operation with a min/max box. */
    minMax(minMax: MinMax3D): T;
}

/** 3D object supporting collision tests with the shapes `T`. */
export interface CollideAble3D<T extends keyof GPhysics<boolean>> extends Object3D {
    /** Collision tests with other shapes, keyed by the shape type. */
    readonly collideWith: Pick<GPhysics<boolean>, T>;
}

/** 3D object supporting distance computations to the shapes `T`. */
export interface DistanceAble3D<T extends keyof GPhysics<number>> extends Object3D {
    /** Distance computations to other shapes, keyed by the shape type. */
    readonly distanceTo: Pick<GPhysics<number>, T>;
}

/** 3D object supporting intersection computations with the shapes `T`. */
export interface IntersectAble3D<T extends keyof GPhysics<ReadonlySimpleVector3>> extends Object3D {
    /** Intersection computations with other shapes, keyed by the shape type. */
    readonly intersectionWith: Pick<GPhysics<ReadonlySimpleVector3>, T>;
}

/** 3D object with a volume. */
export interface VolumeAble3D extends Object3D {
    /** Volume. */
    readonly volume: number;
}

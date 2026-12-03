/** Common API of axis aligned bounding boxes. */
export interface AABB<Aabb, Vec, MinMax> {
    /** Grows by the same amount in every direction. */
    expandByScalar(distance: number): void;

    /** Grows by a vector in every direction. */
    expandByVector(vec: Vec): void;

    /** Grows to contain the point. */
    expandByPoint(point: Vec): void;

    /** Grows to contain another bounding box. */
    expandByAABB(other: Aabb): void;

    /** Moves by the same amount along every axis. */
    moveByScalar(distance: number): void;

    /** Returns the center point. */
    getCenter(): Vec;

    /** Returns the size. */
    getSize(): Vec;

    /** Returns the volume. */
    getVolume(): number;

    /** Moves by a vector. */
    moveByVector(vec: Vec): void;

    /** Returns the bounding box. */
    getMinMax(): MinMax;

    /** Returns the position. */
    getPosition(): Vec;

    /** Moves the object so its center is at the given point. */
    moveCenterTo(center: Vec): void;
}

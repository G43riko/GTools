/** Plain 4D vector. */
export interface SimpleVector4 {
    /** X coordinate. */
    x: number;
    /** Y coordinate. */
    y: number;
    /** Z coordinate. */
    z: number;
    /** W component (width for rectangles). */
    w: number;
}

/** Read only {@link SimpleVector4}. */
export type ReadonlySimpleVector4 = Readonly<SimpleVector4>;

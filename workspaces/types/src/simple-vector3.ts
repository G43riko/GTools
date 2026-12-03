/** Plain 3D vector. */
export interface SimpleVector3 {
    /** X coordinate. */
    x: number;
    /** Y coordinate. */
    y: number;
    /** Z coordinate. */
    z: number;
}

/** Read only {@link SimpleVector3}. */
export type ReadonlySimpleVector3 = Readonly<SimpleVector3>;

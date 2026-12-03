import type { ReadonlySimpleVector3, SimpleVector3 } from "./simple-vector3.ts";

/** 3D box given by position and size. */
export interface PosSize3D {
    /** Position (top-left corner). */
    readonly position: SimpleVector3;
    /** Size. */
    readonly size: SimpleVector3;
}

/** Read only {@link PosSize3D}. */
export interface ReadonlyPosSize3D {
    /** Position (top-left corner). */
    readonly position: ReadonlySimpleVector3;
    /** Size. */
    readonly size: ReadonlySimpleVector3;
}

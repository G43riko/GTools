import type { ReadonlySimpleVector3, SimpleVector3 } from "./simple-vector3.ts";

/** Box given by `x`, `y`, `z`, `w`, `h` and `d`. */
export interface XYZWHD extends SimpleVector3 {
    /** W component (width for rectangles). */
    w: number;
    /** Height. */
    h: number;
    /** Depth. */
    d: number;
}

/** Read only {@link XYZWHD}. */
export interface ReadonlyXYZWHD extends ReadonlySimpleVector3 {
    /** W component (width for rectangles). */
    readonly w: number;
    /** Height. */
    readonly h: number;
    /** Depth. */
    readonly d: number;
}

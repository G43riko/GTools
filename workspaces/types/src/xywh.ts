import type { ReadonlySimpleVector2, SimpleVector2 } from "./simple-vector2.ts";

/** Rectangle given by `x`, `y`, `w` and `h`. */
export interface XYWH extends SimpleVector2 {
    /** W component (width for rectangles). */
    w: number;
    /** Height. */
    h: number;
}

/** Read only {@link XYWH}. */
export interface ReadonlyXYWH extends ReadonlySimpleVector2 {
    /** W component (width for rectangles). */
    readonly w: number;
    /** Height. */
    readonly h: number;
}

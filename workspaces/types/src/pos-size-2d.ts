import type { ReadonlySimpleVector2, SimpleVector2 } from "./simple-vector2.ts";

/** 2D box given by position and size. */
export interface PosSize2D {
    /** Position (top-left corner). */
    readonly position: SimpleVector2;
    /** Size. */
    readonly size: SimpleVector2;
}

/** Read only {@link PosSize2D}. */
export interface ReadonlyPosSize2D {
    /** Position (top-left corner). */
    readonly position: ReadonlySimpleVector2;
    /** Size. */
    readonly size: ReadonlySimpleVector2;
}

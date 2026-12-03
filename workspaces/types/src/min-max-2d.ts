import type { ReadonlySimpleVector2, SimpleVector2 } from "./simple-vector2.ts";

/** 2D bounding box given by flat coordinates. */
export interface MinMaxFlat2D {
    /** Min x. */
    minX: number;
    /** Min y. */
    minY: number;
    /** Max x. */
    maxX: number;
    /** Max y. */
    maxY: number;
}

/** Read only {@link MinMaxFlat2D}. */
export type ReadonlyMinMaxFlat2D = Readonly<MinMaxFlat2D>;

/** 2D bounding box given by its minimal and maximal corner. */
export interface MinMax2D {
    /** Minimal corner. */
    min: SimpleVector2;
    /** Maximal corner. */
    max: SimpleVector2;
}

/** Read only {@link MinMax2D}. */
export interface ReadonlyMinMax2D {
    /** Minimal corner. */
    readonly min: ReadonlySimpleVector2;
    /** Maximal corner. */
    readonly max: ReadonlySimpleVector2;
}

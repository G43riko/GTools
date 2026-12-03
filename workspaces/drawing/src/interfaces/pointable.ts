import type { ReadonlySimpleVector2 } from "@g43/types";

/** Object defined by a list of points. */
export interface PointAble {
    /** Vertices. */
    points: readonly (ReadonlySimpleVector2 | [number, number])[];
}

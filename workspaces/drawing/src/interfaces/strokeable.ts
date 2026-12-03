import type { Color } from "@g43/tools";

/** Object with an outline. */
export interface StrokeAble {
    /** Stroke color. */
    strokeColor: string | Color;
    /** Stroke width. */
    strokeWidth: number;
    /** Stroke opacity (0..1). */
    strokeOpacity: number;

    /** Line dash. */
    lineDash?: number[];
    /** Line cap. */
    lineCap?: CanvasLineCap;
    /** Join type. */
    joinType?: CanvasLineJoin;
}

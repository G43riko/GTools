import type { FillAble } from "../interfaces/fillable.ts";
import type { PositionAble } from "../interfaces/positionable.ts";
import type { StrokeAble } from "../interfaces/strokeable.ts";
import type { DrawingObject } from "../drawing-object.ts";

/** Circle given by its center position and radius. */
export interface Circle extends DrawingObject, PositionAble, FillAble, StrokeAble {
    /** Radius. */
    radius: number;
    /** Inner radius (0 for a full disc). */
    innerRadius: number;
    /** Start angle in radians. */
    startAngle: number;
    /** End angle in radians. */
    endAngle: number;
}

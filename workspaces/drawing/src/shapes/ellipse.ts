import type { FillAble } from "../interfaces/fillable.ts";
import type { PositionAble } from "../interfaces/positionable.ts";
import type { ShadowAble } from "../interfaces/shadowable.ts";
import type { SizeAble } from "../interfaces/sizeAble.ts";
import type { StrokeAble } from "../interfaces/strokeable.ts";
import type { DrawingObject } from "../drawing-object.ts";

/** Ellipse properties without the position. */
export interface AbstractEllipse extends DrawingObject, SizeAble, FillAble, StrokeAble, ShadowAble {
    /** Rotation in radians. */
    rotation: number;
    /** Inner width. */
    innerWidth: number;
    /** Inner height. */
    innerHeight: number;
    /** Start angle in radians. */
    startAngle: number;
    /** End angle in radians. */
    endAngle: number;
}

/** Ellipse (arc) inscribed into the box given by position and size. */
export type Ellipse = AbstractEllipse & PositionAble;

import type { DrawingObject } from "../drawing-object.ts";
import type { FillAble } from "../interfaces/fillable.ts";
import type { PositionAble } from "../interfaces/positionable.ts";
import type { ShadowAble } from "../interfaces/shadowable.ts";
import type { SizeAble } from "../interfaces/sizeAble.ts";
import type { StrokeAble } from "../interfaces/strokeable.ts";

/** Rectangle properties without the position. */
export interface AbstractRectangle extends DrawingObject, SizeAble, FillAble, StrokeAble, ShadowAble {
    /** Rounded corners. */
    roundedCorners: number | [number, number, number, number] | { tr: number; tl: number; br: number; bl: number };
}

/** Axis aligned rectangle. */
export type Rectangle = PositionAble & AbstractRectangle;

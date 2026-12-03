import type { DrawingObject } from "../drawing-object.ts";
import type { FillAble } from "../interfaces/fillable.ts";
import type { PositionAble } from "../interfaces/positionable.ts";
import type { ShadowAble } from "../interfaces/shadowable.ts";
import type { StrokeAble } from "../interfaces/strokeable.ts";

/** Text drawn at a position. */
export interface Text extends DrawingObject, PositionAble, ShadowAble, FillAble, StrokeAble {
    /** Text content. */
    text: string;
    /** Vertical alignment. */
    verticalAlign: "top" | "middle" | "bottom";
    /** Horizontal alignment. */
    horizontalAlign: "left" | "center" | "right";
    /** Font family. */
    font: string;
    /** Weight. */
    weight: "normal" | "bold" | "bolder" | "lighter" | number;
    /** Font size in pixels. */
    fontSize: number | string;
}

import { Vector2 } from "@g43/math";
import type { ReadonlySimpleVector2 } from "@g43/types";
import type { Gradient } from "./gradient.ts";

/**
 * Gradient between the start circle (focal point) and the end circle (in percents of the shape bounding box),
 * like `CanvasRenderingContext2D.createRadialGradient`.
 */
export interface RadialGradient extends Gradient {
    /** Start center. */
    readonly startCenter: ReadonlySimpleVector2;
    /** Start radius. */
    readonly startRadius: number;
    /** End center. */
    readonly endCenter: ReadonlySimpleVector2;
    /** End radius. */
    readonly endRadius: number;
}

/** Radial gradient helpers. */
export const RadialGradient = {
    /** @returns Whether the gradient is radial. */
    isRadialGradient: (object: Gradient): object is RadialGradient => {
        const gradient = object as Partial<RadialGradient>;

        return Vector2.isVector(gradient.startCenter) && Vector2.isVector(gradient.endCenter) &&
            typeof gradient.startRadius === "number" && typeof gradient.endRadius === "number";
    },
};

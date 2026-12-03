import { Vector2 } from "@g43/math";
import type { ReadonlySimpleVector2 } from "@g43/types";
import type { Gradient } from "./gradient.ts";

/** Gradient along the line from `startPoint` to `endPoint` (in percents of the shape bounding box). */
export interface LinearGradient extends Gradient {
    /** Start point. */
    readonly startPoint: ReadonlySimpleVector2;
    /** End point. */
    readonly endPoint: ReadonlySimpleVector2;
}

/** Linear gradient helpers. */
export const LinearGradient = {
    /** @returns Whether the gradient is linear. */
    isLinearGradient: (object: Gradient): object is LinearGradient =>
        Vector2.isVector((object as Partial<LinearGradient>).startPoint) &&
        Vector2.isVector((object as Partial<LinearGradient>).endPoint),
};

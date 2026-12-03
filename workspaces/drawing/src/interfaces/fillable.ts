import type { Color } from "@g43/tools";
import type { Gradient } from "../gradiants/gradient.ts";

/** Object with a fill. */
export interface FillAble {
    /** Fill color. */
    fillColor: Color | string | Gradient;
    /** Fill opacity (0..1). */
    fillOpacity: number;

    /** Fill image. */
    fillImage?: HTMLImageElement;
}

import type { Color } from "@g43/tools";

/** Color stops shared by all gradients. */
export interface Gradient {
    /** Stops ordered by `value` (an offset like `"0%"`, `"50%"` or `"1"`). */
    steps: { value: string; color: string | Color }[];
}

/** Gradient helpers. */
export const Gradient = {
    /** @returns Whether the object has gradient stops. */
    isGradient: (object: unknown): object is Gradient =>
        typeof object === "object" && object !== null && Array.isArray((object as Gradient).steps),
};

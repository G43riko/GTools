import type { ReadonlySimpleVector2 } from "@g43/types";
import { Curve } from "./curve.ts";

/** Base class of 2D curves. */
export abstract class Curve2D extends Curve<ReadonlySimpleVector2> {
    /** Distance between two points. */
    protected distance(a: ReadonlySimpleVector2, b: ReadonlySimpleVector2): number {
        const dx = b.x - a.x;
        const dy = b.y - a.y;

        return Math.sqrt(dx * dx + dy * dy);
    }

    /** Linear interpolation of two points. */
    protected lerp(vec1: ReadonlySimpleVector2, vec2: ReadonlySimpleVector2, value: number): ReadonlySimpleVector2 {
        const dirX = vec2.x - vec1.x;
        const dirY = vec2.y - vec1.y;

        return {
            x: dirX * value + vec1.x,
            y: dirY * value + vec1.y,
        };
    }
}

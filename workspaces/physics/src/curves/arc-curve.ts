import type { ReadonlySimpleVector2 } from "@g43/types";

const PI2 = Math.PI * 2;

/**
 * Elliptical arc (same parameters as `CanvasRenderingContext2D.ellipse`).
 *
 * @see https://github.com/mrdoob/three.js/blob/dev/src/extras/curves/EllipseCurve.js
 *
 * @example
 * ```ts
 * import { assertAlmostEquals } from "@std/assert";
 *
 * const arc = new ArcCurve(0, 0, 2, 2, 0, Math.PI);
 * assertAlmostEquals(arc.getPoint(0.5).y, 2);
 * ```
 */
export class ArcCurve {
    /** X coordinate. */
    public readonly x: number;
    /** Y coordinate. */
    public readonly y: number;
    /** Radius x. */
    public readonly radiusX: number;
    /** Radius y. */
    public readonly radiusY: number;
    /** Start angle in radians. */
    public readonly startAngle: number;
    /** End angle in radians. */
    public readonly endAngle: number;
    /** Whether the arc goes clockwise. */
    public readonly clockwise: boolean;
    /** Rotation in radians. */
    public readonly rotation: number;
    /** Creates a new `ArcCurve`. */
    public constructor(
        x = 0,
        y = 0,
        radiusX = 1,
        radiusY = 1,
        startAngle = 0,
        endAngle = PI2,
        clockwise = false,
        rotation = 0,
    ) {
        this.x = x;
        this.y = y;
        this.radiusX = radiusX;
        this.radiusY = radiusY;
        this.startAngle = startAngle;
        this.endAngle = endAngle;
        this.clockwise = clockwise;
        this.rotation = rotation;
    }

    /**
     * Returns the point at parameter `t`.
     *
     * @param t - Parameter in `0..1` (from `startAngle` to `endAngle`).
     * @returns Point on the arc.
     */
    public getPoint(t: number): ReadonlySimpleVector2 {
        let deltaAngle = this.endAngle - this.startAngle;
        const samePoints = Math.abs(deltaAngle) < Number.EPSILON;

        // ensures that deltaAngle is 0 .. 2 PI
        while (deltaAngle < 0) {
            deltaAngle += PI2;
        }
        while (deltaAngle > PI2) {
            deltaAngle -= PI2;
        }
        if (deltaAngle < Number.EPSILON) {
            if (samePoints) {
                deltaAngle = 0;
            } else {
                deltaAngle = PI2;
            }
        }

        if (this.clockwise === true && !samePoints) {
            if (deltaAngle === PI2) {
                deltaAngle = -PI2;
            } else {
                deltaAngle -= PI2;
            }
        }

        const angle = this.startAngle + t * deltaAngle;
        let x = this.x + this.radiusX * Math.cos(angle);
        let y = this.y + this.radiusY * Math.sin(angle);

        if (this.rotation !== 0) {
            const cos = Math.cos(this.rotation);
            const sin = Math.sin(this.rotation);

            const tx = x - this.x;
            const ty = y - this.y;

            // Rotate the point about the center of the ellipse.
            x = tx * cos - ty * sin + this.x;
            y = tx * sin + ty * cos + this.y;
        }

        return { x, y };
    }
}

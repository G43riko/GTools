import type { MinMax3D, ReadonlySimpleVector3, SimpleVector3 } from "@g43/types";

/** Orthonormal axes of an {@link Obb3}: local X, Y and Z in world space. */
export type Obb3Axes = readonly [ReadonlySimpleVector3, ReadonlySimpleVector3, ReadonlySimpleVector3];

const WORLD_AXES: Obb3Axes = [{ x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: 1 }];
const EPSILON = 1e-9;

function dot(a: ReadonlySimpleVector3, b: ReadonlySimpleVector3): number {
    return a.x * b.x + a.y * b.y + a.z * b.z;
}

/**
 * Oriented bounding box: a box with a center, half sizes along its own axes and an arbitrary rotation.
 *
 * @see https://github.com/sketchpunk/FunWithWebGL2/blob/master/lesson_047/test.html
 * @see https://www.youtube.com/watch?v=KEl-o2VJA_Y
 * @see Real-Time Collision Detection (Christer Ericson), chapter 4.4
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const s = Math.SQRT1_2;
 * // unit cube rotated by 45° around Z
 * const rotated = new Obb3({ x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1 }, [
 *     { x: s, y: s, z: 0 },
 *     { x: -s, y: s, z: 0 },
 *     { x: 0, y: 0, z: 1 },
 * ]);
 * assertEquals(rotated.containsPoint({ x: 1.3, y: 0, z: 0 }), true);
 * assertEquals(rotated.containsPoint({ x: 1, y: 1, z: 0 }), false);
 * assertEquals(rotated.collideWithObb(Obb3.fromMinMax({ min: { x: 1.3, y: -0.1, z: -1 }, max: { x: 2, y: 0.1, z: 1 } })), true);
 * ```
 */
export class Obb3 {
    /** Center of the box. */
    public readonly center: ReadonlySimpleVector3;
    /** Half of the box size along each of its {@link axes}. */
    public readonly halfSize: ReadonlySimpleVector3;
    /** Orthonormal local axes in world space. */
    public readonly axes: Obb3Axes;

    /**
     * Creates an axis-aligned OBB from a min/max box.
     */
    public static fromMinMax(minMax: MinMax3D): Obb3 {
        return new Obb3(
            {
                x: (minMax.min.x + minMax.max.x) / 2,
                y: (minMax.min.y + minMax.max.y) / 2,
                z: (minMax.min.z + minMax.max.z) / 2,
            },
            {
                x: (minMax.max.x - minMax.min.x) / 2,
                y: (minMax.max.y - minMax.min.y) / 2,
                z: (minMax.max.z - minMax.min.z) / 2,
            },
        );
    }

    /**
     * Creates a new {@link Obb3}.
     *
     * @param center - Center of the box.
     * @param halfSize - Half sizes along the local axes.
     * @param axes - Orthonormal local axes (default: world axes).
     */
    public constructor(center: ReadonlySimpleVector3, halfSize: ReadonlySimpleVector3, axes: Obb3Axes = WORLD_AXES) {
        this.center = center;
        this.halfSize = halfSize;
        this.axes = axes;
    }

    /** Half size along the axis. */
    private halfSizeAt(index: number): number {
        return index === 0 ? this.halfSize.x : index === 1 ? this.halfSize.y : this.halfSize.z;
    }

    /** Returns `true` if the point is inside the box (bounds inclusive). */
    public containsPoint(point: ReadonlySimpleVector3): boolean {
        const d = { x: point.x - this.center.x, y: point.y - this.center.y, z: point.z - this.center.z };
        for (let i = 0; i < 3; i++) {
            if (Math.abs(dot(d, this.axes[i])) > this.halfSizeAt(i) + EPSILON) {
                return false;
            }
        }

        return true;
    }

    /** Returns the point of the box closest to `point` (the point itself when it is inside). */
    public closestPoint(point: ReadonlySimpleVector3, result: SimpleVector3 = { x: 0, y: 0, z: 0 }): SimpleVector3 {
        const d = { x: point.x - this.center.x, y: point.y - this.center.y, z: point.z - this.center.z };
        let x = this.center.x;
        let y = this.center.y;
        let z = this.center.z;
        for (let i = 0; i < 3; i++) {
            const axis = this.axes[i];
            const half = this.halfSizeAt(i);
            let distance = dot(d, axis);
            distance = distance > half ? half : distance < -half ? -half : distance;
            x += distance * axis.x;
            y += distance * axis.y;
            z += distance * axis.z;
        }
        result.x = x;
        result.y = y;
        result.z = z;

        return result;
    }

    /** Returns the 8 corners of the box. */
    public getCorners(): SimpleVector3[] {
        const corners: SimpleVector3[] = [];
        const [ax, ay, az] = this.axes;
        for (const sx of [-1, 1]) {
            for (const sy of [-1, 1]) {
                for (const sz of [-1, 1]) {
                    const hx = sx * this.halfSize.x;
                    const hy = sy * this.halfSize.y;
                    const hz = sz * this.halfSize.z;
                    corners.push({
                        x: this.center.x + ax.x * hx + ay.x * hy + az.x * hz,
                        y: this.center.y + ax.y * hx + ay.y * hy + az.y * hz,
                        z: this.center.z + ax.z * hx + ay.z * hy + az.z * hz,
                    });
                }
            }
        }

        return corners;
    }

    /** Returns the axis-aligned box enclosing this box. */
    public toMinMax(): MinMax3D {
        let ex = 0;
        let ey = 0;
        let ez = 0;
        for (let i = 0; i < 3; i++) {
            const axis = this.axes[i];
            const half = this.halfSizeAt(i);
            ex += Math.abs(axis.x) * half;
            ey += Math.abs(axis.y) * half;
            ez += Math.abs(axis.z) * half;
        }

        return {
            min: { x: this.center.x - ex, y: this.center.y - ey, z: this.center.z - ez },
            max: { x: this.center.x + ex, y: this.center.y + ey, z: this.center.z + ez },
        };
    }

    /**
     * Checks whether two oriented boxes intersect (or touch) using the separating axis theorem (15 axes).
     */
    public collideWithObb(other: Obb3): boolean {
        const a = this.axes;
        const b = other.axes;
        // rotation matrix expressing `other` in the frame of `this`
        const r: number[][] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
        const absR: number[][] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                r[i][j] = dot(a[i], b[j]);
                // epsilon counters arithmetic errors for (near) parallel edges
                absR[i][j] = Math.abs(r[i][j]) + EPSILON;
            }
        }

        const d = {
            x: other.center.x - this.center.x,
            y: other.center.y - this.center.y,
            z: other.center.z - this.center.z,
        };
        const t = [dot(d, a[0]), dot(d, a[1]), dot(d, a[2])];
        const ea = [this.halfSize.x, this.halfSize.y, this.halfSize.z];
        const eb = [other.halfSize.x, other.halfSize.y, other.halfSize.z];

        // axes of this box
        for (let i = 0; i < 3; i++) {
            const rb = eb[0] * absR[i][0] + eb[1] * absR[i][1] + eb[2] * absR[i][2];
            if (Math.abs(t[i]) > ea[i] + rb) {
                return false;
            }
        }

        // axes of the other box
        for (let j = 0; j < 3; j++) {
            const ra = ea[0] * absR[0][j] + ea[1] * absR[1][j] + ea[2] * absR[2][j];
            if (Math.abs(t[0] * r[0][j] + t[1] * r[1][j] + t[2] * r[2][j]) > ra + eb[j]) {
                return false;
            }
        }

        // cross products of the axes
        for (let i = 0; i < 3; i++) {
            const i1 = (i + 1) % 3;
            const i2 = (i + 2) % 3;
            for (let j = 0; j < 3; j++) {
                const j1 = (j + 1) % 3;
                const j2 = (j + 2) % 3;
                const ra = ea[i1] * absR[i2][j] + ea[i2] * absR[i1][j];
                const rb = eb[j1] * absR[i][j2] + eb[j2] * absR[i][j1];
                if (Math.abs(t[i2] * r[i1][j] - t[i1] * r[i2][j]) > ra + rb) {
                    return false;
                }
            }
        }

        return true;
    }
}

import type { SimpleVector2 } from "@g43/types";
import { SimpleVector } from "./simple-vector.ts";

/**
 * 3×3 matrix for 2D affine transformations, stored in **column-major** order (same layout as gl-matrix / WebGL):
 *
 * ```text
 * data[0] data[3] data[6]      m00 m01 tx
 * data[1] data[4] data[7]  =   m10 m11 ty
 * data[2] data[5] data[8]      0   0   1
 * ```
 *
 * Instance-mutating helpers (`translate`, `rotate`, `scale`) post-multiply, i.e. `translate(m, …)` returns `m × T`.
 *
 * @example
 * ```ts
 * import { assertAlmostEquals, assertEquals } from "@std/assert";
 *
 * const mat = SimpleMat3.getTransformationMatrix(10, 20, Math.PI / 2, 2, 2);
 * assertEquals(SimpleMat3.getTranslate(mat), { x: 10, y: 20 });
 * assertAlmostEquals(SimpleMat3.getRotation(mat), Math.PI / 2);
 * assertAlmostEquals(SimpleMat3.getScale(mat).x, 2);
 * ```
 */
export class SimpleMat3 {
    /** Matrix values in column-major order. */
    public readonly data: number[];
    /**
     * Creates a new {@link SimpleMat3}.
     *
     * @param data - 9 values in column-major order.
     */
    public constructor(
        data: number[],
    ) {
        this.data = data;
    }

    /**
     * Sets a single value.
     *
     * @param column - Column index (0..2).
     * @param row - Row index (0..2).
     * @param value - New value.
     */
    public set(column: number, row: number, value: number): void {
        this.data[column * 3 + row] = value;
    }

    /**
     * Returns a single value.
     *
     * @param column - Column index (0..2).
     * @param row - Row index (0..2).
     * @returns The value at the given position.
     */
    public get(column: number, row: number): number {
        return this.data[column * 3 + row];
    }

    /**
     * Writes the identity matrix into `data`.
     *
     * @param data - Array to override (at least 9 items).
     * @returns The same array.
     */
    public static setIdentity(data: number[]): number[] {
        data[0] = 1;
        data[1] = 0;
        data[2] = 0;
        data[3] = 0;
        data[4] = 1;
        data[5] = 0;
        data[6] = 0;
        data[7] = 0;
        data[8] = 1;

        return data;
    }

    /** Sets the translation. */
    private static setTranslation(x: number, y: number, data: number[]): number[] {
        data[6] = x;
        data[7] = y;

        return data;
    }

    /** Sets the scale. */
    private static setScale(x: number, y: number, data: number[]): number[] {
        data[0] = x;
        data[4] = y;

        return data;
    }

    /**
     * Creates a translation matrix.
     *
     * @param x - Translation along the x axis.
     * @param y - Translation along the y axis.
     * @param out - Optional output matrix.
     * @returns The translation matrix.
     */
    public static fromTranslation(x: number, y: number): SimpleMat3;
    /**
     * Creates a translation matrix.
     *
     * @param x - Translation along the x axis.
     * @param y - Translation along the y axis.
     * @param out - Optional output matrix.
     * @returns The translation matrix.
     */
    public static fromTranslation<T extends SimpleMat3>(x: number, y: number, out: T): T;
    public static fromTranslation<T extends SimpleMat3>(
        x: number,
        y: number,
        out: T = SimpleMat3.create() as unknown as T,
    ): T {
        SimpleMat3.setIdentity(out.data);
        SimpleMat3.setTranslation(x, y, out.data);

        return out as T;
    }

    /**
     * Creates a scaling matrix.
     *
     * @param x - Scale along the x axis.
     * @param y - Scale along the y axis.
     * @param out - Optional output matrix.
     * @returns The scaling matrix.
     */
    public static fromScale(x: number, y: number): SimpleMat3;
    /**
     * Creates a scaling matrix.
     *
     * @param x - Scale along the x axis.
     * @param y - Scale along the y axis.
     * @param out - Optional output matrix.
     * @returns The scaling matrix.
     */
    public static fromScale<T extends SimpleMat3>(x: number, y: number, out: T): T;
    public static fromScale<T extends SimpleMat3>(
        x: number,
        y: number,
        out: T = SimpleMat3.create() as unknown as T,
    ): T {
        SimpleMat3.setIdentity(out.data);
        SimpleMat3.setScale(x, y, out.data);

        return out as T;
    }

    /** Writes a counter-clockwise rotation (in radians) into the upper-left 2×2 block. */
    private static setRotation(angle: number, data: number[]): number[] {
        const s = Math.sin(angle);
        const c = Math.cos(angle);
        data[0] = c;
        data[1] = s;
        data[3] = -s;
        data[4] = c;

        return data;
    }

    /**
     * Creates a rotation matrix.
     *
     * @param angle - Counter-clockwise rotation in radians.
     * @param out - Optional output matrix.
     * @returns The rotation matrix.
     */
    public static fromRotation(angle: number): SimpleMat3;
    /**
     * Creates a rotation matrix.
     *
     * @param angle - Counter-clockwise rotation in radians.
     * @param out - Optional output matrix.
     * @returns The rotation matrix.
     */
    public static fromRotation<T extends SimpleMat3>(angle: number, out: T): T;
    public static fromRotation<T extends SimpleMat3>(angle: number, out: T = SimpleMat3.create() as unknown as T): T {
        SimpleMat3.setIdentity(out.data);
        SimpleMat3.setRotation(angle, out.data);

        return out as T;
    }

    /**
     * Creates an identity matrix.
     *
     * @returns A new identity matrix.
     */
    public static create(): SimpleMat3 {
        return new SimpleMat3([
            1,
            0,
            0,
            0,
            1,
            0,
            0,
            0,
            1,
        ]);
    }

    /**
     * Pretty-prints the matrix row by row.
     *
     * @returns JSON with one array per row.
     */
    public stringify(): string {
        return JSON.stringify(
            [
                [this.data[0], this.data[3], this.data[6]],
                [this.data[1], this.data[4], this.data[7]],
                [this.data[2], this.data[5], this.data[8]],
            ],
            null,
            4,
        );
    }

    /**
     * Post-multiplies `a` by a translation matrix (`a × T`).
     *
     * @param a - Source matrix.
     * @param x - Translation along the x axis.
     * @param y - Translation along the y axis.
     * @param out - Optional output matrix (may be `a`).
     * @returns The translated matrix.
     */
    public static translate(a: SimpleMat3, x: number, y: number): SimpleMat3;
    /**
     * Post-multiplies `a` by a translation matrix (`a × T`).
     *
     * @param a - Source matrix.
     * @param x - Translation along the x axis.
     * @param y - Translation along the y axis.
     * @param out - Optional output matrix (may be `a`).
     * @returns The translated matrix.
     */
    public static translate<T extends SimpleMat3>(a: SimpleMat3, x: number, y: number, out: T): T;
    public static translate<T extends SimpleMat3>(
        a: SimpleMat3,
        x: number,
        y: number,
        out: T = SimpleMat3.create() as unknown as T,
    ): T {
        const a00 = a.data[0];
        const a01 = a.data[1];
        const a02 = a.data[2];
        const a10 = a.data[3];
        const a11 = a.data[4];
        const a12 = a.data[5];
        const a20 = a.data[6];
        const a21 = a.data[7];
        const a22 = a.data[8];
        out.data[0] = a00;
        out.data[1] = a01;
        out.data[2] = a02;
        out.data[3] = a10;
        out.data[4] = a11;
        out.data[5] = a12;
        out.data[6] = x * a00 + y * a10 + a20;
        out.data[7] = x * a01 + y * a11 + a21;
        out.data[8] = x * a02 + y * a12 + a22;

        return out as T;
    }

    /**
     * Post-multiplies `a` by a rotation matrix (`a × R`).
     *
     * @param a - Source matrix.
     * @param rad - Counter-clockwise rotation in radians.
     * @param out - Optional output matrix (may be `a`).
     * @returns The rotated matrix.
     */
    public static rotate(a: SimpleMat3, rad: number): SimpleMat3;
    /**
     * Post-multiplies `a` by a rotation matrix (`a × R`).
     *
     * @param a - Source matrix.
     * @param rad - Counter-clockwise rotation in radians.
     * @param out - Optional output matrix (may be `a`).
     * @returns The rotated matrix.
     */
    public static rotate<T extends SimpleMat3>(a: SimpleMat3, rad: number, out: T): T;
    public static rotate<T extends SimpleMat3>(
        a: SimpleMat3,
        rad: number,
        out: T = SimpleMat3.create() as unknown as T,
    ): T {
        const a00 = a.data[0];
        const a01 = a.data[1];
        const a02 = a.data[2];
        const a10 = a.data[3];
        const a11 = a.data[4];
        const a12 = a.data[5];
        const a20 = a.data[6];
        const a21 = a.data[7];
        const a22 = a.data[8];
        const s = Math.sin(rad);
        const c = Math.cos(rad);
        out.data[0] = c * a00 + s * a10;
        out.data[1] = c * a01 + s * a11;
        out.data[2] = c * a02 + s * a12;
        out.data[3] = c * a10 - s * a00;
        out.data[4] = c * a11 - s * a01;
        out.data[5] = c * a12 - s * a02;
        out.data[6] = a20;
        out.data[7] = a21;
        out.data[8] = a22;

        return out as T;
    }

    /**
     * Compares the matrix with raw column-major values (strict equality).
     *
     * @param data - Values to compare.
     * @returns `true` when all 9 values are equal.
     */
    public equalsArray(data: readonly number[]): boolean {
        if (!data?.length) {
            return false;
        }

        for (let i = 0; i < 9; i++) {
            if (data[i] !== this.data[i]) {
                return false;
            }
        }

        return true;
    }

    /**
     * Extracts the translation.
     *
     * @param mat - Source matrix.
     * @returns Translation vector.
     */
    public static getTranslate(mat: SimpleMat3): SimpleVector2 {
        return SimpleVector.create2(mat.data[6], mat.data[7]);
    }

    /**
     * Returns the absolute scale along the (transformed) x axis.
     *
     * @returns Length of the first column.
     */
    public getScaleX(): number {
        return Math.hypot(this.data[0], this.data[1]);
    }

    /**
     * Returns the absolute scale along the (transformed) y axis.
     *
     * @returns Length of the second column.
     */
    public getScaleY(): number {
        return Math.hypot(this.data[3], this.data[4]);
    }

    /**
     * Extracts the absolute scale (signs are lost).
     *
     * @param mat - Source matrix.
     * @returns Scale along both axes.
     */
    public static getScale(mat: SimpleMat3): SimpleVector2 {
        return SimpleVector.create2(mat.getScaleX(), mat.getScaleY());
    }

    /**
     * Extracts the rotation, assuming a positive scale.
     *
     * @param mat - Source matrix.
     * @returns Counter-clockwise rotation in radians (`-π..π`).
     */
    public static getRotation(mat: SimpleMat3): number {
        return Math.atan2(mat.data[1], mat.data[0]);
    }

    /**
     * Creates a matrix which scales, then rotates and finally translates a point (`T × R × S`).
     *
     * @param transitionX - Translation along the x axis.
     * @param transitionY - Translation along the y axis.
     * @param rotation - Counter-clockwise rotation in radians.
     * @param scaleX - Scale along the x axis.
     * @param scaleY - Scale along the y axis.
     * @param out - Optional output matrix.
     * @returns The transformation matrix.
     */
    public static getTransformationMatrix(
        transitionX: number,
        transitionY: number,
        rotation: number,
        scaleX: number,
        scaleY: number,
    ): SimpleMat3;
    /**
     * Creates a matrix which scales, then rotates and finally translates a point (`T × R × S`).
     *
     * @param transitionX - Translation along the x axis.
     * @param transitionY - Translation along the y axis.
     * @param rotation - Counter-clockwise rotation in radians.
     * @param scaleX - Scale along the x axis.
     * @param scaleY - Scale along the y axis.
     * @param out - Optional output matrix.
     * @returns The transformation matrix.
     */
    public static getTransformationMatrix<T extends SimpleMat3>(
        transitionX: number,
        transitionY: number,
        rotation: number,
        scaleX: number,
        scaleY: number,
        out: T,
    ): T;
    public static getTransformationMatrix<T extends SimpleMat3>(
        transitionX: number,
        transitionY: number,
        rotation: number,
        scaleX: number,
        scaleY: number,
        out: T = SimpleMat3.create() as unknown as T,
    ): T {
        // Built directly instead of `I × T × R × S` (avoids three matrix multiplications).
        const s = Math.sin(rotation);
        const c = Math.cos(rotation);
        const data = out.data;
        data[0] = c * scaleX;
        data[1] = s * scaleX;
        data[2] = 0;
        data[3] = -s * scaleY;
        data[4] = c * scaleY;
        data[5] = 0;
        data[6] = transitionX;
        data[7] = transitionY;
        data[8] = 1;

        return out;
    }

    /**
     * Compares two matrices (strict equality).
     *
     * @param mat - Matrix to compare.
     * @returns `true` when all values are equal.
     */
    public equals(mat: SimpleMat3): boolean {
        if (!mat) {
            return false;
        }

        return this.equalsArray(mat.data);
    }
    /**
     * Post-multiplies `a` by a scaling matrix (`a × S`).
     *
     * @param a - Source matrix.
     * @param x - Scale along the x axis.
     * @param y - Scale along the y axis.
     * @param out - Optional output matrix (may be `a`).
     * @returns The scaled matrix.
     */
    public static scale(a: SimpleMat3, x: number, y: number): SimpleMat3;
    /**
     * Post-multiplies `a` by a scaling matrix (`a × S`).
     *
     * @param a - Source matrix.
     * @param x - Scale along the x axis.
     * @param y - Scale along the y axis.
     * @param out - Optional output matrix (may be `a`).
     * @returns The scaled matrix.
     */
    public static scale<T extends SimpleMat3>(a: SimpleMat3, x: number, y: number, out: T): T;
    public static scale<T extends SimpleMat3>(
        a: SimpleMat3,
        x: number,
        y: number,
        out: T = SimpleMat3.create() as unknown as T,
    ): T {
        out.data[0] = x * a.data[0];
        out.data[1] = x * a.data[1];
        out.data[2] = x * a.data[2];
        out.data[3] = y * a.data[3];
        out.data[4] = y * a.data[4];
        out.data[5] = y * a.data[5];
        out.data[6] = a.data[6];
        out.data[7] = a.data[7];
        out.data[8] = a.data[8];

        return out as T;
    }
}

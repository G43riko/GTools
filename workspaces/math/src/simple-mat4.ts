import type { ReadonlySimpleVector3, ReadonlyTrinity, SimpleVector3 } from "@g43/types";
import { Quaternion } from "./quaternion.ts";
import { SimpleVector } from "./simple-vector.ts";

/** Raw storage of a {@link SimpleMat4}: 16 numbers in column-major order. */
export type mat4type = number[];

/**
 * Column-major 4x4 matrix stored in a `Float32Array`.
 *
 * @see https://github.com/mrdoob/three.js/blob/dev/src/math/Matrix4.js
 * @see https://github.com/BennyQBD/3DEngineCpp/blob/master/src/core/math3d.h
 * @see https://glmatrix.net/docs/mat4.js.html
 * @see https://github.com/fynnfluegge/oreon-engine/blob/master/oreonengine/oe-core/src/main/java/org/oreon/core/math/Matrix4f.java
 *
 * 4×4 matrix stored in column-major order (OpenGL / glMatrix convention):
 *
 * ```text
 * 00 04 08 12
 * 01 05 09 13
 * 02 06 10 14
 * 03 07 11 15
 * ```
 *
 * Indices 12, 13 and 14 hold the translation.
 */
export class SimpleMat4 {
    /** Underlying data. */
    public readonly data: mat4type;
    /** Creates a new `SimpleMat4`. */
    public constructor(data: mat4type) {
        this.data = data;
    }

    /** Sets the value. */
    public set(matrix: SimpleMat4): void {
        for (let i = 0; i < 16; i++) {
            this.data[i] = matrix.data[i];
        }
    }

    /** Sets the item. */
    public setItem(x: number, y: number, value: number): void {
        this.data[x * 4 + y] = value;
    }

    /** Returns the value. */
    public get(x: number, y: number): number {
        return this.data[x * 4 + y];
    }

    /**
     * Extracts the rotation of this matrix as a quaternion.
     *
     * @see https://glmatrix.net/docs/mat4.js.html#line1224
     */
    public getRotation(out: Quaternion = new Quaternion()): Quaternion {
        const scaling = this.getScaling();

        const is1 = 1 / scaling.x;
        const is2 = 1 / scaling.y;
        const is3 = 1 / scaling.z;
        const sm11 = this.data[0] * is1;
        const sm12 = this.data[1] * is2;
        const sm13 = this.data[2] * is3;
        const sm21 = this.data[4] * is1;
        const sm22 = this.data[5] * is2;
        const sm23 = this.data[6] * is3;
        const sm31 = this.data[8] * is1;
        const sm32 = this.data[9] * is2;
        const sm33 = this.data[10] * is3;
        const trace = sm11 + sm22 + sm33;
        let S: number;

        if (trace > 0) {
            S = Math.sqrt(trace + 1.0) * 2;
            out.w = 0.25 * S;
            out.x = (sm23 - sm32) / S;
            out.y = (sm31 - sm13) / S;
            out.z = (sm12 - sm21) / S;
        } else if (sm11 > sm22 && sm11 > sm33) {
            S = Math.sqrt(1.0 + sm11 - sm22 - sm33) * 2;
            out.w = (sm23 - sm32) / S;
            out.x = 0.25 * S;
            out.y = (sm12 + sm21) / S;
            out.z = (sm31 + sm13) / S;
        } else if (sm22 > sm33) {
            S = Math.sqrt(1.0 + sm22 - sm11 - sm33) * 2;
            out.w = (sm31 - sm13) / S;
            out.x = (sm12 + sm21) / S;
            out.y = 0.25 * S;
            out.z = (sm23 + sm32) / S;
        } else {
            S = Math.sqrt(1.0 + sm33 - sm11 - sm22) * 2;
            out.w = (sm12 - sm21) / S;
            out.x = (sm31 + sm13) / S;
            out.y = (sm23 + sm32) / S;
            out.z = 0.25 * S;
        }

        return out;
    }

    /** Returns the translation. */
    public getTranslation(): SimpleVector3;
    /** Returns the translation. */
    public getTranslation<T extends SimpleVector3>(out: T): T;
    public getTranslation<T extends SimpleVector3>(out: T = SimpleVector.empty3() as unknown as T): T {
        out.x = this.data[12];
        out.y = this.data[13];
        out.z = this.data[14];

        return out;
    }

    /**
     * Extracts the scaling of this matrix.
     *
     * @see https://glmatrix.net/docs/mat4.js.html#line1197
     */
    public getScaling(): SimpleVector3;
    /**
     * Extracts the scaling of this matrix.
     *
     * @see https://glmatrix.net/docs/mat4.js.html#line1197
     */
    public getScaling<T extends SimpleVector3>(out: T): T;
    /**
     * @see https://glmatrix.net/docs/mat4.js.html#line1197
     */
    public getScaling<T extends SimpleVector3>(out: T = SimpleVector.empty3() as unknown as T): T {
        const m11 = this.data[0];
        const m12 = this.data[1];
        const m13 = this.data[2];
        const m21 = this.data[4];
        const m22 = this.data[5];
        const m23 = this.data[6];
        const m31 = this.data[8];
        const m32 = this.data[9];
        const m33 = this.data[10];

        // `Math.sqrt` of a sum is several times faster than the variadic `Math.hypot` (see simple-mat4.bench.ts).
        out.x = Math.sqrt(m11 * m11 + m12 * m12 + m13 * m13);
        out.y = Math.sqrt(m21 * m21 + m22 * m22 + m23 * m23);
        out.z = Math.sqrt(m31 * m31 + m32 * m32 + m33 * m33);

        return out;
    }

    /** Returns the scale. */
    public getScale(): SimpleVector3 {
        return {
            x: this.data[0],
            y: this.data[5],
            z: this.data[10],
        };
    }

    /** Whether the matrix data equals the array. */
    public equalsArray(data: number[]): boolean {
        if (!data?.length) {
            return false;
        }

        for (let i = 0; i < 16; i++) {
            if (data[i] !== this.data[i]) {
                return false;
            }
        }

        return true;
    }

    /** Whether both objects are equal. */
    public equals(mat: SimpleMat4): boolean {
        if (!mat) {
            return false;
        }

        return this.equalsArray(mat.data);
    }

    /** Creates a new instance. */
    public static create(): SimpleMat4 {
        return new SimpleMat4([
            1,
            0,
            0,
            0,
            0,
            1,
            0,
            0,
            0,
            0,
            1,
            0,
            0,
            0,
            0,
            1,
        ]);
    }

    /** Sets the identity. */
    public static setIdentity(result: SimpleMat4): SimpleMat4 {
        result.data[0] = 1;
        result.data[1] = 0;
        result.data[2] = 0;
        result.data[3] = 0;
        result.data[4] = 0;
        result.data[5] = 1;
        result.data[6] = 0;
        result.data[7] = 0;
        result.data[8] = 0;
        result.data[9] = 0;
        result.data[10] = 1;
        result.data[11] = 0;
        result.data[12] = 0;
        result.data[13] = 0;
        result.data[14] = 0;
        result.data[15] = 1;

        return result;
    }

    /** Sets the translation. */
    private static setTranslation(x: number, y: number, z: number, result: number[]): number[] {
        result[12] = x;
        result[13] = y;
        result[14] = z;

        return result;
    }

    /** Sets the scale. */
    private static setScale(x: number, y: number, z: number, result: number[]): number[] {
        result[0] = x;
        result[5] = y;
        result[10] = z;

        return result;
    }

    /** Applies a scale. */
    public scale(x: number, y: number, z: number): this {
        this.data[0] *= x;
        this.data[1] *= x;
        this.data[2] *= x;
        this.data[3] *= x;
        this.data[4] *= y;
        this.data[5] *= y;
        this.data[6] *= y;
        this.data[7] *= y;
        this.data[8] *= z;
        this.data[9] *= z;
        this.data[10] *= z;
        this.data[11] *= z;

        return this;
    }

    /**
     * same as
     * ```ts ignore
     *  Mat4.setIdentity(result);
     *  Mat4.translate(translation.x, translation.y, translation.z, result.data);
     * ```
     */
    public static fromTranslation(translation: SimpleVector3): SimpleMat4;
    /**
     * same as
     * ```ts ignore
     *  Mat4.setIdentity(result);
     *  Mat4.translate(translation.x, translation.y, translation.z, result.data);
     * ```
     */
    public static fromTranslation<T extends SimpleMat4>(translation: SimpleVector3, result: T): T;
    /**
     * same as
     * ```ts ignore
     *  Mat4.setIdentity(result);
     *  Mat4.translate(translation.x, translation.y, translation.z, result.data);
     * ```
     */
    public static fromTranslation<T extends SimpleMat4>(
        translation: SimpleVector3,
        result: T = SimpleMat4.create() as unknown as T,
    ): T {
        SimpleMat4.setIdentity(result);
        SimpleMat4.setTranslation(translation.x, translation.y, translation.z, result.data);

        return result;
    }

    /**
     * same as
     * ```ts ignore
     *  Mat4.setIdentity(result);
     *  Mat4.setScale(scale.x, scale.y, scale.z, result.data);
     *  // or
     *  Mat4.setIdentity(result);
     *  result.scale(scale.x, scale.y, scale.z, result.data);
     * ```
     */
    public static fromScale(scale: SimpleVector3): SimpleMat4;
    /**
     * same as
     * ```ts ignore
     *  Mat4.setIdentity(result);
     *  Mat4.setScale(scale.x, scale.y, scale.z, result.data);
     *  // or
     *  Mat4.setIdentity(result);
     *  result.scale(scale.x, scale.y, scale.z, result.data);
     * ```
     */
    public static fromScale<T extends SimpleMat4>(scale: SimpleVector3, result: T): T;
    /**
     * same as
     * ```ts ignore
     *  Mat4.setIdentity(result);
     *  Mat4.setScale(scale.x, scale.y, scale.z, result.data);
     *  // or
     *  Mat4.setIdentity(result);
     *  result.scale(scale.x, scale.y, scale.z, result.data);
     * ```
     */
    public static fromScale<T extends SimpleMat4>(
        scale: SimpleVector3,
        result: T = SimpleMat4.create() as unknown as T,
    ): T {
        const out = result.data;
        out[0] = scale.x;
        out[1] = 0;
        out[2] = 0;
        out[3] = 0;
        out[4] = 0;
        out[5] = scale.y;
        out[6] = 0;
        out[7] = 0;
        out[8] = 0;
        out[9] = 0;
        out[10] = scale.z;
        out[11] = 0;
        out[12] = 0;
        out[13] = 0;
        out[14] = 0;
        out[15] = 1;

        return result;
    }

    /** Applies a translation. */
    public translate(x: number, y: number, z: number): this {
        this.data[12] = this.data[0] * x + this.data[4] * y + this.data[8] * z + this.data[12];
        this.data[13] = this.data[1] * x + this.data[5] * y + this.data[9] * z + this.data[13];
        this.data[14] = this.data[2] * x + this.data[6] * y + this.data[10] * z + this.data[14];
        this.data[15] = this.data[3] * x + this.data[7] * y + this.data[11] * z + this.data[15];

        return this;
    }

    /**
     * Same as
     * ```ts ignore
     *  mat4.identity(dest);
     *  mat4.translate(dest, vec);
     *  const quatMat = mat4.create();
     *  quat4.toMat4(quat, quatMat);
     *  mat4.multiply(dest, quatMat);
     *  mat4.scale(dest, scale)
     * ```
     */
    public static fromRotationTranslationScale(
        rotation: Quaternion,
        translation: ReadonlySimpleVector3,
        scale: ReadonlySimpleVector3,
    ): SimpleMat4;
    /**
     * Same as
     * ```ts ignore
     *  mat4.identity(dest);
     *  mat4.translate(dest, vec);
     *  const quatMat = mat4.create();
     *  quat4.toMat4(quat, quatMat);
     *  mat4.multiply(dest, quatMat);
     *  mat4.scale(dest, scale)
     * ```
     */
    public static fromRotationTranslationScale<T extends SimpleMat4>(
        rotation: Quaternion,
        translation: ReadonlySimpleVector3,
        scale: ReadonlySimpleVector3,
        result: T,
    ): T;
    /**
     * Same as
     * ```ts ignore
     *  mat4.identity(dest);
     *  mat4.translate(dest, vec);
     *  const quatMat = mat4.create();
     *  quat4.toMat4(quat, quatMat);
     *  mat4.multiply(dest, quatMat);
     *  mat4.scale(dest, scale)
     * ```
     */
    public static fromRotationTranslationScale<T extends SimpleMat4>(
        rotation: Quaternion,
        translation: ReadonlySimpleVector3,
        scale: ReadonlySimpleVector3,
        result: T = SimpleMat4.create() as unknown as T,
    ): T {
        const out = result.data;
        // Quaternion math
        const x = rotation.x;
        const y = rotation.y;
        const z = rotation.z;
        const w = rotation.w;
        const x2 = x + x;
        const y2 = y + y;
        const z2 = z + z;
        const xx = x * x2;
        const xy = x * y2;
        const xz = x * z2;
        const yy = y * y2;
        const yz = y * z2;
        const zz = z * z2;
        const wx = w * x2;
        const wy = w * y2;
        const wz = w * z2;
        const sx = scale.x;
        const sy = scale.y;
        const sz = scale.z;

        out[0] = (1 - (yy + zz)) * sx;
        out[1] = (xy + wz) * sx;
        out[2] = (xz - wy) * sx;
        out[3] = 0;
        out[4] = (xy - wz) * sy;
        out[5] = (1 - (xx + zz)) * sy;
        out[6] = (yz + wx) * sy;
        out[7] = 0;
        out[8] = (xz + wy) * sz;
        out[9] = (yz - wx) * sz;
        out[10] = (1 - (xx + yy)) * sz;
        out[11] = 0;
        out[12] = translation.x;
        out[13] = translation.y;
        out[14] = translation.z;
        out[15] = 1;

        return result;
    }

    /** Creates an instance from the given values. */
    public static from(param: {
        scale?: ReadonlySimpleVector3 | ReadonlyTrinity<number>;
        translation?: ReadonlySimpleVector3 | ReadonlyTrinity<number>;
        rotation?: Quaternion;
        angle?: number;
        axes?: number | ReadonlySimpleVector3;
        rotX?: number;
        rotY?: number;
        rotZ?: number;
    }): SimpleMat4;
    /** Creates an instance from the given values. */
    public static from<T extends SimpleMat4>(param: {
        scale?: ReadonlySimpleVector3 | ReadonlyTrinity<number>;
        translation?: ReadonlySimpleVector3 | ReadonlyTrinity<number>;
        rotation?: Quaternion;
        angle?: number;
        axes?: number | ReadonlySimpleVector3;
        rotX?: number;
        rotY?: number;
        rotZ?: number;
    }, result: T): T;
    public static from<T extends SimpleMat4>(param: {
        scale?: ReadonlySimpleVector3 | ReadonlyTrinity<number>;
        translation?: ReadonlySimpleVector3 | ReadonlyTrinity<number>;
        rotation?: Quaternion;
        angle?: number;
        axes?: number | ReadonlySimpleVector3;
        rotX?: number;
        rotY?: number;
        rotZ?: number;
    }, result: T = SimpleMat4.create() as unknown as T): T {
        SimpleMat4.setIdentity(result);

        if (param.translation) {
            if ("length" in param.translation) {
                SimpleMat4.setTranslation(
                    param.translation[0],
                    param.translation[1],
                    param.translation[2],
                    result.data,
                );
            } else {
                SimpleMat4.setTranslation(param.translation.x, param.translation.y, param.translation.z, result.data);
            }
        }

        if (param.scale) {
            if ("length" in param.scale) {
                SimpleMat4.setScale(param.scale[0], param.scale[1], param.scale[2], result.data);
            } else {
                SimpleMat4.setScale(param.scale.x, param.scale.y, param.scale.z, result.data);
            }
        }

        return result;
    }

    /** Creates an instance from quaternion. */
    public static fromQuaternion(v: Quaternion): SimpleMat4;
    /** Creates an instance from quaternion. */
    public static fromQuaternion<T extends SimpleMat4>(v: Quaternion, result: T): T;
    public static fromQuaternion<T extends SimpleMat4>(
        v: Quaternion,
        result: T = SimpleMat4.create() as unknown as T,
    ): T {
        const x2 = v.x + v.x;
        const y2 = v.y + v.y;
        const z2 = v.z + v.z;
        const xx = v.x * x2;
        const xy = v.x * y2;
        const xz = v.x * z2;
        const yy = v.y * y2;
        const yz = v.y * z2;
        const zz = v.z * z2;
        const wx = v.w * x2;
        const wy = v.w * y2;
        const wz = v.w * z2;

        result.data[0] = 1 - (yy + zz);
        result.data[1] = xy + wz;
        result.data[2] = xz - wy;
        result.data[3] = 0;
        result.data[4] = xy - wz;
        result.data[5] = 1 - (xx + zz);
        result.data[6] = yz + wx;
        result.data[7] = 0;
        result.data[8] = xz + wy;
        result.data[9] = yz - wx;
        result.data[10] = 1 - (xx + yy);
        result.data[11] = 0;
        result.data[12] = v.x;
        result.data[13] = v.y;
        result.data[14] = v.z;
        result.data[15] = 1;

        return result;
    }

    /**
     * Sets this matrix to a transformation placing an object at `eye` looking at `target`.
     *
     * @see https://glmatrix.net/docs/mat4.js.html#line1708
     * @param eye
     * @param target
     * @param up
     */
    public targetTo(eye: ReadonlySimpleVector3, target: ReadonlySimpleVector3, up: ReadonlySimpleVector3): void {
        const eyex = eye.x;
        const eyey = eye.y;
        const eyez = eye.z;
        const upx = up.x;
        const upy = up.y;
        const upz = up.z;
        let z0 = eyex - target.x;
        let z1 = eyey - target.y;
        let z2 = eyez - target.z;
        let len = z0 * z0 + z1 * z1 + z2 * z2;

        if (len > 0) {
            len = 1 / Math.sqrt(len);
            z0 *= len;
            z1 *= len;
            z2 *= len;
        }

        let x0 = upy * z2 - upz * z1;
        let x1 = upz * z0 - upx * z2;
        let x2 = upx * z1 - upy * z0;
        len = x0 * x0 + x1 * x1 + x2 * x2;

        if (len > 0) {
            len = 1 / Math.sqrt(len);
            x0 *= len;
            x1 *= len;
            x2 *= len;
        }

        this.data[0] = x0;
        this.data[1] = x1;
        this.data[2] = x2;
        this.data[3] = 0;
        this.data[4] = z1 * x2 - z2 * x1;
        this.data[5] = z2 * x0 - z0 * x2;
        this.data[6] = z0 * x1 - z1 * x0;
        this.data[7] = 0;
        this.data[8] = z0;
        this.data[9] = z1;
        this.data[10] = z2;
        this.data[11] = 0;
        this.data[12] = eyex;
        this.data[13] = eyey;
        this.data[14] = eyez;
        this.data[15] = 1;
    }

    /** Applies a rotation. */
    public rotate(angle: number, axis: ReadonlySimpleVector3): this {
        const { x, y, z } = axis;

        const c = Math.cos(angle);
        const s = Math.sin(angle);
        const oneminusc = 1 - c;
        const xy = x * y;
        const yz = y * z;
        const xz = x * z;
        const xs = x * s;
        const ys = y * s;
        const zs = z * s;

        const f00 = x * x * oneminusc + c;
        const f01 = xy * oneminusc + zs;
        const f02 = xz * oneminusc - ys;

        const f10 = xy * oneminusc - zs;
        const f11 = y * y * oneminusc + c;
        const f12 = yz * oneminusc + xs;

        const f20 = xz * oneminusc + ys;
        const f21 = yz * oneminusc - xs;
        const f22 = z * z * oneminusc + c;

        // Computed in place from cached locals: no temporary matrix, no `get`/`setItem` calls and the
        // translation column (12..15) is preserved (see simple-mat4.bench.ts).
        const m = this.data;
        const a00 = m[0];
        const a01 = m[1];
        const a02 = m[2];
        const a03 = m[3];
        const a10 = m[4];
        const a11 = m[5];
        const a12 = m[6];
        const a13 = m[7];
        const a20 = m[8];
        const a21 = m[9];
        const a22 = m[10];
        const a23 = m[11];

        m[0] = a00 * f00 + a10 * f01 + a20 * f02;
        m[1] = a01 * f00 + a11 * f01 + a21 * f02;
        m[2] = a02 * f00 + a12 * f01 + a22 * f02;
        m[3] = a03 * f00 + a13 * f01 + a23 * f02;
        m[4] = a00 * f10 + a10 * f11 + a20 * f12;
        m[5] = a01 * f10 + a11 * f11 + a21 * f12;
        m[6] = a02 * f10 + a12 * f11 + a22 * f12;
        m[7] = a03 * f10 + a13 * f11 + a23 * f12;
        m[8] = a00 * f20 + a10 * f21 + a20 * f22;
        m[9] = a01 * f20 + a11 * f21 + a21 * f22;
        m[10] = a02 * f20 + a12 * f21 + a22 * f22;
        m[11] = a03 * f20 + a13 * f21 + a23 * f22;

        return this;
    }

    /**
     * Same as
     * ```ts ignore
     *  mat4.identity(dest);
     *  mat4.rotate(dest, dest, rad, axis);
     * ```
     */
    public static fromRotation(rad: number, axis: SimpleVector3): SimpleMat4;
    /**
     * Same as
     * ```ts ignore
     *  mat4.identity(dest);
     *  mat4.rotate(dest, dest, rad, axis);
     * ```
     */
    public static fromRotation<T extends SimpleMat4>(rad: number, axis: SimpleVector3, result: T): T;
    /**
     * Same as
     * ```ts ignore
     *  mat4.identity(dest);
     *  mat4.rotate(dest, dest, rad, axis);
     * ```
     */
    public static fromRotation<T extends SimpleMat4>(
        rad: number,
        axis: SimpleVector3,
        result: T = SimpleMat4.create() as unknown as T,
    ): T | null {
        let len = Math.sqrt(axis.x * axis.x + axis.y * axis.y + axis.z * axis.z);
        if (len < Number.EPSILON) {
            return null;
        }
        len = 1 / len;
        const x = axis.x * len;
        const y = axis.y * len;
        const z = axis.z * len;
        const s = Math.sin(rad);
        const c = Math.cos(rad);
        const t = 1 - c;

        result.data[0] = x * x * t + c;
        result.data[1] = y * x * t + z * s;
        result.data[2] = z * x * t - y * s;
        result.data[3] = 0;
        result.data[4] = x * y * t - z * s;
        result.data[5] = y * y * t + c;
        result.data[6] = z * y * t + x * s;
        result.data[7] = 0;
        result.data[8] = x * z * t + y * s;
        result.data[9] = y * z * t - x * s;
        result.data[10] = z * z * t + c;
        result.data[11] = 0;
        result.data[12] = 0;
        result.data[13] = 0;
        result.data[14] = 0;
        result.data[15] = 1;

        return result;
    }

    /** Writes a rotation around a single axis (given by its sine and cosine) into `mat`. */
    private static staticSetAngleRotation<T extends SimpleMat4>(
        sin: number,
        cos: number,
        axe: "X" | "Y" | "Z",
        mat: T,
    ): T {
        SimpleMat4.setIdentity(mat);
        const data = mat.data;

        switch (axe) {
            case "X":
                data[5] = cos;
                data[6] = sin;
                data[9] = -sin;
                data[10] = cos;

                return mat;
            case "Y":
                data[0] = cos;
                data[2] = -sin;
                data[8] = sin;
                data[10] = cos;

                return mat;
            case "Z":
                data[0] = cos;
                data[1] = sin;
                data[4] = -sin;
                data[5] = cos;

                return mat;
            default:
                throw new Error(`Unknown axe ${axe}`);
        }
    }

    /** Creates an instance from x rotation. */
    public static fromXRotation(rad: number): SimpleMat4;
    /** Creates an instance from x rotation. */
    public static fromXRotation<T extends SimpleMat4>(rad: number, result: T): T;
    public static fromXRotation<T extends SimpleMat4>(rad: number, result: T = SimpleMat4.create() as unknown as T): T {
        return SimpleMat4.staticSetAngleRotation(Math.sin(rad), Math.cos(rad), "X", result);
    }

    /** Creates an instance from y rotation. */
    public static fromYRotation(rad: number): SimpleMat4;
    /** Creates an instance from y rotation. */
    public static fromYRotation<T extends SimpleMat4>(rad: number, result: T): T;
    public static fromYRotation<T extends SimpleMat4>(rad: number, result: T = SimpleMat4.create() as unknown as T): T {
        return SimpleMat4.staticSetAngleRotation(Math.sin(rad), Math.cos(rad), "Y", result);
    }

    /** Creates an instance from z rotation. */
    public static fromZRotation(rad: number): SimpleMat4;
    /** Creates an instance from z rotation. */
    public static fromZRotation<T extends SimpleMat4>(rad: number, result: T): T;
    public static fromZRotation<T extends SimpleMat4>(rad: number, result: T = SimpleMat4.create() as unknown as T): T {
        return SimpleMat4.staticSetAngleRotation(Math.sin(rad), Math.cos(rad), "Z", result);
    }

    /** Transforms a vector by this matrix. */
    public transformVector(a: SimpleVector3): SimpleVector3 {
        const m = this.data;
        const x = a.x;
        const y = a.y;
        const z = a.z;
        let w = m[3] * x + m[7] * y + m[11] * z + m[15];
        w = w || 1;
        a.x = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w;
        a.y = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
        a.z = (m[2] * x + m[6] * y + m[10] * z + m[14]) / w;

        return a;
    }

    /** Returns the transformed vector. */
    public getTransformedVector(a: ReadonlySimpleVector3): SimpleVector3 {
        const m = this.data;
        const x = a.x;
        const y = a.y;
        const z = a.z;
        let w = m[3] * x + m[7] * y + m[11] * z + m[15];
        w = w || 1;

        return {
            x: (m[0] * x + m[4] * y + m[8] * z + m[12]) / w,
            y: (m[1] * x + m[5] * y + m[9] * z + m[13]) / w,
            z: (m[2] * x + m[6] * y + m[10] * z + m[14]) / w,
        };
    }

    /** Matrix product `matA × matB`. */
    public static multiply(matA: SimpleMat4, matB: SimpleMat4, result: SimpleMat4 = SimpleMat4.create()): SimpleMat4 {
        const a = matA.data;
        const b = matB.data;
        const out = result.data;

        const a00 = a[0];
        const a01 = a[1];
        const a02 = a[2];
        const a03 = a[3];
        const a10 = a[4];
        const a11 = a[5];
        const a12 = a[6];
        const a13 = a[7];
        const a20 = a[8];
        const a21 = a[9];
        const a22 = a[10];
        const a23 = a[11];
        const a30 = a[12];
        const a31 = a[13];
        const a32 = a[14];
        const a33 = a[15];

        // Cache only the current line of the second matrix
        let b0 = b[0];
        let b1 = b[1];
        let b2 = b[2];
        let b3 = b[3];
        out[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
        out[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
        out[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
        out[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

        b0 = b[4];
        b1 = b[5];
        b2 = b[6];
        b3 = b[7];
        out[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
        out[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
        out[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
        out[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

        b0 = b[8];
        b1 = b[9];
        b2 = b[10];
        b3 = b[11];
        out[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
        out[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
        out[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
        out[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

        b0 = b[12];
        b1 = b[13];
        b2 = b[14];
        b3 = b[15];
        out[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
        out[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
        out[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
        out[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

        return result;
    }
}

import type { ReadonlySimpleVector3 } from "@g43/types";
import type { Quaternion } from "./quaternion.ts";
import { SimpleMat4 } from "./simple-mat4.ts";

/**
 * 4×4 matrix with factories for common camera and model matrices.
 *
 * All factories follow the OpenGL / glMatrix conventions (column-major storage,
 * right-handed coordinate system, clip space depth in `[-1, 1]`).
 */
export class Mat4 extends SimpleMat4 {
    /**
     * Creates an identity matrix.
     *
     * @returns New identity {@link Mat4}.
     */
    public static override create(): Mat4 {
        return new Mat4([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    }

    /**
     * Creates a look-at view matrix (camera at `eye` looking at `target`).
     *
     * @param eye - Position of the camera.
     * @param target - Point the camera looks at.
     * @param up - Up direction of the camera.
     * @param result - Optional matrix to write into.
     * @returns The view matrix.
     *
     * @example
     * ```ts
     * import { assertEquals } from "@std/assert";
     *
     * const view = Mat4.createViewMatrix({ x: 0, y: 0, z: 5 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 });
     * // the camera is moved 5 units back => world is moved 5 units forward
     * assertEquals(view.data[14], -5);
     * ```
     */
    public static createViewMatrix(
        eye: ReadonlySimpleVector3,
        target: ReadonlySimpleVector3,
        up: ReadonlySimpleVector3,
        result: Mat4 = Mat4.create(),
    ): Mat4 {
        const out = result.data;

        let z0 = eye.x - target.x;
        let z1 = eye.y - target.y;
        let z2 = eye.z - target.z;

        if (Math.abs(z0) < Number.EPSILON && Math.abs(z1) < Number.EPSILON && Math.abs(z2) < Number.EPSILON) {
            SimpleMat4.setIdentity(result);

            return result;
        }

        let len = 1 / Math.sqrt(z0 * z0 + z1 * z1 + z2 * z2);
        z0 *= len;
        z1 *= len;
        z2 *= len;

        let x0 = up.y * z2 - up.z * z1;
        let x1 = up.z * z0 - up.x * z2;
        let x2 = up.x * z1 - up.y * z0;
        len = Math.sqrt(x0 * x0 + x1 * x1 + x2 * x2);
        if (len === 0) {
            x0 = 0;
            x1 = 0;
            x2 = 0;
        } else {
            len = 1 / len;
            x0 *= len;
            x1 *= len;
            x2 *= len;
        }

        let y0 = z1 * x2 - z2 * x1;
        let y1 = z2 * x0 - z0 * x2;
        let y2 = z0 * x1 - z1 * x0;
        len = Math.sqrt(y0 * y0 + y1 * y1 + y2 * y2);
        if (len === 0) {
            y0 = 0;
            y1 = 0;
            y2 = 0;
        } else {
            len = 1 / len;
            y0 *= len;
            y1 *= len;
            y2 *= len;
        }

        out[0] = x0;
        out[1] = y0;
        out[2] = z0;
        out[3] = 0;
        out[4] = x1;
        out[5] = y1;
        out[6] = z1;
        out[7] = 0;
        out[8] = x2;
        out[9] = y2;
        out[10] = z2;
        out[11] = 0;
        out[12] = -(x0 * eye.x + x1 * eye.y + x2 * eye.z);
        out[13] = -(y0 * eye.x + y1 * eye.y + y2 * eye.z);
        out[14] = -(z0 * eye.x + z1 * eye.y + z2 * eye.z);
        out[15] = 1;

        return result;
    }

    /**
     * Creates a model (transform) matrix from translation, rotation and scale (`T * R * S`).
     *
     * @param translation - Translation vector.
     * @param rotation - Rotation quaternion.
     * @param scale - Scale vector.
     * @param result - Optional matrix to write into.
     * @returns The transform matrix.
     */
    public static createTransformMatrix(
        translation: ReadonlySimpleVector3,
        rotation: Quaternion,
        scale: ReadonlySimpleVector3,
        result: Mat4 = Mat4.create(),
    ): Mat4 {
        return SimpleMat4.fromRotationTranslationScale(rotation, translation, scale, result);
    }

    /**
     * Creates a perspective projection matrix.
     *
     * @param fovY - Vertical field of view in radians.
     * @param aspect - Aspect ratio (`width / height`).
     * @param near - Distance of the near clipping plane (`> 0`).
     * @param far - Distance of the far clipping plane; `Infinity` creates an infinite projection.
     * @param result - Optional matrix to write into.
     * @returns The projection matrix.
     *
     * @example
     * ```ts
     * import { assertEquals } from "@std/assert";
     *
     * const projection = Mat4.createPerspectiveMatrix(Math.PI / 2, 1, 1, 100);
     * assertEquals(projection.data[11], -1);
     * ```
     */
    public static createPerspectiveMatrix(
        fovY: number,
        aspect: number,
        near: number,
        far: number,
        result: Mat4 = Mat4.create(),
    ): Mat4 {
        const out = result.data;
        const f = 1 / Math.tan(fovY / 2);

        out.fill(0);
        out[0] = f / aspect;
        out[5] = f;
        out[11] = -1;

        if (Number.isFinite(far)) {
            const nf = 1 / (near - far);
            out[10] = (far + near) * nf;
            out[14] = 2 * far * near * nf;
        } else {
            out[10] = -1;
            out[14] = -2 * near;
        }

        return result;
    }

    /**
     * Creates an orthographic projection matrix.
     *
     * @param left - Left bound of the frustum.
     * @param right - Right bound of the frustum.
     * @param bottom - Bottom bound of the frustum.
     * @param top - Top bound of the frustum.
     * @param near - Near bound of the frustum.
     * @param far - Far bound of the frustum.
     * @param result - Optional matrix to write into.
     * @returns The projection matrix.
     *
     * @example
     * ```ts
     * import { assertEquals } from "@std/assert";
     *
     * const projection = Mat4.createOrthographicMatrix(-1, 1, -1, 1, -1, 1);
     * assertEquals(projection.data[0], 1);
     * assertEquals(projection.data[10], -1);
     * ```
     */
    public static createOrthographicMatrix(
        left: number,
        right: number,
        bottom: number,
        top: number,
        near: number,
        far: number,
        result: Mat4 = Mat4.create(),
    ): Mat4 {
        const out = result.data;
        const lr = 1 / (left - right);
        const bt = 1 / (bottom - top);
        const nf = 1 / (near - far);

        out.fill(0);
        out[0] = -2 * lr;
        out[5] = -2 * bt;
        out[10] = 2 * nf;
        out[12] = (left + right) * lr;
        out[13] = (top + bottom) * bt;
        out[14] = (far + near) * nf;
        out[15] = 1;

        return result;
    }
}

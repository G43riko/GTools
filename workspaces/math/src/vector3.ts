import type { ReadonlyMinMax3D, ReadonlySimpleVector3, ReadonlyTrinity, SimpleVector3 } from "@g43/types";
import { Mat4 } from "./mat4.ts";
import type { Quaternion } from "./quaternion.ts";
import { SimpleVector } from "./simple-vector.ts";
import type { Vector } from "./vector.ts";
import { Vector2 } from "./vector2.ts";
import { Vector4 } from "./vector4.ts";

// eslint-disable-next-line no-use-before-define
/** Mutable 3D vector. */
export class Vector3 implements SimpleVector3, Vector<SimpleVector3, Vector3> {
    /** X coordinate. */
    public x: number;
    /** Y coordinate. */
    public y: number;
    /** Z coordinate. */
    public z: number;
    /** Shared temporary vector (avoid holding references). */
    public static readonly TMP: Vector3 = new Vector3();

    /** New unit vector pointing up. */
    public static get UP(): Vector3 {
        return new Vector3(0, 1, 0);
    }

    /** New zero vector. */
    public static get ZERO(): Vector3 {
        return new Vector3(0, 0, 0);
    }

    /** New vector with all components set to 1. */
    public static get ONE(): Vector3 {
        return new Vector3(1, 1, 1);
    }

    /** Creates a zero vector. */
    public static createEmpty(): Vector3 {
        return new Vector3(0, 0, 0);
    }

    /** Creates an instance from the given values. */
    public static from(valA: number, valB = valA, valC = valA): Vector3 {
        return new Vector3(valA, valB, valC);
    }

    /** Creates a copy of a vector. */
    public static fromVec(vec: ReadonlySimpleVector3): Vector3 {
        return new Vector3(vec.x, vec.y, vec.z);
    }

    /** Creates an instance from array. */
    public static fromArray(value: ReadonlyTrinity<number> | Float32Array): Vector3 {
        return new Vector3(value[0], value[1], value[2]);
    }

    /** Creates a new `Vector3`. */
    public constructor(
        x = 0,
        y = 0,
        z = 0,
    ) {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    /** Returns a read only view of this vector. */
    public toReadonlyProxy(): ReadonlySimpleVector3 {
        // deno-lint-ignore no-this-alias
        const vec = this;
        return {
            get x(): number {
                return vec.x;
            },
            get y(): number {
                return vec.y;
            },
            get z(): number {
                return vec.z;
            },
        };
    }
    /**
     * Rotates a vector by a quaternion.
     *
     * @see https://glmatrix.net/docs/vec3.js.html#line522
     */
    public static transformQuat<T extends SimpleVector3>(
        q: Quaternion,
        a: ReadonlySimpleVector3,
        out = SimpleVector.empty3() as T,
    ): T {
        const qx = q.x;
        const qy = q.y;
        const qz = q.z;
        const qw = q.w;
        const x = a.x;
        const y = a.y;
        const z = a.z;

        let uvx = qy * z - qz * y;
        let uvy = qz * x - qx * z;
        let uvz = qx * y - qy * x;

        let uuvx = qy * uvz - qz * uvy;
        let uuvy = qz * uvx - qx * uvz;
        let uuvz = qx * uvy - qy * uvx;

        const w2 = qw * 2;
        uvx *= w2;
        uvy *= w2;
        uvz *= w2;

        uuvx *= 2;
        uuvy *= 2;
        uuvz *= 2;

        out.x = x + uvx + uuvx;
        out.y = y + uvy + uuvy;
        out.z = z + uvz + uuvz;

        return out;
    }

    /** Generates random unit vector within cone. */
    public static generateRandomUnitVectorWithinCone(
        coneDirection: ReadonlySimpleVector3,
        angleInRadians: number,
    ): SimpleVector3 {
        const cosAngle = Math.cos(angleInRadians);
        const theta = Math.random() * 2 * Math.PI;
        const z = cosAngle + Math.random() * (1 - cosAngle);
        const rootOneMinusZSquared = Math.sqrt(1 - z * z);
        const x = rootOneMinusZSquared * Math.cos(theta);
        const y = rootOneMinusZSquared * Math.sin(theta);

        const direction = new Vector4(x, y, z, 1);
        if (coneDirection.x !== 0 || coneDirection.y !== 0 || (coneDirection.z !== 1 && coneDirection.z !== -1)) {
            const rotateAxis = this.fromVec(coneDirection).cross(SimpleVector.FORWARD_3);
            rotateAxis.normalize();
            const rotateAngle = Math.acos(this.dot(coneDirection, SimpleVector.FORWARD_3));
            const rotationMatrix = Mat4.create();
            rotationMatrix.rotate(-rotateAngle, rotateAxis);

            return rotationMatrix.transformVector(direction);
        }
        if (coneDirection.z === -1) {
            direction.z *= -1;
        }

        return SimpleVector.clone3(direction);
    }

    /** Reflects the vector about the normal. */
    public static reflect<Result extends SimpleVector3>(
        vector: ReadonlySimpleVector3,
        normal: ReadonlySimpleVector3,
        result: Result,
    ): Result;
    /** Reflects the vector about the normal. */
    public static reflect(vector: ReadonlySimpleVector3, normal: ReadonlySimpleVector3): Vector3;
    public static reflect<Result extends SimpleVector3>(
        vector: Result,
        normal: ReadonlySimpleVector3,
        result = new Vector3(),
    ): Result {
        // Calculate the dot product of the vector and the normal
        const dotProduct = this.dot(vector, normal);

        // Calculate the reflection vector
        result.x = vector.x - 2 * dotProduct * normal.x;
        result.y = vector.y - 2 * dotProduct * normal.y;
        result.z = vector.z - 2 * dotProduct * normal.z;

        return result as unknown as Result;
    }

    /** Applies a rotation. */
    public static rotate(vector: SimpleVector3, axis: ReadonlySimpleVector3, angleInRadians: number): void {
        if (Math.random() < 2) {
            throw new Error("Not tested");
        }
        const sinAngle = Math.sin(-angleInRadians);
        const cosAngle = Math.cos(-angleInRadians);

        const result = this.fromVec(vector);

        result.cross(this.mulNum(axis, sinAngle)); // Rotation on local X

        result.add(result.mulNum(cosAngle)); // Rotation on local Z

        result.add(this.mulNum(axis, result.dot(this.mulNum(axis, 1 - cosAngle)))); // Rotation on local Y

        vector.x = result.x;
        vector.y = result.y;
        vector.z = result.z;
        // return this.cross(axis.mul(sinAngle)).add(           //Rotation on local X
        //     (this.mul(cosAngle)).add(                     //Rotation on local Z
        //         axis.mul(this.dot(axis.mul(1 - cosAngle))))); //Rotation on local Y
    }

    /** Whether both objects are equal. */
    public equals(vector: any): boolean {
        return Vector3.equals(this, vector);
    }

    /** Whether all components are zero. */
    public isZero(): boolean {
        return this.x === 0 && this.y === 0 && this.z === 0;
    }

    /** Euclidean distance. */
    public dist(vector: ReadonlySimpleVector3): number {
        return Vector3.dist(this, vector);
    }

    /** Angle between the vectors in radians. */
    public angle(v: ReadonlySimpleVector3): number {
        return Vector3.angle(this, v);
    }

    /** Returns the negated vector. */
    public getInverted(): Vector3;
    /** Returns the negated vector. */
    public getInverted<Vec extends SimpleVector3>(result: Vec): Vec;
    public getInverted(result: Vector3 = this.clone()): Vector3 {
        return Vector3.invert(result);
    }

    /** Returns the vector with absolute components. */
    public getAbs(): Vector3 {
        return new Vector3(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z));
    }

    /** Average of the components. */
    public get avg(): number {
        return this.sum / 3;
    }

    /** Divides the components by the given numbers. */
    public divNums(x: number, y: number, z: number): this {
        this.x /= x;
        this.y /= y;
        this.z /= z;

        return this;
    }

    /** Divides every component by a number. */
    public divNum(value: number): this {
        return this.divNums(value, value, value);
    }

    /** Divides component-wise. */
    public div(vector: ReadonlySimpleVector3): this {
        return this.divNums(vector.x, vector.y, vector.z);
    }

    /** Squared length of the vector (cheaper than `size`). */
    public static sizeSQ(vector: ReadonlySimpleVector3): number {
        return vector.x * vector.x + vector.y * vector.y + vector.z * vector.z;
    }

    /** Length of the vector. */
    public static size(vector: ReadonlySimpleVector3): number {
        return Math.sqrt(this.sizeSQ(vector));
    }

    /** Number of items. */
    public get length(): number {
        return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
    }

    /** Negates all components. */
    public invert(): this {
        return Vector3.invert(this);
    }

    public static invert<T extends SimpleVector3>(vec: T, result: T = vec): T {
        result.x = -vec.x;
        result.y = -vec.y;
        result.z = -vec.z;

        return result;
    }

    /** Whether both objects are equal. */
    public static equals(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3): boolean {
        if (vecA === vecB) {
            return true;
        }

        return vecA.x === vecB.x && vecA.y === vecB.y && vecA.z === vecB.z;
    }

    /** Returns a readable string representation. */
    public static toString(vector?: unknown, fixedSize?: number): string {
        if (this.isVector(vector)) {
            if (typeof fixedSize === "number") {
                return `[${vector.x.toFixed(fixedSize)}, ${vector.y.toFixed(fixedSize)}, ${
                    vector.z.toFixed(fixedSize)
                }]`;
            }

            return `[${vector.x}, ${vector.y}, ${vector.z}]`;
        }

        return String(vector);
    }

    public toString(fixedSize?: number): string {
        return Vector3.toString(this, fixedSize);
    }

    /** Creates outline min max. */
    public static createOutlineMinMax(points: readonly ReadonlySimpleVector3[]): ReadonlyMinMax3D {
        const min = {
            x: Infinity,
            y: Infinity,
            z: Infinity,
        };
        const max = {
            x: -Infinity,
            y: -Infinity,
            z: -Infinity,
        };

        points.forEach((p) => {
            if (p.x < min.x) {
                min.x = p.x;
            }
            if (p.y < min.y) {
                min.y = p.y;
            }
            if (p.z < min.z) {
                min.z = p.z;
            }
            if (p.x > max.x) {
                max.x = p.x;
            }
            if (p.y > max.y) {
                max.y = p.y;
            }
            if (p.z > max.z) {
                max.z = p.z;
            }
        });

        return { min, max };
    }

    /** Whether the vectors are equal within the tolerance. */
    public static equalsApproximately(
        vecA: ReadonlySimpleVector3,
        vecB: ReadonlySimpleVector3,
        EPSILON = 0.0000001,
    ): boolean {
        if (vecA === vecB) {
            return true;
        }

        const equal = (a: number, b: number): boolean =>
            Math.abs(a - b) <= EPSILON * Math.max(1, Math.abs(a), Math.abs(b));

        return equal(vecA.x, vecB.x) && equal(vecA.y, vecB.y) && equal(vecA.z, vecB.z);
    }

    /** Subtracts a vector component-wise. */
    public static sub(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3): Vector3;
    /** Subtracts a vector component-wise. */
    public static sub<T extends SimpleVector3>(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3, result?: T): T;
    public static sub<T extends SimpleVector3>(
        vecA: ReadonlySimpleVector3,
        vecB: ReadonlySimpleVector3,
        result: T = new Vector3() as unknown as T,
    ): T {
        result.x = vecA.x - vecB.x;
        result.y = vecA.y - vecB.y;
        result.z = vecA.z - vecB.z;

        return result;
    }

    /** Component-wise sum. */
    public static sum(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3): Vector3;
    /** Component-wise sum. */
    public static sum<T extends SimpleVector3>(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3, result?: T): T;
    public static sum<T extends SimpleVector3>(
        vecA: ReadonlySimpleVector3,
        vecB: ReadonlySimpleVector3,
        result: T = new Vector3() as unknown as T,
    ): T {
        result.x = vecA.x + vecB.x;
        result.y = vecA.y + vecB.y;
        result.z = vecA.z + vecB.z;

        return result;
    }

    /** Adds a number to every component. */
    public static sumNum(vecA: ReadonlySimpleVector3, val: number): Vector3;
    /** Adds a number to every component. */
    public static sumNum<T extends SimpleVector3>(vecA: ReadonlySimpleVector3, val: number, result?: T): T;
    public static sumNum<T extends SimpleVector3>(
        vecA: ReadonlySimpleVector3,
        val: number,
        result: T = new Vector3() as unknown as T,
    ): T {
        result.x = vecA.x + val;
        result.y = vecA.y + val;
        result.z = vecA.z + val;

        return result;
    }

    /** Dot product. */
    public static dot(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3): number {
        return vecA.x * vecB.x + vecA.y * vecB.y + vecA.z * vecB.z;
    }

    /** Multiplies component-wise. */
    public static mul(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3): Vector3;
    /** Multiplies component-wise. */
    public static mul<T extends SimpleVector3>(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3, result?: T): T;
    public static mul<T extends SimpleVector3>(
        vecA: ReadonlySimpleVector3,
        vecB: ReadonlySimpleVector3,
        result: T = new Vector3() as unknown as T,
    ): T {
        result.x = vecA.x * vecB.x;
        result.y = vecA.y * vecB.y;
        result.z = vecA.z * vecB.z;

        return result;
    }

    /** Multiplies every component by a number. */
    public static mulNum(vecA: ReadonlySimpleVector3, val: number): Vector3;
    /** Multiplies every component by a number. */
    public static mulNum<T extends SimpleVector3>(vecA: ReadonlySimpleVector3, val: number, result?: T): T;
    public static mulNum<T extends SimpleVector3>(
        vecA: ReadonlySimpleVector3,
        val: number,
        result: T = new Vector3() as unknown as T,
    ): T {
        result.x = vecA.x * val;
        result.y = vecA.y * val;
        result.z = vecA.z * val;

        return result;
    }

    /** Component-wise minimum. */
    public static min<T extends SimpleVector3>(
        vecA: ReadonlySimpleVector3,
        vecB: ReadonlySimpleVector3,
        result: T = new Vector3() as unknown as T,
    ): T {
        result.x = Math.min(vecA.x, vecB.x);
        result.y = Math.min(vecA.y, vecB.y);
        result.z = Math.min(vecA.z, vecB.z);

        return result;
    }

    /** Refracts the vector through a surface with the given normal. */
    public static refract<T extends SimpleVector3>(
        normal: ReadonlySimpleVector3,
        vector: ReadonlySimpleVector3,
        result: T = new Vector3() as unknown as T,
    ): ReadonlySimpleVector3 {
        return this.sub(
            vector,
            this.mulNum(normal, this.dot(vector, normal) * 2, result),
            result,
        );
    }

    /**
     * returns angle between two vectors
     */
    public static angle(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3): number {
        const dot = this.dot(vecA, vecB);
        const lenA = this.size(vecA);
        const lenB = this.size(vecB);
        const cos = dot / (lenA * lenB);

        return Math.acos(cos);
    }

    /** Component-wise maximum. */
    public static max<T extends SimpleVector3>(
        vecA: ReadonlySimpleVector3,
        vecB: ReadonlySimpleVector3,
        result: T = new Vector3() as unknown as T,
    ): T {
        result.x = Math.max(vecA.x, vecB.x);
        result.y = Math.max(vecA.y, vecB.y);
        result.z = Math.max(vecA.z, vecB.z);

        return result;
    }

    /** Creates from spherical coords. */
    public static createFromSphericalCoords(radius: number, phi: number, theta: number): Vector3 {
        const sinPhiRadius = Math.sin(phi) * radius;

        const x = sinPhiRadius * Math.sin(theta);
        const y = Math.cos(phi) * radius;
        const z = sinPhiRadius * Math.cos(theta);

        return new Vector3(x, y, z);
    }

    /** Squared distance. */
    public static distSqrt(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3): number {
        return (vecA.x - vecB.x) ** 2 + (vecA.y - vecB.y) ** 2 + (vecA.z - vecB.z) ** 2;
    }

    /** Euclidean distance. */
    public static dist(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3): number {
        return Math.sqrt(this.distSqrt(vecA, vecB));
    }

    /** Normalizes the vector to unit length (zero vectors stay zero). */
    public static normalize<T extends ReadonlySimpleVector3>(vec: ReadonlySimpleVector3, result: T): T;
    /** Normalizes the vector to unit length (zero vectors stay zero). */
    public static normalize<T extends SimpleVector3>(vec: T): T;
    public static normalize<T extends SimpleVector3>(vec: T, result: T = vec): T {
        const length = Math.sqrt(vec.x * vec.x + vec.y * vec.y + vec.z * vec.z);
        if (length === 0) {
            result.x = result.y = result.z = 0;
        } else {
            result.x = vec.x / length;
            result.y = vec.y / length;
            result.z = vec.z / length;
        }

        return result;
    }

    /** Type guard: whether the value has numeric vector components. */
    public static isVector<Item extends SimpleVector>(item: Item | any): item is SimpleVector3 {
        return Boolean(item && !isNaN(item.x) && !isNaN(item.y) && !isNaN(item.z));
    }

    /** Returns the components as an array. */
    public toArray(): ReadonlyTrinity<number> {
        return [this.x, this.y, this.z];
    }

    /** Sum of all values. */
    public get sum(): number {
        return this.x + this.y + this.z;
    }

    /** Maximal corner. */
    public get max(): number {
        return Math.max(this.x, this.y, this.z);
    }

    /** Minimal corner. */
    public get min(): number {
        return Math.min(this.x, this.y, this.z);
    }

    /** Returns the normalized (unit length) vector. */
    public getNormalized(): Vector3 {
        return this.clone().normalize();
    }

    /** Returns a copy. */
    public clone(): Vector3 {
        return new Vector3(this.x, this.y, this.z);
    }

    /** Normalizes the vector to unit length (zero vectors stay zero). */
    public normalize(): this {
        return Vector3.normalize(this);
    }

    /** Multiplies component-wise. */
    public mul(value: ReadonlySimpleVector3): this {
        return this.mulNums(value.x, value.y, value.z);
    }

    /** Multiplies every component by a number. */
    public mulNum(value: number): this {
        return this.mulNums(value, value, value);
    }

    /** Multiplies the components by the given numbers. */
    public mulNums(x: number, y: number, z: number): this {
        this.x *= x;
        this.y *= y;
        this.z *= z;

        return this;
    }

    /** Adds the given numbers to the components. */
    public addNums(x: number, y: number, z: number): this {
        this.x += x;
        this.y += y;
        this.z += z;

        return this;
    }

    /** Adds a number to every component. */
    public addNum(value: number): this {
        return this.addNums(value, value, value);
    }

    /** Adds a vector component-wise. */
    public add(vec: ReadonlySimpleVector3): this {
        return this.addNums(vec.x, vec.y, vec.z);
    }

    /**
     * Cross product of two vectors.
     *
     * @example crossStatic({x: 0, y: 0, z: -1}, {x: 1, y: 0, z: 0}) =>  {x: 0, y: -1, z: 0}
     * @param vecA
     * @param vecB
     * @param result
     */
    public static crossStatic(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3): Vector3;
    /**
     * Cross product of two vectors.
     *
     * @example crossStatic({x: 0, y: 0, z: -1}, {x: 1, y: 0, z: 0}) =>  {x: 0, y: -1, z: 0}
     * @param vecA
     * @param vecB
     * @param result
     */
    public static crossStatic<T extends SimpleVector3>(
        vecA: ReadonlySimpleVector3,
        vecB: ReadonlySimpleVector3,
        result?: T,
    ): T;

    /**
     * @example crossStatic({x: 0, y: 0, z: -1}, {x: 1, y: 0, z: 0}) =>  {x: 0, y: -1, z: 0}
     * @param vecA
     * @param vecB
     * @param result
     */
    public static crossStatic<T extends SimpleVector3>(
        vecA: ReadonlySimpleVector3,
        vecB: ReadonlySimpleVector3,
        result: T = new Vector3() as unknown as T,
    ): T {
        result.x = vecA.y * vecB.z - vecA.z * vecB.y;
        result.y = vecA.z * vecB.x - vecA.x * vecB.z;
        result.z = vecA.x * vecB.y - vecA.y * vecB.x;

        return result;
    }

    /** Cross product. */
    public cross(v: ReadonlySimpleVector3): Vector3 {
        return Vector3.crossStatic(this, v);
    }

    /** Dot product. */
    public dot(vector: ReadonlySimpleVector3): number {
        return Vector3.dot(this, vector);
    }

    /** Subtracts the given numbers from the components. */
    public subNums(x: number, y: number, z: number): this {
        this.x -= x;
        this.y -= y;
        this.z -= z;

        return this;
    }

    /** Subtracts a number from every component. */
    public subNum(value: number): this {
        return this.subNums(value, value, value);
    }

    /** Subtracts a vector component-wise. */
    public sub(vec: ReadonlySimpleVector3): this {
        return this.subNums(vec.x, vec.y, vec.z);
    }

    /** Replaces the stored data. */
    public setData(x: number, y: number, z: number): this {
        this.x = x;
        this.y = y;
        this.z = z;

        return this;
    }

    /** Sets the value. */
    public set(vec: ReadonlySimpleVector3): this {
        return this.setData(vec.x, vec.y, vec.z);
    }

    /** New 2D vector of the `x` and `y` components. */
    public get xy(): Vector2 {
        return new Vector2(this.x, this.y);
    }

    /** New 2D vector of the `y` and `x` components. */
    public get yx(): Vector2 {
        return new Vector2(this.y, this.x);
    }

    /** New 2D vector of the `y` and `z` components. */
    public get yz(): Vector2 {
        return new Vector2(this.y, this.z);
    }

    /** New 2D vector of the `z` and `y` components. */
    public get zy(): Vector2 {
        return new Vector2(this.z, this.y);
    }

    /** New 2D vector of the `x` and `z` components. */
    public get xz(): Vector2 {
        return new Vector2(this.x, this.z);
    }

    /** New 2D vector of the `z` and `x` components. */
    public get zx(): Vector2 {
        return new Vector2(this.z, this.x);
    }
}

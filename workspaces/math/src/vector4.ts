import type { ReadonlySimpleVector4, SimpleVector4 } from "@g43/types";
import type { Vector } from "./vector.ts";

// eslint-disable-next-line no-use-before-define
/** Mutable 4D vector. */
export class Vector4 implements SimpleVector4, Vector<SimpleVector4, Vector4> {
    /** X coordinate. */
    public x: number;
    /** Y coordinate. */
    public y: number;
    /** Z coordinate. */
    public z: number;
    /** W component (width for rectangles). */
    public w: number;
    /** Shared temporary vector (avoid holding references). */
    public static readonly TMP: Vector4 = new Vector4();

    /** Creates a zero vector. */
    public static createEmpty(): Vector4 {
        return new Vector4(0, 0, 0, 0);
    }
    /** Creates an instance from array. */
    public static fromArray(val: [number, number, number, number] | Float32Array): Vector4 {
        return new Vector4(val[0], val[1], val[2], val[3]);
    }

    /** Creates an instance from the given values. */
    public static from(valA: number, valB = valA, valC = valB, valD = valC): Vector4 {
        return new Vector4(valA, valB, valC, valD);
    }
    /** Creates a new `Vector4`. */
    public constructor(
        x = 0,
        y = 0,
        z = 0,
        w = 0,
    ) {
        this.x = x;
        this.y = y;
        this.z = z;
        this.w = w;
    }
    /** Returns a read only view of this vector. */
    public toReadonlyProxy(): ReadonlySimpleVector4 {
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
            get w(): number {
                return vec.w;
            },
        };
    }

    /** New zero vector. */
    public static get ZERO(): Vector4 {
        return new Vector4(0, 0, 0, 0);
    }

    /** Returns the negated vector. */
    public getInverted(): Vector4;
    /** Returns the negated vector. */
    public getInverted<Vec extends SimpleVector4>(result: Vec): Vec;
    public getInverted(result: Vector4 = this.clone()): Vector4 {
        return Vector4.invert(result);
    }

    /** Euclidean distance. */
    public dist(vector: ReadonlySimpleVector4): number {
        return Vector4.dist(this, vector);
    }

    /** Dot product. */
    public dot(vector: ReadonlySimpleVector4): number {
        return Vector4.dot(this, vector);
    }

    public static dot(vecA: ReadonlySimpleVector4, vecB: ReadonlySimpleVector4): number {
        return vecA.x * vecB.x + vecA.y * vecB.y + vecA.z * vecB.z + vecA.w * vecB.w;
    }

    /** Angle between the vectors in radians. */
    public angle(vector: ReadonlySimpleVector4): number {
        const dot = Vector4.dot(this, vector);
        const lenA = Vector4.size(this);
        const lenB = Vector4.size(vector);
        const cos = dot / (lenA * lenB);

        return Math.acos(cos);
    }

    /** Whether both objects are equal. */
    public equals(vector: any): boolean {
        return Vector4.equals(this, vector);
    }

    /** Whether all components are zero. */
    public isZero(): boolean {
        return this.x === 0 && this.y === 0 && this.z === 0;
    }

    /** Negates all components. */
    public static invert<T extends SimpleVector4>(vec: T, result: T = vec): T {
        result.x = -vec.x;
        result.y = -vec.y;
        result.z = -vec.z;
        result.w = -vec.w;

        return result;
    }

    /** New vector with all components set to 1. */
    public static get ONE(): Vector4 {
        return new Vector4(1, 1, 1, 1);
    }

    /** Average of the components. */
    public get avg(): number {
        return (this.x + this.y + this.z + this.w) / 4;
    }

    /** Squared length of the vector (cheaper than `size`). */
    public static sizeSQ(vec: ReadonlySimpleVector4): number {
        return vec.x * vec.x + vec.y * vec.y + vec.z * vec.z + vec.w * vec.w;
    }

    /** Length of the vector. */
    public static size(vec: ReadonlySimpleVector4): number {
        return Math.sqrt(Vector4.sizeSQ(vec));
    }

    /** Number of items. */
    public get length(): number {
        return Vector4.size(this);
    }

    /** Whether both objects are equal. */
    public static equals(vecA: ReadonlySimpleVector4, vecB: ReadonlySimpleVector4): boolean {
        if (vecA === vecB) {
            return true;
        }

        return vecA.x === vecB.x && vecA.y === vecB.y && vecA.z === vecB.z && vecA.w === vecB.w;
    }

    /** Whether the vectors are equal within the tolerance. */
    public static equalsApproximately(
        vecA: ReadonlySimpleVector4,
        vecB: ReadonlySimpleVector4,
        EPSILON = 0.0000001,
    ): boolean {
        if (vecA === vecB) {
            return true;
        }

        const equal = (a: number, b: number): boolean =>
            Math.abs(a - b) <= EPSILON * Math.max(1, Math.abs(a), Math.abs(b));

        return equal(vecA.x, vecB.x) && equal(vecA.y, vecB.y) && equal(vecA.z, vecB.z) && equal(vecA.w, vecB.w);
    }

    /** Component-wise minimum. */
    public static min(vecA: ReadonlySimpleVector4, vecB: ReadonlySimpleVector4): Vector4 {
        return new Vector4(
            Math.min(vecA.x, vecB.x),
            Math.min(vecA.y, vecB.y),
            Math.min(vecA.z, vecB.z),
            Math.min(vecA.w, vecB.w),
        );
    }

    /** Component-wise maximum. */
    public static max(vecA: ReadonlySimpleVector4, vecB: ReadonlySimpleVector4): Vector4 {
        return new Vector4(
            Math.max(vecA.x, vecB.x),
            Math.max(vecA.y, vecB.y),
            Math.max(vecA.z, vecB.z),
            Math.max(vecA.w, vecB.w),
        );
    }

    /** Euclidean distance. */
    public static dist(vecA: ReadonlySimpleVector4, vecB: ReadonlySimpleVector4): number {
        return Math.sqrt(
            (vecA.x - vecB.x) ** 2 +
                (vecA.y - vecB.y) ** 2 +
                (vecA.z - vecB.z) ** 2 +
                (vecA.w - vecB.w) ** 2,
        );
    }

    /** Divides the components by the given numbers. */
    public divNums(x: number, y: number, z: number, w: number): this {
        this.x /= x;
        this.y /= y;
        this.z /= z;
        this.w /= w;

        return this;
    }

    /** Divides every component by a number. */
    public divNum(value: number): this {
        return this.divNums(value, value, value, value);
    }

    /** Divides component-wise. */
    public div(value: ReadonlySimpleVector4): this {
        return this.divNums(value.x, value.y, value.z, value.w);
    }

    /** Sum of all values. */
    public get sum(): number {
        return this.x + this.y + this.z + this.w;
    }

    /** Maximal corner. */
    public get max(): number {
        return Math.max(this.x, this.y, this.z, this.w);
    }

    /** Minimal corner. */
    public get min(): number {
        return Math.min(this.x, this.y, this.z, this.w);
    }

    /** Type guard: whether the value has numeric vector components. */
    public static isVector(item: any): item is SimpleVector4 {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return,@typescript-eslint/no-unsafe-member-access
        return Boolean(item && !isNaN(item.x) && !isNaN(item.y) && !isNaN(item.z) && !isNaN(item.w));
    }

    /** Returns the components as an array. */
    public toArray(): [x: number, y: number, z: number, w: number] {
        return [this.x, this.y, this.z, this.w];
    }

    /** Returns the normalized (unit length) vector. */
    public getNormalized(): Vector4 {
        return this.clone().normalize();
    }

    /** Returns a copy. */
    public clone(): Vector4 {
        return new Vector4(this.x, this.y, this.z, this.w);
    }

    /** Normalizes the vector to unit length (zero vectors stay zero). */
    public static normalize<T extends SimpleVector4>(vec: T, result: T = vec): T {
        const length = Math.sqrt(vec.x * vec.x + vec.y * vec.y + vec.z * vec.z + vec.w * vec.w);
        result.x /= length;
        result.y /= length;
        result.z /= length;
        result.w /= length;

        return result;
    }

    public normalize(): this {
        return Vector4.normalize(this);
    }

    /** Multiplies the components by the given numbers. */
    public mulNums(x: number, y: number, z: number, w: number): this {
        this.x *= x;
        this.y *= y;
        this.z *= z;
        this.w *= w;

        return this;
    }

    /** Multiplies every component by a number. */
    public mulNum(value: number): this {
        return this.mulNums(value, value, value, value);
    }

    /** Multiplies component-wise. */
    public mul(value: ReadonlySimpleVector4): this {
        return this.mulNums(value.x, value.y, value.z, value.w);
    }

    /** Adds the given numbers to the components. */
    public addNums(x: number, y: number, z: number, w: number): this {
        this.x += x;
        this.y += y;
        this.z += z;
        this.w += w;

        return this;
    }

    /** Adds a number to every component. */
    public addNum(value: number): this {
        return this.addNums(value, value, value, value);
    }

    /** Adds a vector component-wise. */
    public add(vec: ReadonlySimpleVector4): this {
        return this.addNums(vec.x, vec.y, vec.z, vec.w);
    }

    /** Subtracts the given numbers from the components. */
    public subNums(x: number, y: number, z: number, w: number): this {
        this.x -= x;
        this.y -= y;
        this.z -= z;
        this.w -= w;

        return this;
    }

    /** Subtracts a number from every component. */
    public subNum(value: number): this {
        return this.subNums(value, value, value, value);
    }

    /** Subtracts a vector component-wise. */
    public sub(vec: ReadonlySimpleVector4): this {
        return this.subNums(vec.x, vec.y, vec.z, vec.w);
    }

    /** Replaces the stored data. */
    public setData(x: number, y: number, z: number, w: number): this {
        this.x = x;
        this.y = y;
        this.z = z;
        this.w = w;

        return this;
    }

    /** Negates all components. */
    public invert(): this {
        return Vector4.invert(this, this);
    }

    /** Returns the vector with absolute components. */
    public getAbs(): Vector4 {
        return new Vector4(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z), Math.abs(this.w));
    }

    /** Sets the value. */
    public set(vec: ReadonlySimpleVector4): this {
        return this.setData(vec.x, vec.y, vec.z, vec.w);
    }
}

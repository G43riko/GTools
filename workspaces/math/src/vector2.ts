import type { ReadonlyMinMax2D, ReadonlyPair, ReadonlySimpleVector2, SimpleVector2 } from "@g43/types";
import type { Vector } from "./vector.ts";

/**
 * A 2D vector class for mathematical operations.
 *
 * This class provides a comprehensive set of methods for 2D vector operations,
 * including addition, subtraction, multiplication, division, dot product, cross product,
 * normalization, rotation, and more.
 *
 * @implements {SimpleVector2} - Basic x,y interface
 * @implements {Vector<SimpleVector2, Vector2>} - Vector interface
 *
 * @example
 * ```ts
 * import {assertEquals, assert} from "@std/assert";
 * // Create a new vector
 * const vec = new Vector2(3, 4);
 *
 * // Calculate the length
 * const length = vec.length;
 * assertEquals(length, 5);
 *
 * // Normalize the vector
 * const normalized = vec.getNormalized();
 *
 * // Perform vector operations
 * const vec2 = new Vector2(1, 2);
 * const sum = vec.add(vec2);
 * assert(Vector2.equals(sum, new Vector2(4, 6)));
 *
 * const dot = vec.dot(vec2);
 * assertEquals(dot, 16);
 * ```
 */
export class Vector2 implements SimpleVector2, Vector<SimpleVector2, Vector2> {
    public x: number;
    public y: number;
    /** Creates a zero vector. */
    public static createEmpty(): Vector2 {
        return new Vector2(0, 0);
    }

    /** Creates a copy of a vector. */
    public static fromVec(vec: ReadonlySimpleVector2): Vector2 {
        return new Vector2(vec.x, vec.y);
    }

    /** Creates a new `Vector2`. */
    public constructor(
        x = 0,
        y = 0,
    ) {
        this.x = x;
        this.y = y;
    }

    /** Returns a read only view of this vector. */
    public toReadonlyProxy(): ReadonlySimpleVector2 {
        // deno-lint-ignore no-this-alias
        const vec = this;
        return {
            get x(): number {
                return vec.x;
            },
            get y(): number {
                return vec.y;
            },
        };
    }
    /** Returns a perpendicular vector. */
    public perpendicular(): Vector2 {
        return new Vector2(this.y, -this.x);
    }

    /**
     * Check if this vector equals another vector.
     */
    public equals(vector: unknown): boolean {
        if (!Vector2.isVector(vector)) {
            return false;
        }
        return Vector2.equals(this, vector);
    }
    /**
     * Dot product of this vector and another.
     */
    public dot(vector: ReadonlySimpleVector2): number {
        return Vector2.dot(this, vector);
    }
    /**
     * Distance between this vector and another.
     * @example
     * ```ts
     * import {assertEquals} from "@std/assert";
     *
     * assertEquals(new Vector2(0, 0).dist(new Vector2(5, 0)), 5);
     * assertEquals(new Vector2(0, 0).dist(new Vector2(0, 5)), 5);
     * ```
     */
    public dist(vector: ReadonlySimpleVector2): number {
        return Vector2.dist(this, vector);
    }
    /**
     * Convert this vector to an array.
     */
    public toArray(): ReadonlyPair<number> {
        return [this.x, this.y];
    }
    /**
     * Calculate the angle between this vector and another.
     */
    public angle(v: ReadonlySimpleVector2): number {
        return Vector2.angle(this, v);
    }

    /**
     * Creates a new Vector2 instance from a given angle.
     * The angle is interpreted in radians and used to calculate the x and y components
     * of the vector using the cosine and sine of the angle, respectively.
     *
     * @param angle - The angle in radians to calculate the vector's components.
     * @return A new Vector2 instance representing the direction of the given angle.
     */
    public static fromAngle(angle: number): Vector2 {
        return new Vector2(Math.cos(angle), Math.sin(angle));
    }

    /** Cross product. */
    public cross(vector: ReadonlySimpleVector2): number {
        return Vector2.cross(this, vector);
    }

    /**
     * Rotate point around anchor
     * @param angle - rotation angle in radians
     * @param point
     */
    public static rotate(angle: number, point: ReadonlySimpleVector2, anchor?: ReadonlySimpleVector2): Vector2 {
        const anchorX = anchor?.x ?? 0;
        const anchorY = anchor?.y ?? 0;
        const sinAngle = Math.sin(angle);
        const cosAngle = Math.cos(angle);
        const x = cosAngle * (point.x - anchorX) - sinAngle * (point.y - anchorY) + anchorX;
        const y = sinAngle * (point.x - anchorX) + cosAngle * (point.y - anchorY) + anchorY;

        return new Vector2(x, y);
    }

    /**
     * @param angle - rotation angle in radians
     * @param anchor
     */
    public rotate(angle: number, anchor?: ReadonlySimpleVector2): Vector2 {
        return Vector2.rotate(angle, this, anchor);
    }

    /** Returns a readable string representation. */
    public toString(): string {
        return Vector2.toString(this);
    }
    public static toString(vector?: unknown, toFixed = NaN): string {
        if (Vector2.isVector(vector)) {
            if (!isNaN(toFixed)) {
                return `[${vector.x.toFixed(toFixed)}, ${vector.y.toFixed(toFixed)}]`;
            }

            return `[${vector.x}, ${vector.y}]`;
        }

        return String(vector);
    }

    /** Length of the vector. */
    public static sizeOf<T extends SimpleVector2>(
        points: readonly ReadonlySimpleVector2[],
        result: T = new Vector2() as unknown as T,
    ): T {
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        points.forEach((point) => {
            if (point.x < minX) {
                minX = point.x;
            }
            if (point.y < minY) {
                minY = point.y;
            }
            if (point.x > maxX) {
                maxX = point.x;
            }
            if (point.y > maxY) {
                maxY = point.y;
            }
        });
        result.x = maxX - minX;
        result.y = maxY - minY;

        return result;
    }

    /**
     * @deprecated use {@link Vector2.center} instead
     * @param points
     */
    public static average(points: ReadonlySimpleVector2[]): ReadonlySimpleVector2 {
        if (points.length === 0) {
            throw new Error("Cannot calculate average of empty array");
        }
        const result = { x: 0, y: 0 };
        points.forEach((point) => {
            result.x += point.x;
            result.y += point.y;
        });
        result.x /= points.length;
        result.y /= points.length;

        return result;
    }
    /** Returns the average of the points. */
    public static center<T extends SimpleVector2>(
        points: readonly ReadonlySimpleVector2[],
        result: T = new Vector2() as unknown as T,
    ): T {
        // Accumulate in locals instead of writing `result` fields on every step (see vector2.bench.ts).
        let x = 0;
        let y = 0;
        for (let i = 0; i < points.length; i++) {
            x += points[i].x;
            y += points[i].y;
        }
        result.x = x / points.length;
        result.y = y / points.length;

        return result;
    }

    /** New zero vector. */
    public static get ZERO(): Vector2 {
        return new Vector2(0, 0);
    }

    /** New unit vector pointing up. */
    public static get UP(): Vector2 {
        return new Vector2(0, 1);
    }

    /** New unit vector pointing left. */
    public static get LEFT(): Vector2 {
        return new Vector2(-1, 0);
    }

    /** New unit vector pointing down. */
    public static get DOWN(): Vector2 {
        return new Vector2(0, -1);
    }

    /** New unit vector pointing right. */
    public static get RIGHT(): Vector2 {
        return new Vector2(1, 0);
    }

    /** New vector with all components set to 1. */
    public static get ONE(): Vector2 {
        return new Vector2(1, 1);
    }

    /**
     * Get the absolute value of this vector's components.
     */
    public getAbs(): Vector2;
    /**
     * Get the absolute value of this vector's components.
     */
    public getAbs<Vec extends SimpleVector2>(result: Vec): Vec;
    /**
     * Get the absolute value of this vector's components.
     */
    public getAbs(result = new Vector2()): Vector2 {
        result.x = Math.abs(this.x);
        result.y = Math.abs(this.y);

        return result;
    }
    /**
     * Invert the direction of this vector.
     */
    public invert(): this {
        this.x = -this.x;
        this.y = -this.y;

        return this;
    }

    /**
     * Calculate the average of the vector components.
     * @example
     * ```ts
     * import {assertEquals} from "@std/assert";
     *
     * assertEquals(new Vector2(5, 0).avg, 2.5);
     * assertEquals(new Vector2(0, 5).avg, 2.5);
     * ```
     */
    public get avg(): number {
        const sum = this.sum;
        if (sum === 0) {
            return 0;
        }
        return sum / 2;
    }

    /**
     * Sum of the vector components.
     */
    public get sum(): number {
        return this.x + this.y;
    }
    /**
     * Maximum value among the vector components.
     */
    public get max(): number {
        return Math.max(this.x, this.y);
    }
    /**
     * Minimum value among the vector components.
     */
    public get min(): number {
        return Math.min(this.x, this.y);
    }
    /**
     * Create a Vector2 from an array.
     */
    public static fromArray(val: ReadonlyPair<number> | Float32Array): Vector2 {
        return new Vector2(val[0], val[1]);
    }
    /**
     * Calculate the magnitude (length) of the vector.
     */
    public get length(): number {
        return Vector2.size(this);
    }
    /**
     * Check if two vectors are equal.
     */
    public static equals(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): boolean {
        if (vecA === vecB) {
            return true;
        }

        return vecA.x === vecB.x && vecA.y === vecB.y;
    }

    /**
     * Subtract two vectors.
     */
    public static sub(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): Vector2;
    /**
     * Subtract two vectors.
     */
    public static sub<T extends SimpleVector2>(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2, result?: T): T;

    /**
     * Subtract two vectors.
     */
    public static sub<T extends SimpleVector2>(
        vecA: ReadonlySimpleVector2,
        vecB: ReadonlySimpleVector2,
        result: T = new Vector2() as unknown as T,
    ): T {
        result.x = vecA.x - vecB.x;
        result.y = vecA.y - vecB.y;

        return result;
    }

    /**
     * Calculates the scalar cross product (determinant) of two 2D vectors.
     *
     * @param {ReadonlySimpleVector2} vecA - The first vector operand.
     * @param {ReadonlySimpleVector2} vecB - The second vector operand.
     * @return {number} The scalar result of the cross product.
     */
    public static cross(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): number {
        return vecA.x * vecB.y - vecA.y * vecB.x;
    }

    /**
     * Calculate the dot product of two vectors.
     */
    public static dot(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): number {
        return vecA.x * vecB.x + vecA.y * vecB.y;
    }

    /** Squared length of the vector (cheaper than `size`). */
    public static sizeSQ(vector: ReadonlySimpleVector2): number {
        return vector.x * vector.x + vector.y * vector.y;
    }

    /** Length of the vector. */
    public static size(vec: ReadonlySimpleVector2): number {
        return Math.sqrt(Vector2.sizeSQ(vec));
    }

    /**
     * Linear interpolation between `start` (ratio `0`) and `end` (ratio `1`).
     *
     * @example
     * ```ts
     *  import { assertEquals } from "jsr:@std/assert";
     *
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 0) }, { x: 0, y: 0 });
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 0.25) }, { x: 2.5, y: 2.5 });
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 0.5) }, { x: 5, y: 5 });
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 0.75) }, { x: 7.5, y: 7.5 });
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 1) }, { x: 10, y: 10 });
     * ```
     * @param start
     * @param end
     * @param ratio
     * @param result
     * @returns
     */
    public static lerp(start: ReadonlySimpleVector2, end: ReadonlySimpleVector2, ratio: number): Vector2;
    /**
     * Linear interpolation between `start` (ratio `0`) and `end` (ratio `1`).
     *
     * @example
     * ```ts
     *  import { assertEquals } from "jsr:@std/assert";
     *
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 0) }, { x: 0, y: 0 });
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 0.25) }, { x: 2.5, y: 2.5 });
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 0.5) }, { x: 5, y: 5 });
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 0.75) }, { x: 7.5, y: 7.5 });
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 1) }, { x: 10, y: 10 });
     * ```
     * @param start
     * @param end
     * @param ratio
     * @param result
     * @returns
     */
    public static lerp<T extends SimpleVector2>(
        start: ReadonlySimpleVector2,
        end: ReadonlySimpleVector2,
        ratio: number,
        result?: T,
    ): T;
    /**
     * @example
     * ```ts
     *  import { assertEquals } from "jsr:@std/assert";
     *
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 0) }, { x: 0, y: 0 });
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 0.25) }, { x: 2.5, y: 2.5 });
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 0.5) }, { x: 5, y: 5 });
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 0.75) }, { x: 7.5, y: 7.5 });
     *  assertEquals({ ...Vector2.lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 1) }, { x: 10, y: 10 });
     * ```
     * @param start
     * @param end
     * @param ratio
     * @param result
     * @returns
     */
    public static lerp<T extends SimpleVector2>(
        start: ReadonlySimpleVector2,
        end: ReadonlySimpleVector2,
        ratio: number,
        result: T = new Vector2() as unknown as T,
    ): T {
        result.x = start.x + (end.x - start.x) * ratio;
        result.y = start.y + (end.y - start.y) * ratio;

        return result;
    }

    /** Returns the vector with absolute components. */
    public static getAbs(vec: ReadonlySimpleVector2): Vector2;
    /** Returns the vector with absolute components. */
    public static getAbs<T extends SimpleVector2>(vec: ReadonlySimpleVector2, result?: T): T;
    public static getAbs<T extends SimpleVector2>(
        vec: ReadonlySimpleVector2,
        result: T = new Vector2() as unknown as T,
    ): T {
        result.x = Math.abs(vec.x);
        result.y = Math.abs(vec.y);

        return result;
    }

    /** Creates an instance from the given values. */
    public static from(valA: number, valB = valA): Vector2 {
        return new Vector2(valA, valB);
    }

    /**
     * returns angle between two vectors
     */
    public static angle(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): number {
        const dot = Vector2.dot(vecA, vecB);
        const lenA = Vector2.size(vecA);
        const lenB = Vector2.size(vecB);
        const cos = dot / (lenA * lenB);

        return Math.acos(cos);
    }

    /** Whether this is visible. */
    public static isVisible(
        obsX: number,
        obsY: number,
        angle: number,
        cutOff: number,
        px: number,
        py: number,
    ): boolean {
        return angle - Math.atan2(
                    py - obsY,
                    px - obsX,
                ) <= cutOff;
    }

    /** Creates outline min max. */
    public static createOutlineMinMax(points: readonly ReadonlySimpleVector2[]): ReadonlyMinMax2D {
        const min = {
            x: Infinity,
            y: Infinity,
        };
        const max = {
            x: -Infinity,
            y: -Infinity,
        };

        points.forEach((p) => {
            if (p.x < min.x) {
                min.x = p.x;
            }
            if (p.y < min.y) {
                min.y = p.y;
            }
            if (p.x > max.x) {
                max.x = p.x;
            }
            if (p.y > max.y) {
                max.y = p.y;
            }
        });

        return { min, max };
    }

    /** Angle of the line from the first to the second point in radians. */
    public static angleBetweenPoints(
        obsX: number,
        obsY: number,
        px1: number,
        py1: number,
        px2: number,
        py2: number,
    ): number {
        return Math.atan2(
            py1 - obsY,
            px1 - obsX,
        ) - Math.atan2(
            py2 - obsY,
            px2 - obsX,
        );
    }

    /** Type guard: whether the value has numeric vector components. */
    public static isVector(vec: unknown): vec is SimpleVector2 {
        return (
            vec !== null &&
            typeof vec === "object" &&
            "x" in vec &&
            "y" in vec &&
            typeof (vec as SimpleVector2).x === "number" &&
            typeof (vec as SimpleVector2).y === "number"
        );
    }

    /** Component-wise sum. */
    public static sum(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): Vector2;
    /** Component-wise sum. */
    public static sum<T extends SimpleVector2>(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2, result?: T): T;
    public static sum<T extends SimpleVector2>(
        vecA: ReadonlySimpleVector2,
        vecB: ReadonlySimpleVector2,
        result: T = new Vector2() as unknown as T,
    ): T {
        result.x = vecA.x + vecB.x;
        result.y = vecA.y + vecB.y;

        return result;
    }

    /** Component-wise minimum. */
    public static min(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): Vector2;
    /** Component-wise minimum. */
    public static min<Vec extends SimpleVector2>(
        vecA: ReadonlySimpleVector2,
        vecB: ReadonlySimpleVector2,
        result: Vec,
    ): Vec;
    public static min(
        vecA: ReadonlySimpleVector2,
        vecB: ReadonlySimpleVector2,
        result = new Vector2(),
    ): Vector2 {
        return result.setData(Math.min(vecA.x, vecB.x), Math.min(vecA.y, vecB.y));
    }

    /** Component-wise maximum. */
    public static max(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): Vector2;
    /** Component-wise maximum. */
    public static max<Vec extends SimpleVector2>(
        vecA: ReadonlySimpleVector2,
        vecB: ReadonlySimpleVector2,
        result: Vec,
    ): Vec;
    public static max(
        vecA: ReadonlySimpleVector2,
        vecB: ReadonlySimpleVector2,
        result = new Vector2(),
    ): Vector2 {
        return result.setData(Math.max(vecA.x, vecB.x), Math.max(vecA.y, vecB.y));
    }
    /**
     * Calculate the distance between two vectors.
     */
    public static dist(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): number {
        return Math.sqrt(Vector2.sqrtDist(vecA, vecB));
    }

    /**
     * Squared distance of two vectors.
     *
     * @param vecA
     * @param vecB
     * @returns
     * @example
     * ```ts
     * import {assertEquals} from "@std/assert";
     *
     * assertEquals(Vector2.sqrtDist(new Vector2(0, 0), new Vector2(5, 0)), 25);
     * assertEquals(Vector2.sqrtDist(new Vector2(0, 0), new Vector2(0, 5)), 25);
     * ```
     */
    public static sqrtDist(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): number {
        return (vecA.x - vecB.x) ** 2 + (vecA.y - vecB.y) ** 2;
    }

    /** Whether all components are zero. */
    public isZero(): boolean {
        return this.x === 0 && this.y === 0;
    }

    /** Returns a copy. */
    public clone(): Vector2 {
        return new Vector2(this.x, this.y);
    }

    /** Returns the normalized (unit length) vector. */
    public getNormalized(): Vector2;
    /** Returns the normalized (unit length) vector. */
    public getNormalized<Vec extends SimpleVector2>(result: Vec): Vec;
    public getNormalized(result: Vector2 = this.clone()): Vector2 {
        return Vector2.normalize(this, result);
    }

    /** Returns the negated vector. */
    public getInverted(): Vector2;
    /** Returns the negated vector. */
    public getInverted<Vec extends SimpleVector2>(result: Vec): Vec;
    public getInverted(result: Vector2 = this.clone()): Vector2 {
        return Vector2.invert(this, result);
    }

    /**
     * Normalize a vector.
     */
    public normalize(): this {
        return Vector2.normalize(this, this);
    }

    /**
     * Normalize a vector.
     */
    public static normalize<T extends SimpleVector2>(vec: T): T;
    /**
     * Normalize a vector.
     */
    public static normalize<T extends SimpleVector2>(vec: SimpleVector2, result: T): T;
    /**
     * Normalize a vector.
     */
    public static normalize<T extends SimpleVector2>(vec: T, result: T = vec): T {
        const length = Vector2.size(vec);
        if (length === 0) {
            result.x = 0;
            result.y = 0;
        } else {
            result.x = vec.x / length;
            result.y = vec.y / length;
        }

        return result;
    }

    /**
     * Invert a vector.
     */
    public static invert(vec: ReadonlySimpleVector2): Vector2;
    /**
     * Invert a vector.
     */
    public static invert<T extends SimpleVector2>(vec: ReadonlySimpleVector2, result?: T): T;
    /**
     * Invert a vector.
     */
    public static invert<T extends SimpleVector2>(vec: T, result: T = vec): T {
        result.x = -vec.x;
        result.y = -vec.y;

        return result;
    }

    /**
     * Multiply a vector by a scalar.
     */
    public static mulNum(vecA: ReadonlySimpleVector2, val: number): Vector2;
    /**
     * Multiply a vector by a scalar.
     */
    public static mulNum<T extends SimpleVector2>(vecA: ReadonlySimpleVector2, val: number, result?: T): T;
    public static mulNum<T extends SimpleVector2>(
        vecA: ReadonlySimpleVector2,
        val: number,
        result: T = new Vector2() as unknown as T,
    ): T {
        result.x = vecA.x * val;
        result.y = vecA.y * val;

        return result;
    }

    /** Adds a number to every component. */
    public static sumNum(vecA: ReadonlySimpleVector2, val: number): Vector2;
    /** Adds a number to every component. */
    public static sumNum<T extends SimpleVector2>(vecA: ReadonlySimpleVector2, val: number, result?: T): T;
    public static sumNum<T extends SimpleVector2>(
        vecA: ReadonlySimpleVector2,
        val: number,
        result: T = new Vector2() as unknown as T,
    ): T {
        result.x = vecA.x + val;
        result.y = vecA.y + val;

        return result;
    }

    /** Multiplies the components by the given numbers. */
    public mulNums(x: number, y: number): this {
        this.x *= x;
        this.y *= y;

        return this;
    }
    /**
     * Multiply a vector by a scalar.
     */
    public mulNum(value: number): this {
        return this.mulNums(value, value);
    }

    /** Multiplies component-wise. */
    public mul(value: ReadonlySimpleVector2): this {
        return this.mulNums(value.x, value.y);
    }

    /** Adds the given numbers to the components. */
    public addNums(x: number, y: number): this {
        this.x += x;
        this.y += y;

        return this;
    }
    /**
     * Add a scalar to a vector.
     */
    public addNum(value: number): this {
        return this.addNums(value, value);
    }

    /** Adds a vector component-wise. */
    public add(value: ReadonlySimpleVector2): this {
        return this.addNums(value.x, value.y);
    }

    /** Subtracts the given numbers from the components. */
    public subNums(x: number, y: number): this {
        this.x -= x;
        this.y -= y;

        return this;
    }

    /** Subtracts a number from every component. */
    public subNum(value: number): this {
        return this.subNums(value, value);
    }

    /** Subtracts a vector component-wise. */
    public sub(value: ReadonlySimpleVector2): this {
        return this.subNums(value.x, value.y);
    }

    /** Divides the components by the given numbers. */
    public divNums(x: number, y: number): this {
        this.x /= x;
        this.y /= y;

        return this;
    }

    /** Divides every component by a number. */
    public divNum(value: number): this {
        return this.divNums(value, value);
    }

    /** Divides component-wise. */
    public div(value: ReadonlySimpleVector2): this {
        return this.divNums(value.x, value.y);
    }
    /**
     * Set the vector components.
     */
    public setData(x: number, y: number): this {
        this.x = x;
        this.y = y;

        return this;
    }

    /**
     * Set the vector components from another vector.
     */
    public set(vec: ReadonlySimpleVector2): this {
        return this.setData(vec.x, vec.y);
    }

    /** Cross product of a scalar and a vector. */
    public static crossNum(num: number, vec: ReadonlySimpleVector2): Vector2;
    /** Cross product of a scalar and a vector. */
    public static crossNum<T extends SimpleVector2>(num: number, vec: ReadonlySimpleVector2, result?: T): T;
    public static crossNum<T extends SimpleVector2>(
        num: number,
        vec: ReadonlySimpleVector2,
        result: T = new Vector2() as unknown as T,
    ): T {
        result.x = -num * vec.y;
        result.y = num * vec.x;

        return result;
    }
}

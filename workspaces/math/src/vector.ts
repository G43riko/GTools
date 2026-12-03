import type { SimpleVector2 } from "@g43/types";

/** Common API of the vector classes. */
export interface Vector<T extends SimpleVector2, S extends T> {
    /** Number of items. */
    readonly length: number;

    /** Average of the components. */
    readonly avg: number;

    /** Minimal corner. */
    readonly min: number;

    /** Maximal corner. */
    readonly max: number;

    /** Sum of all values. */
    readonly sum: number;

    /** Returns a copy. */
    clone(): S;

    /** Returns the vector with absolute components. */
    getAbs(): S;

    /** Negates all components. */
    invert(): this;

    /** Returns the negated vector. */
    getInverted(): S;

    /** Normalizes the vector to unit length (zero vectors stay zero). */
    normalize(): this;

    /** Returns the normalized (unit length) vector. */
    getNormalized(): S;

    /** Sets the value. */
    set(vec: T): this;

    /** Replaces the stored data. */
    setData(...data: number[]): this;

    /** Whether all components are zero. */
    isZero(): boolean;

    /** Angle between the vectors in radians. */
    angle(v: T): number;

    /** Whether both objects are equal. */
    equals(v: T): boolean;

    /** Dot product. */
    dot(v: T): number;

    /** Euclidean distance. */
    dist(v: T): number;

    /** Returns the components as an array. */
    toArray(): readonly number[];

    /** Returns a read only view of this vector. */
    toReadonlyProxy(): Readonly<T>;

    /** Adds the given numbers to the components. */
    addNums(...values: number[]): this;

    /** Adds a number to every component. */
    addNum(value: number): this;

    /** Adds a vector component-wise. */
    add(value: T): this;

    /** Subtracts the given numbers from the components. */
    subNums(...values: number[]): this;

    /** Subtracts a number from every component. */
    subNum(value: number): this;

    /** Subtracts a vector component-wise. */
    sub(value: T): this;

    /** Multiplies the components by the given numbers. */
    mulNums(...values: number[]): this;

    /** Multiplies every component by a number. */
    mulNum(value: number): this;

    /** Multiplies component-wise. */
    mul(value: T): this;

    /** Divides the components by the given numbers. */
    divNums(...values: number[]): this;

    /** Divides every component by a number. */
    divNum(value: number): this;

    /** Divides component-wise. */
    div(value: T): this;
}

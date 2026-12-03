import { AbstractArrayHolder } from "./abstract-array-holder.ts";

/** A 4-bit unsigned integer. */
export type NibbleType = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;

/** Returns the lower 4 bits of a byte. */
const getLowerNibble = (byte: number): NibbleType => (byte & 0x0F) as NibbleType;
/** Returns the upper 4 bits of a byte. */
const getUpperNibble = (byte: number): NibbleType => ((byte >> 4) & 0x0F) as NibbleType;
/** Packs two nibbles into one byte. */
const combineNibbles = (upper: number, lower: number): number => ((upper & 0x0F) << 4) | (lower & 0x0F);

/**
 * Stores two 4-bit values ({@link NibbleType}) per array element.
 *
 * Nibble `2 * i` is stored in the upper and nibble `2 * i + 1` in the lower half of `data[i]`.
 * {@link length} is the number of nibbles, i.e. twice the length of the underlying data.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const holder = ArrayNibbleHolder.fromNibbles([1, 2, 3, 4]);
 * assertEquals(holder.getData(), [0x12, 0x34]);
 * assertEquals(holder.length, 4);
 * holder.set(3, 15);
 * assertEquals(holder.toReadonlyArray(), [1, 2, 3, 15]);
 * ```
 */
export class ArrayNibbleHolder extends AbstractArrayHolder<NibbleType, number[]> {
    /**
     * Creates a holder from unpacked nibbles. An odd number of nibbles is padded with `0`.
     */
    public static fromNibbles(values: readonly NibbleType[]): ArrayNibbleHolder {
        return new ArrayNibbleHolder(ArrayNibbleHolder.pack(values));
    }

    /**
     * Creates a holder from packed bytes (used directly, not copied).
     *
     * @throws Error when `values` contains non-integers.
     */
    public static fromData(values: number[]): ArrayNibbleHolder {
        return new ArrayNibbleHolder(values);
    }

    private static pack(values: readonly NibbleType[]): number[] {
        const data = new Array<number>((values.length + 1) >> 1);
        for (let i = 0, j = 0; j < data.length; i += 2, j++) {
            data[j] = combineNibbles(values[i], values[i + 1] ?? 0);
        }

        return data;
    }

    private constructor(
        data: number[],
    ) {
        if (!Array.isArray(data) || !data.every(Number.isInteger)) {
            throw new Error("Data must be an array of integers.");
        }
        super(data);
    }

    /** Number of stored nibbles (twice the number of bytes). */
    public override get length(): number {
        return this.data.length * 2;
    }

    /** Returns a copy of the packed bytes. */
    public getData(): number[] {
        return this.data.slice();
    }

    /** Sets every nibble to `item`. */
    public override fill(item: NibbleType): void {
        this.data.fill(combineNibbles(item, item));
    }

    /** Returns all nibbles unpacked. */
    public toReadonlyArray(): readonly NibbleType[] {
        const data = this.data;
        const result = new Array<NibbleType>(data.length * 2);
        for (let i = 0; i < data.length; i++) {
            const item = data[i];
            result[i * 2] = getUpperNibble(item);
            result[i * 2 + 1] = getLowerNibble(item);
        }

        return result;
    }

    /**
     * Copies all nibbles from another holder.
     *
     * @throws RangeError when the lengths differ.
     */
    public setData(data: ArrayNibbleHolder): void {
        this.assertLength(data.length);
        const source = data.data;
        for (let i = 0; i < source.length; i++) {
            this.data[i] = source[i];
        }
    }

    /**
     * Replaces all nibbles.
     *
     * @throws RangeError when `values` does not have exactly {@link length} items.
     */
    public overrideData(values: readonly NibbleType[]): void {
        this.assertLength(values.length);
        for (let i = 0, j = 0; j < this.data.length; i += 2, j++) {
            this.data[j] = combineNibbles(values[i], values[i + 1]);
        }
    }

    /** Returns the nibble at `index`. */
    public get(index: number): NibbleType {
        const item = this.data[index >> 1];

        return (index & 1 ? item & 0x0F : (item >> 4) & 0x0F) as NibbleType;
    }

    /** Sets the nibble at `index` (`undefined` is stored as `0`). */
    public set(index: number, item: NibbleType = 0): void {
        const realIndex = index >> 1;
        const prevItem = this.data[realIndex];
        this.data[realIndex] = index & 1
            ? (prevItem & 0xF0) | (item & 0x0F) // lower nibble
            : ((item & 0x0F) << 4) | (prevItem & 0x0F); // upper nibble
    }
}

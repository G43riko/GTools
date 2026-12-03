/** Every built-in typed array holding numbers (BigInt arrays are not supported). */
export type TypedArray =
    | Uint8Array
    | Int8Array
    | Uint8ClampedArray
    | Uint16Array
    | Int16Array
    | Uint32Array
    | Int32Array
    | Float32Array
    | Float64Array;

/**
 * Base class of fixed-size, index-addressed item containers.
 *
 * The size of a holder is fixed at construction: {@link overrideData} and {@link setData}
 * throw a `RangeError` when the given data has a different length.
 *
 * @typeParam Item - Type of a single stored item.
 * @typeParam Data - Type of the underlying storage.
 */
export abstract class AbstractArrayHolder<
    Item,
    Data extends Array<Item> | Array<number> | TypedArray, /* | BigInt64Array | BigUint64Array */
> {
    /** Underlying storage. */
    protected readonly data: Data;

    /** Number of items in the holder. */
    public get length(): number {
        return this.data.length;
    }

    protected constructor(
        data: Data,
    ) {
        this.data = data;
    }

    /** Returns a copy of all items. */
    public abstract toReadonlyArray(): readonly Item[];

    /** Resets all items to their empty value (`undefined` for arrays, `0` for typed arrays). */
    public cleanUp(): void {
        (this.data as unknown[]).fill(Array.isArray(this.data) ? undefined : 0);
    }

    /** Sets every item to `item`. */
    public abstract fill(item: Item): void;

    /**
     * Replaces all items with `data`.
     *
     * @throws RangeError when `data` does not have exactly {@link length} items.
     */
    public abstract overrideData(data: Item[]): void;

    /** Returns the item at `index` (negative indexes count from the end where supported). */
    public abstract get(index: number): Item | undefined;

    /**
     * Returns the item at `index` or throws when it is missing.
     *
     * @param index - Index of the item.
     * @param message - Error message.
     * @throws Error when the item is `undefined`.
     */
    public require(index: number, message = `Item at index ${index} is missing`): Item {
        const item = this.get(index);
        if (typeof item === "undefined") {
            throw new Error(message);
        }
        return item;
    }

    /**
     * Copies all items from another holder of the same length.
     *
     * @throws RangeError when the lengths differ.
     */
    public abstract setData(data: AbstractArrayHolder<Item, Data>): void;

    /** Sets the item at `index`. */
    public abstract set(index: number, item: Item | undefined): void;

    /**
     * Throws a `RangeError` when `actual` differs from `expected`.
     */
    protected assertLength(actual: number, expected: number = this.length): void {
        if (actual !== expected) {
            throw new RangeError(`Expected data with length ${expected}, but got ${actual}`);
        }
    }
}

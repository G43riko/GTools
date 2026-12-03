import { AbstractArrayHolder, type TypedArray } from "./abstract-array-holder.ts";

/**
 * Fixed-size holder backed by a typed array.
 *
 * @example
 * ```ts
 * import { assertEquals, assertThrows } from "@std/assert";
 *
 * const holder = new TypedArrayHolder<number, Uint8Array>(new Uint8Array(3));
 * holder.overrideData([1, 2, 3]);
 * assertEquals(holder.get(1), 2);
 * assertThrows(() => holder.overrideData([1]), RangeError);
 * ```
 */
export class TypedArrayHolder<
    Item extends number,
    Data extends TypedArray,
> extends AbstractArrayHolder<Item, Data> {
    /** Sets every item to `item`. */
    public fill(item: Item): void {
        this.data.fill(item);
    }

    public constructor(
        data: Data,
    ) {
        super(data);
    }

    /** Returns a view (not a copy) of the underlying typed array. */
    public getData(): Data {
        return this.data.subarray() as Data;
    }

    /** Returns a copy of all items as a plain array. */
    public toReadonlyArray(): readonly Item[] {
        return Array.from(this.data) as Item[];
    }

    /**
     * Copies all items from another holder.
     *
     * @throws RangeError when the lengths differ.
     */
    public setData(data: TypedArrayHolder<Item, Data>): void {
        this.assertLength(data.length);
        this.data.set(data.data);
    }

    /**
     * Replaces all items with `data`.
     *
     * @throws RangeError when `data` does not have exactly {@link length} items.
     */
    public overrideData(data: readonly Item[]): void {
        this.assertLength(data.length);
        this.data.set(data);
    }

    /** Returns the item at `index`; negative indexes count from the end. */
    public get(index: number): Item {
        return this.data.at(index) as Item;
    }

    /** Sets the item at `index` (`undefined` is stored as `0`). */
    public set(index: number, item: Item | undefined): void {
        this.data[index] = item ?? 0;
    }
}

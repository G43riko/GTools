import { AbstractArrayHolder } from "./abstract-array-holder.ts";

/**
 * Fixed-size holder backed by a plain JavaScript array.
 *
 * @example
 * ```ts
 * import { assertEquals, assertThrows } from "@std/assert";
 *
 * const holder = new ArrayHolder(["a", "b"]);
 * holder.set(1, "c");
 * assertEquals(holder.toReadonlyArray(), ["a", "c"]);
 * assertThrows(() => holder.overrideData(["x"]), RangeError);
 * ```
 */
export class ArrayHolder<Item> extends AbstractArrayHolder<Item, Item[]> {
    /** Returns the item at `index`; negative indexes count from the end. */
    public readonly get: (index: number) => Item | undefined = this.data.at.bind(this.data);

    /** Sets every item to `item`. */
    public fill(item: Item): void {
        this.data.fill(item);
    }

    /**
     * @param data - Storage used directly (not copied).
     */
    public constructor(
        data: Item[],
    ) {
        super(data);
    }

    /** Returns a copy of all items. */
    public toReadonlyArray(): readonly Item[] {
        return this.data.slice();
    }

    /**
     * Copies all items from another holder.
     *
     * @throws RangeError when the lengths differ.
     */
    public setData(data: ArrayHolder<Item>): void {
        return this.overrideData(data.data);
    }

    /**
     * Replaces all items with `data`.
     *
     * @throws RangeError when `data` does not have exactly {@link length} items.
     */
    public overrideData(data: readonly Item[]): void {
        this.assertLength(data.length);
        // Index copy: `splice(0, n, ...data)` overflows the stack for large arrays.
        for (let i = 0; i < data.length; i++) {
            this.data[i] = data[i];
        }
    }

    /** Sets the item at `index`. */
    public set(index: number, item?: Item): void {
        this.data[index] = item as Item;
    }
}

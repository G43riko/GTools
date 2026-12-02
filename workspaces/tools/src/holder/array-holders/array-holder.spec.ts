import { assertEquals, assertThrows } from "@std/assert";
import { ArrayHolder } from "./array-holder.ts";

Deno.test("ArrayHolder", async (t) => {
    await t.step("get / set / fill", () => {
        const holder = new ArrayHolder<string>(["a", "b", "c"]);
        assertEquals(holder.length, 3);
        assertEquals(holder.get(0), "a");
        assertEquals(holder.get(-1), "c");
        holder.set(1, "x");
        assertEquals(holder.toReadonlyArray(), ["a", "x", "c"]);
        holder.fill("z");
        assertEquals(holder.toReadonlyArray(), ["z", "z", "z"]);
    });

    await t.step("overrideData / setData check the length", () => {
        const holder = new ArrayHolder<number>([1, 2, 3]);
        holder.overrideData([4, 5, 6]);
        assertEquals(holder.toReadonlyArray(), [4, 5, 6]);
        holder.setData(new ArrayHolder([7, 8, 9]));
        assertEquals(holder.toReadonlyArray(), [7, 8, 9]);

        assertThrows(() => holder.overrideData([1]), RangeError);
        assertThrows(() => holder.setData(new ArrayHolder([1, 2, 3, 4])), RangeError);
    });

    await t.step("overrideData handles large arrays", () => {
        const size = 200_000;
        const holder = new ArrayHolder<number>(new Array(size).fill(0));
        holder.overrideData(Array.from({ length: size }, (_, i) => i));
        assertEquals(holder.get(size - 1), size - 1);
    });

    await t.step("cleanUp / require", () => {
        const holder = new ArrayHolder<number>([1, 2]);
        assertEquals(holder.require(0), 1);
        holder.cleanUp();
        assertEquals(holder.toReadonlyArray(), [undefined, undefined] as unknown as number[]);
        assertThrows(() => holder.require(0), Error, "Item at index 0 is missing");
    });
});

import { assertEquals } from "@std/assert";
import { NaiveNearestItem } from "./naive-nearest-item.ts";

Deno.test("NaiveNearestItem", async (t) => {
    await t.step("findNear returns exactly the overlapping clients", () => {
        const index = new NaiveNearestItem();
        const a = index.newClient({ x: 0, y: 0 }, { x: 2, y: 2 });
        const b = index.newClient({ x: 5, y: 5 }, { x: 1, y: 1 });
        const c = index.newClient({ x: -3, y: 1 }, { x: 1, y: 1 });

        assertEquals(index.length, 3);
        assertEquals(index.findNear({ x: 1, y: 1 }, { x: 0, y: 0 }), [a]);
        assertEquals(index.findNear({ x: -10, y: -10 }, { x: 20, y: 20 }), [a, b, c]);
        assertEquals(index.findNear({ x: 3, y: 3 }, { x: 1, y: 1 }), []);
        // touching edges counts as overlap
        assertEquals(index.findNear({ x: 2, y: 2 }, { x: 3, y: 3 }), [a, b]);
    });

    await t.step("picks up moved clients and supports removal", () => {
        const index = new NaiveNearestItem();
        const client = index.newClient({ x: 0, y: 0 }, { x: 1, y: 1 });
        client.position = { x: 10, y: 10 };
        index.updateClient(client);
        assertEquals(index.findNear({ x: 0, y: 0 }, { x: 1, y: 1 }), []);
        assertEquals(index.findNear({ x: 10, y: 10 }, { x: 1, y: 1 }), [client]);

        index.remove(client);
        assertEquals(index.length, 0);
        assertEquals(index.findNearest({ x: 0, y: 0 }), undefined);
    });

    await t.step("findNearest uses the distance to the rectangle", () => {
        const index = new NaiveNearestItem();
        const big = index.newClient({ x: 0, y: 0 }, { x: 10, y: 10 });
        const small = index.newClient({ x: 12, y: 0 }, { x: 1, y: 1 });

        assertEquals(index.findNearest({ x: 5, y: 5 }), big);
        assertEquals(index.findNearest({ x: 11.6, y: 0 }), small);
        assertEquals(index.findNearest({ x: 10.4, y: 0 }), big);
    });
});

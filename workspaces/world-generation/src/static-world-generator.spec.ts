import { assert, assertEquals, assertThrows } from "@std/assert";
import { describe, it } from "@std/testing/bdd";
import { StaticWorldGenerator } from "./static-world-generator.ts";

describe("StaticWorldGenerator", () => {
    const options = { seed: 7, width: 8, height: 6, minHeight: 20, maxHeight: 30, biomes: ["a", "b", "c"] };

    it("heights stay between min and max", () => {
        const generator = new StaticWorldGenerator(options);
        const holder = generator.generateHolder();
        assert(holder.cellCount > 0);
        for (let i = 0; i < holder.cellCount; i++) {
            const height = holder.getHeightOf(i);
            assert(height >= 20 && height <= 30, `${height}`);
            assertEquals(generator.calculateCellHeight({ index: i }), height);
            assert(options.biomes.includes(holder.getBiomeFor(i)));
        }
        assertThrows(() => holder.getHeightOf(holder.cellCount));
    });

    it("is deterministic for a seed", () => {
        const first = new StaticWorldGenerator(options).generateHolder();
        const second = new StaticWorldGenerator(options).generateHolder();
        assertEquals(first.cellCount, second.cellCount);
        for (let i = 0; i < first.cellCount; i++) {
            assertEquals(first.getHeightOf(i), second.getHeightOf(i));
            assertEquals(first.getBiomeFor(i), second.getBiomeFor(i));
        }
    });

    it("calculates height based biomes", () => {
        const generator = new StaticWorldGenerator(options);
        assertEquals(generator.calculateBiomeIndexForHeight(20), 0);
        assertEquals(generator.calculateBiomeIndexForHeight(24), 1);
        assertEquals(generator.calculateBiomeIndexForHeight(30), 2);
        assertEquals(generator.calculateBiomeIndexForHeight(100), 2);
        const holder = generator.generateHolder((_, height) => generator.calculateBiomeIndexForHeight(height));
        for (let i = 0; i < holder.cellCount; i++) {
            assertEquals(holder.getBiomeFor(i), generator.calculateBiomeFor(i));
            assertEquals(generator.calculateBiomeFor({ index: i }), generator.calculateBiomeFor(i));
        }
    });

    it("handles flat worlds", () => {
        const generator = new StaticWorldGenerator({ ...options, minHeight: 5, maxHeight: 5 });
        assertEquals(generator.calculateCellHeight(0), 5);
        assertEquals(generator.calculateBiomeFor(0), "a");
    });
});

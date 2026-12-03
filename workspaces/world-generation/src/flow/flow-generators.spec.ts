import { assert, assertEquals, assertThrows } from "@std/assert";
import { describe, it } from "@std/testing/bdd";
import { generateBiomeMapFor } from "./biome-generators/biome-generator.ts";
import { ChunkRandomBiomeGenerator } from "./biome-generators/chunk-random-biome-generator.ts";
import { ConstantBiomeGenerator } from "./biome-generators/constant-biome-generator.ts";
import { PerlinBiomeGenerator } from "./biome-generators/perlin-biome-generator.ts";
import { BiomeMinMaxTerrainHeightGenerator } from "./height-generators/biome-min-max-terrain-height-generator.ts";
import { ConstantTerrainHeightGenerator } from "./height-generators/constant-terrain-height-generator.ts";
import { PerlinTerrainHeightGenerator } from "./height-generators/perlin-terrain-height-generator.ts";
import { RandomTerrainHeightGenerator } from "./height-generators/random-terrain-height-generator.ts";
import type { BiomeGenerator } from "./biome-generators/biome-generator.ts";

describe("biome generators", () => {
    it("ConstantBiomeGenerator", () => {
        assertEquals(new ConstantBiomeGenerator(3).getBiomeFor(-5, 10), 3);
    });

    it("generateBiomeMapFor passes global coordinates", () => {
        const generator: BiomeGenerator<string> = { getBiomeFor: (x, z) => `${x}:${z}` };
        const map = generateBiomeMapFor(1, 2, generator, 4, 3, "");
        assertEquals(map.get(0, 0), "4:6");
        assertEquals(map.get(3, 2), "7:8");
    });

    it("ChunkRandomBiomeGenerator is constant within a chunk and deterministic", () => {
        const biomes = ["a", "b", "c", "d"] as const;
        const generator = new ChunkRandomBiomeGenerator(5, biomes, 8);
        const other = new ChunkRandomBiomeGenerator(5, biomes, 8);
        const found = new Set<string>();
        for (let cx = -10; cx < 10; cx++) {
            for (let cz = -10; cz < 10; cz++) {
                const biome = generator.getBiomeFor(cx * 8, cz * 8);
                assert(biomes.includes(biome));
                assertEquals(generator.getBiomeFor(cx * 8 + 7, cz * 8 + 3), biome);
                assertEquals(other.getBiomeFor(cx * 8, cz * 8), biome);
                found.add(biome);
            }
        }
        assert(found.size > 1);
        assertThrows(() => new ChunkRandomBiomeGenerator(1, []));
    });

    it("PerlinBiomeGenerator keeps input untouched and maps bands", () => {
        const data = [
            { biome: "high", endLevel: 1 },
            { biome: "low", endLevel: -0.1 },
            { biome: "mid", endLevel: 0.1 },
        ];
        const copy = structuredClone(data);
        const generator = new PerlinBiomeGenerator(3, data, 0.05, 3);
        assertEquals(data, copy);
        const found = new Set<string>();
        for (let x = 0; x < 100; x++) {
            for (let z = 0; z < 100; z += 7) {
                found.add(generator.getBiomeFor(x, z));
            }
        }
        assertEquals([...found].sort(), ["high", "low", "mid"]);
        assertEquals(new PerlinBiomeGenerator(1, [{ biome: "x", endLevel: -2 }]).getBiomeFor(3, 4), "x");
        assertThrows(() => new PerlinBiomeGenerator(1, []));
    });
});

describe("height generators", () => {
    it("ConstantTerrainHeightGenerator", () => {
        assertEquals(new ConstantTerrainHeightGenerator(7).getHeightFor(1, 2), 7);
    });

    it("RandomTerrainHeightGenerator stays in range", () => {
        const generator = new RandomTerrainHeightGenerator(1, 5, 10);
        for (let i = 0; i < 200; i++) {
            const height = generator.getHeightFor(i, i);
            assert(Number.isInteger(height) && height >= 5 && height < 10);
        }
    });

    it("PerlinTerrainHeightGenerator stays in range and is deterministic", () => {
        const generator = new PerlinTerrainHeightGenerator(2, 10, 20);
        const other = new PerlinTerrainHeightGenerator(2, 10, 20);
        for (let i = 0; i < 200; i++) {
            const height = generator.getHeightFor(i * 3, i * 7);
            assert(height >= 10 && height <= 20);
            assertEquals(other.getHeightFor(i * 3, i * 7), height);
        }
    });

    describe("BiomeMinMaxTerrainHeightGenerator", () => {
        const biomes: BiomeGenerator<"low" | "high"> = { getBiomeFor: (x) => x < 0 ? "low" : "high" };
        const minMax = { low: [0, 10], high: [50, 60] } as const;

        it("single column heights stay in the averaged limits", () => {
            const generator = new BiomeMinMaxTerrainHeightGenerator(1, biomes, minMax);
            for (let z = 0; z < 20; z++) {
                const far = generator.getHeightFor(-100, z);
                assert(far >= 0 && far <= 10);
                const high = generator.getHeightFor(100, z);
                assert(high >= 50 && high <= 60);
            }
            // border is smoothed
            const border = generator.getHeightFor(0, 0);
            assert(border > 10 && border < 60);
        });

        it("chunk heights equal single column heights", () => {
            const generator = new BiomeMinMaxTerrainHeightGenerator(1, biomes, minMax, 2);
            const chunk = generator.getHeightForChunk(-1, 3, 8);
            for (let x = 0; x < 8; x++) {
                for (let z = 0; z < 8; z++) {
                    const expected = generator.getHeightFor(-8 + x, 24 + z);
                    assert(Math.abs(chunk.get(x, z) - expected) < 1e-9);
                }
            }
        });

        it("throws for unknown biome", () => {
            const generator = new BiomeMinMaxTerrainHeightGenerator(
                1,
                new ConstantBiomeGenerator("x" as "low"),
                minMax,
            );
            assertThrows(() => generator.getHeightFor(0, 0));
        });
    });
});

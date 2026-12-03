import { assert, assertAlmostEquals, assertEquals } from "@std/assert";
import { describe, it } from "@std/testing/bdd";
import { makeNoise2D } from "./make-noise-2d.ts";
import { makeNoise3D } from "./make-noise-3d.ts";
import { PerlinNoiseOld } from "./perlin-noise.baseline.ts";
import { PerlinNoise } from "./perlin-noise.ts";

describe("PerlinNoise", () => {
    const noise2 = makeNoise2D(11);
    const noise3 = makeNoise3D(11);

    it("matches the previous implementation for default amplitude and persistence", () => {
        const options = { frequency: 0.03, octaves: 4 };
        const current = PerlinNoise.createDynamicProvider2(noise2, options);
        const old = PerlinNoiseOld.createDynamicProvider2(noise2, options);
        for (let i = 0; i < 100; i++) {
            assertAlmostEquals(current(i, i * 2), old(i, i * 2), 1e-12);
        }
        const current3 = PerlinNoise.createDynamicProvider3(noise3, options);
        const old3 = PerlinNoiseOld.createDynamicProvider3(noise3, options);
        assertAlmostEquals(current3(1, 2, 3), old3(1, 2, 3), 1e-12);
    });

    it("stays in -1..1 for any amplitude and persistence", () => {
        const constant = () => 1;
        assertAlmostEquals(
            PerlinNoise.createDynamicProvider2(constant, { amplitude: 5, persistence: 0.9, octaves: 5 })(1, 1),
            1,
        );
        assertAlmostEquals(
            PerlinNoise.createDynamicProvider3(() => -1, { amplitude: 3, octaves: 3 })(1, 1, 1),
            -1,
        );
        const provider = PerlinNoise.createDynamicProvider2(noise2, { amplitude: 2, persistence: 0.8, octaves: 6 });
        for (let i = 0; i < 500; i++) {
            const value = provider(i * 0.37, i * 1.3);
            assert(value >= -1 && value <= 1);
        }
    });

    it("int providers map to 0..MAX_SAFE_INTEGER", () => {
        assertEquals(PerlinNoise.createDynamicIntProvider2(() => -1)(0, 0), 0);
        assertEquals(PerlinNoise.createDynamicIntProvider3(() => 1)(0, 0, 0), Number.MAX_SAFE_INTEGER);
    });

    it("makeRectangle samples the provider", () => {
        const options = { frequency: 0.1, octaves: 2 };
        const field = PerlinNoise.makeRectangle(4, 3, noise2, options, { x: 5, y: 6 });
        const provider = PerlinNoise.createDynamicProvider2(noise2, options);
        assertEquals(field.length, 4);
        assertEquals(field[0].length, 3);
        assertEquals(field[2][1], provider(7, 7));
    });

    it("makeBox uses depth for the innermost dimension", () => {
        const options = { frequency: 0.1 };
        const box = PerlinNoise.makeBox(2, 3, 5, noise3, options, { x: 1, y: 0, z: 1 });
        const provider = PerlinNoise.createDynamicProvider3(noise3, options);
        assertEquals(box.length, 2);
        assertEquals(box[0].length, 3);
        assertEquals(box[0][0].length, 5);
        assertEquals(box[1][2][4], provider(3, 2, 9));
    });
});

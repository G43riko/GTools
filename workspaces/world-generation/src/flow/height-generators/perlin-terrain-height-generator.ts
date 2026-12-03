import { makeNoise2D } from "../../common/noise/make-noise-2d.ts";
import { PerlinNoise } from "../../common/noise/perlin-noise.ts";
import type { TerrainHeightGenerator } from "./terrain-height-generator.ts";

/** Smooth terrain between `minValue` and `maxValue` driven by a fractal noise. */
export class PerlinTerrainHeightGenerator<BIOME extends string | number> implements TerrainHeightGenerator<BIOME> {
    private readonly noise: (x: number, y: number) => number;
    private readonly range: number;
    private readonly minValue: number;
    private readonly maxValue: number;

    /**
     * Creates a new {@link PerlinTerrainHeightGenerator}.
     *
     * @param seed - Noise seed.
     * @param minValue - Lowest possible height.
     * @param maxValue - Highest possible height.
     */
    public constructor(
        seed: number,
        minValue = 0,
        maxValue = 1,
    ) {
        this.minValue = minValue;
        this.maxValue = maxValue;
        this.range = this.maxValue - this.minValue;
        this.noise = PerlinNoise.createDynamicProvider2(makeNoise2D(seed + 13874), {
            frequency: 0.01,
            octaves: 2,
        });
    }

    /** Perlin noise height at `(x, z)`. */
    public getHeightFor(x: number, z: number): number {
        // noise is in -1..1, map it to 0..1
        return (this.noise(x - z, z + x) + 1) / 2 * this.range + this.minValue;
    }
}

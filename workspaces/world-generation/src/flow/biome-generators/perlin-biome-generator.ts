import { makeNoise2D } from "../../common/noise/make-noise-2d.ts";
import { PerlinNoise } from "../../common/noise/perlin-noise.ts";
import type { BiomeGenerator } from "./biome-generator.ts";

/** Biome band of {@link PerlinBiomeGenerator}. */
export interface PerlinBiomeLevel<BIOME> {
    /** Biome used for this noise level. */
    readonly biome: BIOME;
    /** Upper noise value (in `-1..1`) of the band. */
    readonly endLevel: number;
}

/**
 * Picks biomes by thresholding a smooth fractal noise: the first band whose `endLevel` is not below the noise
 * value wins, values above all bands map to the last band.
 */
export class PerlinBiomeGenerator<BIOME extends string | number> implements BiomeGenerator<BIOME> {
    readonly #provider: (x: number, y: number) => number;
    readonly #data: readonly PerlinBiomeLevel<BIOME>[];

    /**
     * Creates a new {@link PerlinBiomeGenerator}.
     *
     * @param seed - Noise seed.
     * @param data - Biome bands (not modified; a sorted copy is kept). Must not be empty.
     * @param frequency - Noise frequency.
     * @param octaves - Noise octaves.
     */
    public constructor(
        seed: number,
        data: readonly PerlinBiomeLevel<BIOME>[],
        frequency = 0.04,
        octaves = 2,
    ) {
        if (data.length === 0) {
            throw new Error("At least one biome level is required");
        }
        // copy, the caller's array used to be sorted in place
        this.#data = [...data].sort((a, b) => a.endLevel - b.endLevel);

        this.#provider = PerlinNoise.createDynamicProvider2(makeNoise2D(seed), { frequency, octaves });
    }

    /** Biome of the noise level at `(x, z)`. */
    public getBiomeFor(x: number, z: number): BIOME {
        const val = this.#provider(x, z);
        for (const item of this.#data) {
            if (val <= item.endLevel) {
                return item.biome;
            }
        }

        return this.#data[this.#data.length - 1].biome;
    }
}

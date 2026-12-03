import { makeNoise2D } from "../../common/noise/make-noise-2d.ts";
import { PerlinNoise } from "../../common/noise/perlin-noise.ts";
import type { BiomeGenerator } from "./biome-generator.ts";

/**
 * Assigns a pseudo-random (seeded) biome to every chunk, so all columns of one chunk share a biome.
 */
export class ChunkRandomBiomeGenerator<BIOME extends string | number> implements BiomeGenerator<BIOME> {
    private readonly noise: (x: number, y: number) => number;

    private readonly seed: number;
    private readonly availableBiomes: readonly BIOME[];
    private readonly chunkSize: number;

    /**
     * Creates a new {@link ChunkRandomBiomeGenerator}.
     *
     * @param seed - Noise seed.
     * @param availableBiomes - Biomes to choose from (must not be empty).
     * @param chunkSize - Size of a chunk in blocks.
     */
    public constructor(
        seed: number,
        availableBiomes: readonly BIOME[],
        chunkSize = 16,
    ) {
        if (availableBiomes.length === 0) {
            throw new Error("At least one biome is required");
        }
        this.seed = seed;
        this.availableBiomes = availableBiomes;
        this.chunkSize = chunkSize;
        this.noise = PerlinNoise.createDynamicIntProvider2(makeNoise2D(this.seed + 13874), {
            frequency: 0.01,
            octaves: 2,
        });
    }

    /** Biome of the column at `(x, z)`; constant for the whole chunk. */
    public getBiomeFor(x: number, z: number): BIOME {
        const chunkX = Math.floor(x / this.chunkSize);
        const chunkZ = Math.floor(z / this.chunkSize);

        return this
            .availableBiomes[
                Math.floor(this.noise(chunkX + chunkZ, chunkX - chunkZ) / 19) % this.availableBiomes.length
            ];
    }
}

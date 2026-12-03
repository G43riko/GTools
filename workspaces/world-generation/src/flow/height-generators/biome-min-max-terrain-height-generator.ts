import { Grid2ArrayHolder } from "@g43/tools";
import { makeNoise2D } from "../../common/noise/make-noise-2d.ts";
import { PerlinNoise } from "../../common/noise/perlin-noise.ts";
import type { BiomeGenerator } from "../biome-generators/biome-generator.ts";
import type { TerrainHeightGenerator } from "./terrain-height-generator.ts";

/** `[min, max]` terrain height of every biome. */
export type BiomeMinMaxMap<BIOME extends string | number> = {
    readonly [key in BIOME]: readonly [min: number, max: number];
};

/**
 * Generates heights between per-biome min/max limits. The limits are averaged over the neighbourhood of every
 * column (weighted by Manhattan distance) so biome borders are smooth, and a fractal noise picks the height inside
 * the averaged range.
 *
 * Inspired by cuberite's `cHeiGenMinMax`.
 *
 * @see https://github.com/cuberite/cuberite/blob/95bc2eac222a12c049b1aef799ac280fa9123af4/src/Generating/HeiGen.cpp#L662
 *
 * @example
 * ```ts
 * import { assert } from "@std/assert";
 * import { ConstantBiomeGenerator } from "../biome-generators/constant-biome-generator.ts";
 *
 * const generator = new BiomeMinMaxTerrainHeightGenerator(1, new ConstantBiomeGenerator("hills"), { hills: [10, 20] });
 * const height = generator.getHeightFor(5, 7);
 * assert(height >= 10 && height <= 20);
 * ```
 */
export class BiomeMinMaxTerrainHeightGenerator<BIOME extends string | number> implements TerrainHeightGenerator<BIOME> {
    /** Radius of the averaging neighbourhood, in columns (for each direction). */
    private readonly averagingSize: number;
    /** `(2 * averagingSize + 1)²` weights, normalized so they sum to `1`. */
    private readonly weights: Float64Array;

    private readonly biomeGenerator: BiomeGenerator<BIOME>;
    private readonly minMaxMap: BiomeMinMaxMap<BIOME>;
    private readonly noise: (x: number, y: number) => number;

    /**
     * Creates a new {@link BiomeMinMaxTerrainHeightGenerator}.
     *
     * @param seed - Noise seed.
     * @param biomeGenerator - Biome source.
     * @param minMaxMap - Height limits of every biome.
     * @param averagingSize - Radius of the smoothing neighbourhood.
     */
    public constructor(
        seed: number,
        biomeGenerator: BiomeGenerator<BIOME>,
        minMaxMap: BiomeMinMaxMap<BIOME>,
        averagingSize = 4,
    ) {
        this.biomeGenerator = biomeGenerator;
        this.minMaxMap = minMaxMap;
        this.averagingSize = averagingSize;
        // the weight grid used to be allocated with `averagingSize` columns while `2 * averagingSize + 1` were used
        const side = averagingSize * 2 + 1;
        this.weights = new Float64Array(side * side);
        let totalWeight = 0;
        for (let z = 0; z < side; z++) {
            for (let x = 0; x < side; x++) {
                const weight = 1 + 2 * averagingSize - Math.abs(x - averagingSize) - Math.abs(z - averagingSize);
                this.weights[z * side + x] = weight;
                totalWeight += weight;
            }
        }
        for (let i = 0; i < this.weights.length; i++) {
            this.weights[i] /= totalWeight;
        }
        // created once (was re-created for every chunk) and normalized to -1..1 (was 0..MAX_SAFE_INTEGER)
        this.noise = PerlinNoise.createDynamicProvider2(makeNoise2D(seed + 13874), { frequency: 0.01, octaves: 2 });
    }

    /** Height limits of a biome; throws for unknown biomes. */
    private requireMinMax(biome: BIOME): readonly [number, number] {
        const minMax = this.minMaxMap[biome];
        if (!minMax) {
            throw new Error(`Missing min/max height for biome ${biome}`);
        }

        return minMax;
    }

    /** Noise driven height inside `min..max`. */
    private heightFromRange(x: number, z: number, min: number, max: number): number {
        return (max + min) / 2 + this.noise(x, z) * (max - min) / 2;
    }

    /**
     * Height of a single column. The `biome` argument is ignored, biomes of the neighbourhood are taken from the
     * biome generator.
     */
    public getHeightFor(x: number, z: number, _biome?: BIOME): number {
        const size = this.averagingSize;
        const side = size * 2 + 1;
        let min = 0;
        let max = 0;
        for (let relZ = 0; relZ < side; relZ++) {
            for (let relX = 0; relX < side; relX++) {
                const [biomeMin, biomeMax] = this.requireMinMax(
                    this.biomeGenerator.getBiomeFor(x + relX - size, z + relZ - size),
                );
                const weight = this.weights[relZ * side + relX];
                min += biomeMin * weight;
                max += biomeMax * weight;
            }
        }

        return this.heightFromRange(x, z, min, max);
    }

    /**
     * Heights of a whole chunk. Biomes of the padded neighbourhood are sampled only once per column.
     *
     * @param cX - Chunk X coordinate (in chunks).
     * @param cY - Chunk Z coordinate (in chunks).
     * @param chunkSize - Chunk size in blocks.
     * @returns Grid of heights indexed by the block position inside the chunk.
     */
    public getHeightForChunk(cX: number, cY: number, chunkSize: number): Grid2ArrayHolder<number> {
        const size = this.averagingSize;
        const side = size * 2 + 1;
        const paddedSize = chunkSize + 2 * size;
        const offsetX = cX * chunkSize;
        const offsetZ = cY * chunkSize;
        const paddedMin = new Float64Array(paddedSize * paddedSize);
        const paddedMax = new Float64Array(paddedSize * paddedSize);
        for (let z = 0; z < paddedSize; z++) {
            for (let x = 0; x < paddedSize; x++) {
                const [min, max] = this.requireMinMax(
                    this.biomeGenerator.getBiomeFor(offsetX + x - size, offsetZ + z - size),
                );
                paddedMin[z * paddedSize + x] = min;
                paddedMax[z * paddedSize + x] = max;
            }
        }

        const result = Grid2ArrayHolder.initEmpty(chunkSize, chunkSize, 0);
        for (let x = 0; x < chunkSize; x++) {
            for (let z = 0; z < chunkSize; z++) {
                let min = 0;
                let max = 0;
                for (let relZ = 0; relZ < side; relZ++) {
                    const rowOffset = (z + relZ) * paddedSize + x;
                    for (let relX = 0; relX < side; relX++) {
                        const weight = this.weights[relZ * side + relX];
                        min += paddedMin[rowOffset + relX] * weight;
                        max += paddedMax[rowOffset + relX] * weight;
                    }
                }
                result.set(x, z, this.heightFromRange(offsetX + x, offsetZ + z, min, max));
            }
        }

        return result;
    }
}

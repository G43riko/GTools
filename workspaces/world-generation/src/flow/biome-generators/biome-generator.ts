import { Grid2ArrayHolder, type Grid2Holder } from "@g43/tools";

/** Assigns a biome to every world column. */
export interface BiomeGenerator<Type extends string | number> {
    /**
     * Biome of the column at `(x, z)`.
     *
     * @param x - Global X block coordinate.
     * @param z - Global Z block coordinate.
     * @returns Biome of the column.
     */
    getBiomeFor(x: number, z: number): Type;
}

/**
 * Fills a chunk-sized grid with biomes of the chunk `(chunkX, chunkZ)`.
 *
 * @param chunkX - Chunk X coordinate (in chunks).
 * @param chunkZ - Chunk Z coordinate (in chunks).
 * @param generator - Biome source.
 * @param chunkSizeX - Chunk width in blocks.
 * @param chunkSizeZ - Chunk depth in blocks.
 * @param defaultBiome - Initial value of a newly created result grid.
 * @param result - Optional grid to reuse.
 * @returns Grid indexed by the block position inside the chunk.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 * import { ConstantBiomeGenerator } from "./constant-biome-generator.ts";
 *
 * const map = generateBiomeMapFor(0, 0, new ConstantBiomeGenerator("sea"), 2, 2, "land");
 * assertEquals(map.get(1, 1), "sea");
 * ```
 */
export function generateBiomeMapFor<BIOME extends string | number>(
    chunkX: number,
    chunkZ: number,
    generator: BiomeGenerator<BIOME>,
    chunkSizeX: number,
    chunkSizeZ: number,
    defaultBiome: BIOME,
    result: Grid2ArrayHolder<BIOME> = Grid2ArrayHolder.initEmpty<BIOME>(chunkSizeX, chunkSizeZ, defaultBiome),
): Grid2Holder<BIOME> {
    const chunkOffsetX = chunkX * chunkSizeX;
    const chunkOffsetZ = chunkZ * chunkSizeZ;
    for (let x = 0; x < chunkSizeX; x++) {
        for (let z = 0; z < chunkSizeZ; z++) {
            result.set(x, z, generator.getBiomeFor(chunkOffsetX + x, chunkOffsetZ + z));
        }
    }

    return result;
}

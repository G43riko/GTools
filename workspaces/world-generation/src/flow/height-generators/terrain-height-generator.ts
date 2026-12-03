/**
 * Returns the terrain height of a column for the given biome.
 *
 * Implementations generating whole chunks (height maps) at once can additionally expose a batch API.
 */
export interface TerrainHeightGenerator<BIOME extends string | number> {
    getHeightFor(x: number, z: number, biome: BIOME): number;
}

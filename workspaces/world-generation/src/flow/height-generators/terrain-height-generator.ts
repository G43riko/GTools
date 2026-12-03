/**
 * Returns the terrain height of a column for the given biome.
 *
 * Implementations generating whole chunks (height maps) at once can additionally expose a batch API.
 */
export interface TerrainHeightGenerator<BIOME extends string | number> {
    /**
     * Terrain height of the column at `(x, z)`.
     *
     * @param x - Global X block coordinate.
     * @param z - Global Z block coordinate.
     * @param biome - Biome of the column.
     * @returns Terrain height.
     */
    getHeightFor(x: number, z: number, biome: BIOME): number;
}

import type { TerrainHeightGenerator } from "./terrain-height-generator.ts";

/** Flat terrain. */
export class ConstantTerrainHeightGenerator<BIOME extends string | number> implements TerrainHeightGenerator<BIOME> {
    readonly #height: number;

    /** @param height - Height returned for every column. */
    public constructor(height: number) {
        this.#height = height;
    }

    /** @inheritdoc */
    public getHeightFor(_x: number, _z: number): number {
        return this.#height;
    }
}

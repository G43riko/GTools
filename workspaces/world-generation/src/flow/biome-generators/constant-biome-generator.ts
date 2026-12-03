import type { BiomeGenerator } from "./biome-generator.ts";

/** Returns the same biome everywhere. */
export class ConstantBiomeGenerator<BIOME extends string | number> implements BiomeGenerator<BIOME> {
    readonly #biome: BIOME;

    /** @param biome - Biome returned for every column. */
    public constructor(biome: BIOME) {
        this.#biome = biome;
    }

    /** @inheritdoc */
    public getBiomeFor(_x: number, _z: number): BIOME {
        return this.#biome;
    }
}

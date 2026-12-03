import { Random } from "@g43/tools";
import type { TerrainHeightGenerator } from "./terrain-height-generator.ts";

/**
 * Independent random integer height for every query (white noise).
 * Results depend on the call order, not only on the coordinates.
 */
export class RandomTerrainHeightGenerator<BIOME extends string | number> implements TerrainHeightGenerator<BIOME> {
    readonly #random: Random;
    readonly #minValue: number;
    readonly #maxValue: number;

    /**
     * Creates a new {@link RandomTerrainHeightGenerator}.
     *
     * @param seed - Random seed.
     * @param minValue - Lowest height (inclusive).
     * @param maxValue - Highest height (exclusive).
     */
    public constructor(
        seed: number,
        minValue: number,
        maxValue: number,
    ) {
        this.#random = new Random(seed);
        this.#minValue = minValue;
        this.#maxValue = maxValue;
    }

    /** Random height in the configured range. */
    public getHeightFor(_x: number, _z: number): number {
        return this.#random.nextIntBetween(this.#minValue, this.#maxValue);
    }
}

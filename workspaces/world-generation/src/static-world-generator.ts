import { SimpleVector } from "@g43/math";
import { Random } from "@g43/tools";
import type { ReadonlySimpleVector2 } from "@g43/types";
import { randomInt } from "@g43/utils";
import { DelaunatorHolder } from "./common/delaunator-holder.ts";
import { JitterGrid } from "./common/jitter-grid.ts";
import { makeNoise2D } from "./common/noise/make-noise-2d.ts";
import { PerlinNoise } from "./common/noise/perlin-noise.ts";
import type { VoronoiDataHolder } from "./common/voronoi/voronoi-data.ts";
import { Voronoi } from "./common/voronoi/voronoi.ts";
import { type MapHolderCell, StaticWorldHolder } from "./static-world-holder.ts";

/** Minimal cell description: index of a Voronoi cell. */
export interface MapAccessorCell {
    /** Index. */
    readonly index: number;
}

/** Read access to cells of a generated map. */
export interface MapAccessor<Cell extends MapAccessorCell> {
    /** Iterates each cell. */
    forEachCell(callback: (cell: Cell) => void): void;
    /** Iterates each adjacent cells. */
    forEachAdjacentCells(cellOrIndex: MapAccessorCell | number, callback: (cell: Cell) => void): void;
    /** Iterates each cell vertices. */
    forEachCellVertices(cellOrIndex: MapAccessorCell | number, callback: (vertex: ReadonlySimpleVector2) => void): void;
}

/** Options of {@link StaticWorldGenerator}. */
export interface StaticWorldGeneratorOptions<Biome extends string = string> {
    /**
     * Seed of all random parts (cells, heights, biomes).
     *
     * @default randomInt()
     */
    readonly seed?: number;
    /** Number of cells horizontally (map width in pixels is `width * jitterSize`). */
    readonly width: number;
    /**
     * Distance between the jittered cell seeds.
     *
     * @default 10
     */
    readonly jitterSize?: number;
    /** Number of cells vertically (map height in pixels is `height * jitterSize`). */
    readonly height: number;
    /**
     * Unused, kept for backward compatibility.
     *
     * @default 10
     */
    readonly heighMapTileSize?: number;
    /** Frequency of the height noise (default `1`). */
    readonly heighMapFrequency?: number;
    /** Octaves of the height noise (default `1`). */
    readonly heighMapOctaves?: number;
    /**
     * Minimal terrain height.
     *
     * @default 0
     */
    readonly minHeight?: number;
    /**
     * Maximal terrain height.
     *
     * @default 100
     */
    readonly maxHeight?: number;
    /** Available biomes (must not be empty). */
    readonly biomes: Biome[];
}

/**
 * Generates a static world made of Voronoi cells.
 *
 * Steps:
 *  1. generate cells: jittered grid → Delaunay triangulation → Voronoi diagram,
 *  2. compute the height of every cell center from a fractal noise,
 *  3. assign a biome to every cell.
 *
 * @example
 * ```ts
 * import { assert } from "@std/assert";
 *
 * const generator = new StaticWorldGenerator({ seed: 1, width: 10, height: 10, biomes: ["sea", "land"] });
 * const holder = generator.generateHolder();
 * const height = holder.getHeightOf(0);
 * assert(height >= 0 && height <= 100);
 * ```
 */
export class StaticWorldGenerator<Cell extends MapAccessorCell, Biome extends string = string> {
    private readonly options: StaticWorldGeneratorOptions<Biome>;
    private readonly seed: number;
    private readonly random: Random;
    private readonly voronoi: VoronoiDataHolder;
    private readonly heightMap: (x: number, y: number) => number;

    /** Creates a new `StaticWorldGenerator`. */
    public constructor(
        options: StaticWorldGeneratorOptions<Biome>,
    ) {
        this.options = options;
        this.seed = options.seed ?? randomInt();
        this.random = new Random(this.seed);
        // Generate cells
        const jitterSize = options.jitterSize ?? 10;
        const jitter = JitterGrid.createJitterGrid(
            SimpleVector.create2(options.width, options.height),
            jitterSize,
            this.seed,
        );
        const holder = DelaunatorHolder.fromJitter(jitter);
        this.voronoi = Voronoi.fromDelaunator(holder.delaunator);

        // Generate height map
        const frequency = options.heighMapFrequency;
        const octaves = options.heighMapOctaves;
        this.heightMap = PerlinNoise.createDynamicProvider2(makeNoise2D(this.seed + 13874), { frequency, octaves });
    }

    /** Generates cells. */
    private generateCells<HolderCell extends MapHolderCell>(
        biomeIndexProvider: (cellIndex: number, centerHeight: number) => number = () =>
            this.random.nextIntBetween(0, this.options.biomes.length),
    ): readonly HolderCell[] {
        return this.voronoi.cells.c.map((_, cellIndex) => {
            const centerHeight = this.calculateCellHeight(cellIndex);

            return {
                biomeIndex: biomeIndexProvider(cellIndex, centerHeight),
                centerHeight,
                index: cellIndex,
            } as HolderCell;
        });
    }

    /**
     * Generates all cells and wraps them into a holder.
     *
     * @param biomeIndexProvider - Picks the biome index of a cell. Random (seeded) by default.
     * @returns World holder.
     */
    public generateHolder<HolderCell extends MapHolderCell>(
        biomeIndexProvider?: (cellIndex: number, centerHeight: number) => number,
    ): StaticWorldHolder<HolderCell, Biome> {
        const holderCells = this.generateCells<HolderCell>(biomeIndexProvider);
        const holderOptions = {
            biomes: this.options.biomes,
            width: this.options.width,
            height: this.options.height,
            seed: this.seed,
        };

        return new StaticWorldHolder(holderCells, this.voronoi, holderOptions);
    }

    /**
     * Noise based height of a cell.
     *
     * @param cellOrIndex - Cell or its index.
     * @returns Height of the cell center, between `minHeight` and `maxHeight`.
     */
    public calculateCellHeight(cellOrIndex: number | Cell): number {
        if (typeof cellOrIndex !== "number") {
            return this.calculateCellHeight(cellOrIndex.index);
        }
        const cellCenter = this.voronoi.calculateCenterOfCell(cellOrIndex);

        const minHeight = this.options.minHeight ?? 0;
        const maxHeight = this.options.maxHeight ?? 100;
        const normalizedHeight = this.heightMap(
                    Math.round(cellCenter.x),
                    Math.round(cellCenter.y),
                ) / 2 + 0.5;

        // used to be `normalizedHeight * maxHeight + minHeight`, which exceeded `maxHeight` for non-zero `minHeight`
        return normalizedHeight * (maxHeight - minHeight) + minHeight;
    }

    /** Biome at the index; throws for invalid indices. */
    private requireBiome(index: number): Biome {
        const biome = this.options.biomes[index];
        if (!biome) {
            throw new Error(`Cannot find biome at ${index}`);
        }

        return biome;
    }

    /**
     * Height-based biome: the height range is split into equally sized bands, one per biome
     * (first biome is the lowest).
     *
     * @param cellOrIndex - Cell or its index.
     * @returns Biome of the cell.
     */
    public calculateBiomeFor(cellOrIndex: number | Cell): Biome {
        if (typeof cellOrIndex !== "number") {
            return this.calculateBiomeFor(cellOrIndex.index);
        }

        return this.requireBiome(this.calculateBiomeIndexForHeight(this.calculateCellHeight(cellOrIndex)));
    }

    /**
     * Index of the biome band containing a height.
     *
     * @param height - Height between `minHeight` and `maxHeight`.
     * @returns Index of the biome band containing the height.
     */
    public calculateBiomeIndexForHeight(height: number): number {
        const minHeight = this.options.minHeight ?? 0;
        const maxHeight = this.options.maxHeight ?? 100;
        const count = this.options.biomes.length;
        const ratio = maxHeight === minHeight ? 0 : (height - minHeight) / (maxHeight - minHeight);

        return Math.min(count - 1, Math.max(0, Math.floor(ratio * count)));
    }
}

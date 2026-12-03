import type { VoronoiDataHolder } from "./common/voronoi/voronoi-data.ts";
import type { MapAccessorCell } from "./static-world-generator.ts";

/** Options of {@link StaticWorldHolder}. */
export interface StaticWorldHolderOptions<Biome extends string = string> {
    /** Random seed. */
    readonly seed: number;
    /** Width (size along x). */
    readonly width: number;
    /** Height (size along y). */
    readonly height: number;
    /** Biome of every cell. */
    readonly biomes: Biome[];
}

/** Generated cell: biome and height of its center. */
export interface MapHolderCell extends MapAccessorCell {
    /** Biome index. */
    readonly biomeIndex: number;
    /** Center height. */
    readonly centerHeight: number;
}
/** Result of `StaticWorldGenerator`: cells with heights and biomes plus the Voronoi diagram. */
export class StaticWorldHolder<Cell extends MapHolderCell = MapHolderCell, Biome extends string = string> {
    private readonly cells: readonly Cell[];
    /** Underlying Voronoi diagram. */
    public readonly voronoi: VoronoiDataHolder;
    private readonly options: StaticWorldHolderOptions<Biome>;
    /** Number of cells. */
    public get cellCount(): number {
        return this.cells.length;
    }

    /** Creates a new `StaticWorldHolder`. */
    public constructor(
        cells: readonly Cell[],
        voronoi: VoronoiDataHolder,
        options: StaticWorldHolderOptions<Biome>,
    ) {
        this.cells = cells;
        this.voronoi = voronoi;
        this.options = options;
    }

    /** Resolves a cell or index; throws for invalid indices. */
    private requireCell(cellOrIndex: number | Cell): Cell {
        if (typeof cellOrIndex === "number") {
            const cell = this.cells[cellOrIndex];
            if (!cell) {
                throw new Error(`Cannot find cell ${cellOrIndex}`);
            }

            return cell;
        }

        return cellOrIndex;
    }
    /**
     * Returns height of the cell center.
     *
     * @returns Height of the cell center.
     */
    public getHeightOf(cellOrIndex: number | Cell): number {
        const cell = this.requireCell(cellOrIndex);

        return cell.centerHeight;
    }

    /**
     * Returns biome of the cell.
     *
     * @returns Biome of the cell.
     */
    public getBiomeFor(cellOrIndex: number | Cell): Biome {
        const cell = this.requireCell(cellOrIndex);
        const biome = this.options.biomes[cell.biomeIndex];

        return biome;
    }
}

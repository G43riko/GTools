import type { VoronoiDataHolder } from "./common/voronoi/voronoi-data.ts";
import type { MapAccessorCell } from "./static-world-generator.ts";

/** Options of {@link StaticWorldHolder}. */
export interface StaticWorldHolderOptions<Biome extends string = string> {
    readonly seed: number;
    readonly width: number;
    readonly height: number;
    readonly biomes: Biome[];
}

/** Generated cell: biome and height of its center. */
export interface MapHolderCell extends MapAccessorCell {
    readonly biomeIndex: number;
    readonly centerHeight: number;
}
/** Result of `StaticWorldGenerator`: cells with heights and biomes plus the Voronoi diagram. */
export class StaticWorldHolder<Cell extends MapHolderCell = MapHolderCell, Biome extends string = string> {
    private readonly cells: readonly Cell[];
    public readonly voronoi: VoronoiDataHolder;
    private readonly options: StaticWorldHolderOptions<Biome>;
    /** Number of cells. */
    public get cellCount(): number {
        return this.cells.length;
    }

    public constructor(
        cells: readonly Cell[],
        voronoi: VoronoiDataHolder,
        options: StaticWorldHolderOptions<Biome>,
    ) {
        this.cells = cells;
        this.voronoi = voronoi;
        this.options = options;
    }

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
    /** @returns Height of the cell center. */
    public getHeightOf(cellOrIndex: number | Cell): number {
        const cell = this.requireCell(cellOrIndex);

        return cell.centerHeight;
    }

    /** @returns Biome of the cell. */
    public getBiomeFor(cellOrIndex: number | Cell): Biome {
        const cell = this.requireCell(cellOrIndex);
        const biome = this.options.biomes[cell.biomeIndex];

        return biome;
    }
}

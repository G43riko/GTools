import type { CanvasDrawer } from "@g43/canvas";
import { VoronoiCanvasRenderer } from "./rendering/canvas/voronoi-canvas-renderer.ts";
import type { MapHolderCell, StaticWorldHolder } from "./static-world-holder.ts";

/** Renders a {@link StaticWorldHolder} into a canvas. */
export class StaticWorldCanvasRenderer<Cell extends MapHolderCell = MapHolderCell, Biome extends string = string> {
    private readonly world: StaticWorldHolder<Cell, Biome>;
    private readonly voronoiRenderer: VoronoiCanvasRenderer;
    /**
     * Creates a new {@link StaticWorldCanvasRenderer}.
     *
     * @param world - World to render.
     */
    public constructor(
        world: StaticWorldHolder<Cell, Biome>,
    ) {
        this.world = world;
        this.voronoiRenderer = new VoronoiCanvasRenderer(world.voronoi);
    }

    /**
     * Fills every cell with the color of its biome.
     *
     * @param drawer - Target drawer.
     * @param biomeMap - CSS color of every biome; unknown biomes are pink.
     */
    public renderBiomes(drawer: CanvasDrawer, biomeMap: Map<Biome, string>): void {
        this.voronoiRenderer.renderCellVertices(drawer.context, (cellIndex) => {
            const biome = this.world.getBiomeFor(cellIndex);
            const color = biomeMap.get(biome);

            return color ?? "pink";
        });
    }
}

import { SvgElementProxy, SvgPolygonElementFactory } from "@g43/svg";
import { Color } from "@g43/tools";
import type { VoronoiDataHolder } from "../../common/voronoi/voronoi-data.ts";

/** Renders a {@link VoronoiDataHolder} as SVG. */
export class VoronoiSvgRenderer {
    private readonly voronoi: VoronoiDataHolder;

    /**
     * Creates a new {@link VoronoiSvgRenderer}.
     *
     * @param voronoi - Voronoi diagram to render.
     */
    public constructor(
        voronoi: VoronoiDataHolder,
    ) {
        this.voronoi = voronoi;
    }

    /**
     * Renders every cell as a colored polygon.
     *
     * @returns `<g>` element with a randomly (but deterministically) colored polygon per cell.
     */
    public renderCells(): SvgElementProxy {
        const parent = SvgElementProxy.create("g");
        const cellVertices = this.voronoi.getCellsVertices();
        const polygon = new SvgPolygonElementFactory();

        const colorProvider = (index: number) => Color.random(index * 153);

        cellVertices.forEach((points, index) => {
            parent.addChild(
                polygon.setPoints(points)
                    .setFillColor(colorProvider(index)).element.outerHTML,
            );
        });

        return parent;
    }
}

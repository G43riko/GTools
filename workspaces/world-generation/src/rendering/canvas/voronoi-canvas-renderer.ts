import { Color } from "@g43/tools";
import type { VoronoiDataHolder } from "../../common/voronoi/voronoi-data.ts";

/** Renders a {@link VoronoiDataHolder} into a canvas context. */
export class VoronoiCanvasRenderer {
    private readonly voronoi: VoronoiDataHolder;

    /**
     * Creates a new {@link VoronoiCanvasRenderer}.
     *
     * @param voronoi - Voronoi diagram to render.
     */
    public constructor(
        voronoi: VoronoiDataHolder,
    ) {
        this.voronoi = voronoi;
    }

    /**
     * Strokes the outline of every closed cell (was an empty stub).
     *
     * @param context - Target context.
     * @param color - Stroke color.
     * @param width - Stroke width.
     */
    public renderCells(context: CanvasRenderingContext2D, color = "black", width = 1): void {
        context.strokeStyle = color;
        context.lineWidth = width;
        context.beginPath();
        for (const cell of this.voronoi.getCellsVertices()) {
            if (cell.length < 3) {
                continue;
            }
            context.moveTo(cell[0].x, cell[0].y);
            for (let i = 1; i < cell.length; i++) {
                context.lineTo(cell[i].x, cell[i].y);
            }
            context.closePath();
        }
        context.stroke();
    }

    /** Fills a circle at every Voronoi vertex. */
    public renderVertices(context: CanvasRenderingContext2D, radius: number, color: string): void {
        context.fillStyle = color;
        this.voronoi.vertices.p.forEach(([x, y]) => {
            context.beginPath();
            context.arc(x, y, radius, 0, 2 * Math.PI);
            context.fill();
        });
    }

    /**
     * Fills every closed cell (at least 3 vertices) with its own color.
     *
     * @param context - Target context.
     * @param colorProvider - CSS color of a cell.
     */
    public renderCellVertices(
        context: CanvasRenderingContext2D,
        colorProvider: (cellIndex: number) => string = (cellIndex) => Color.random(cellIndex * 2).hex,
    ): void {
        this.voronoi.cells.v.forEach((cellVertices, cellIndex) => {
            if (cellVertices.length < 3) {
                return;
            }
            context.beginPath();
            context.fillStyle = colorProvider(cellIndex);

            cellVertices.forEach((vertexIndex, i) => {
                const vertex = this.voronoi.vertices.p[vertexIndex];

                if (i) {
                    context.lineTo(vertex[0], vertex[1]);
                } else {
                    context.moveTo(vertex[0], vertex[1]);
                }
            });
            context.fill();
        });
    }
}

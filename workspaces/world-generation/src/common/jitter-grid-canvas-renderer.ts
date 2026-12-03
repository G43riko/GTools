import type { Color } from "@g43/tools";
import type { JitterGrid } from "./jitter-grid.ts";
import type { CanvasDrawer } from "@g43/canvas";

/** Debug renderer of a {@link JitterGrid}. */
export class JitterCanvasRendererGrid {
    /**
     * Strokes the grid and fills a dot at every jittered center.
     *
     * @param grid - Grid to render.
     * @param drawer - Target drawer.
     * @param color - Color of the grid and the dots.
     * @param width - Width of the grid lines.
     */
    public static renderGrid(grid: JitterGrid, drawer: CanvasDrawer, color: string | Color, width: number): void {
        drawer.strokeGrid(
            grid.gridSize,
            grid.jitterSize,
            color,
            width,
        );

        grid.grid.forEach((center) => {
            drawer.fillArcByCenterAndRadius(center.x, center.y, 2, color);
        });
    }
}

import { type Gradient, LinearGradient, RadialGradient } from "@g43/drawing";
import type { Color } from "@g43/tools";

let idCounter = 0;

/** Converts drawing gradients into SVG gradient definitions. */
export class SvgGradientFactory {
    /**
     * Creates an SVG gradient definition with a unique id.
     *
     * @param gradient - Source linear or radial gradient.
     * @returns The generated id and the `<linearGradient>` / `<radialGradient>` markup.
     * @throws Error for unsupported gradient types.
     */
    public static createGradient(gradient: Gradient): [id: string, content: string] {
        if (LinearGradient.isLinearGradient(gradient)) {
            const newId = `linear-gradient-${idCounter++}`;

            return [newId, SvgGradientFactory.createLinearGradient(gradient, newId)];
        }

        if (RadialGradient.isRadialGradient(gradient)) {
            const newId = `radial-gradient-${idCounter++}`;

            return [newId, SvgGradientFactory.createRadialGradient(gradient, newId)];
        }

        throw new Error("Unsupported gradient: expected a linear or radial gradient");
    }

    /** Creates stops. */
    private static createStops(gradient: Gradient): string {
        return gradient.steps.map((step) =>
            `<stop offset="${step.value}" stop-color="${SvgGradientFactory.getColor(step.color)}" />`
        ).join("");
    }

    /** Creates radial gradient. */
    private static createRadialGradient(gradient: RadialGradient, id: string): string {
        const { startCenter, startRadius, endCenter, endRadius } = gradient;

        return `<radialGradient id="${id}" fx="${startCenter.x}%" fy="${startCenter.y}%" fr="${startRadius}%" cx="${endCenter.x}%" cy="${endCenter.y}%" r="${endRadius}%">${
            SvgGradientFactory.createStops(gradient)
        }</radialGradient>`;
    }

    /** Returns the color. */
    private static getColor(color: string | Color): string {
        if (typeof color === "string") {
            return color;
        }

        return color.hex;
    }

    /** Creates linear gradient. */
    private static createLinearGradient(gradient: LinearGradient, id: string): string {
        const startX = gradient.startPoint.x ?? 0;
        const startY = gradient.startPoint.y ?? 0;
        const endX = gradient.endPoint.x ?? 100;
        const endY = gradient.endPoint.y ?? 0;

        return `<linearGradient id="${id}" x1="${startX}%" y1="${startY}%" x2="${endX}%" y2="${endY}%"
>${SvgGradientFactory.createStops(gradient)}</linearGradient>`;
    }
}

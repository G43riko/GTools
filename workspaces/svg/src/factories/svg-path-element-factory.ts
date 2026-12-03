import { DrawingObjectType, type Gradient } from "@g43/drawing";
import type { Color } from "@g43/tools";
import { SvgElementFactory } from "./svg-element-factory.ts";

/** Builder of SVG `<path>` elements (fill, stroke and path length; subclasses set the path data). */
export class SvgPathElementFactory extends SvgElementFactory {
    /** Discriminator of the object type. */
    public readonly type: DrawingObjectType = DrawingObjectType.PATH;

    /** Sets (or removes) the fill color. */
    public setFillColor(color: string | Color | Gradient): this {
        return this.processColorAttribute("fill", color);
    }

    /** Fill color. */
    public get fillColor(): string | Color | Gradient {
        return this.getColorAttribute("fill");
    }

    /** Sets (or removes) the stroke color. */
    public setStrokeColor(color?: string | Color): this {
        return this.processColorAttribute("stroke", color);
    }

    /** Stroke color. */
    public get strokeColor(): string | Color {
        return this.getColorAttribute("stroke");
    }

    /** Sets (or removes) the stroke width. */
    public setStrokeWidth(width?: number): this {
        return this.processNumberAttribute("stroke-width", width);
    }

    /** Stroke width. */
    public get strokeWidth(): number {
        return this.getNumericAttribute("stroke-width");
    }

    public constructor() {
        super("path");
    }

    /** Sets the author defined path length. */
    public setPathLength(pathLength: number): this {
        return this.processNumberAttribute("pathLength", pathLength);
    }

    /** Author defined total length of the path. */
    public get pathLength(): number {
        return this.getNumericAttribute("pathLength");
    }
}

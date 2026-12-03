import { type DrawingObject, DrawingObjectType } from "@g43/drawing";
import { SvgArcElementFactory } from "./factories/svg-arc-element-factory.ts";
import { SvgCircleElementFactory } from "./factories/svg-circle-element-factory.ts";
import type { SvgElementFactory } from "./factories/svg-element-factory.ts";
import { SvgPathElementFactory } from "./factories/svg-path-element-factory.ts";
import { SvgRectElementFactory } from "./factories/svg-rect-element-factory.ts";
import { SvgHolder } from "./svg-holder.ts";
import { SvgPolygonElementFactory } from "./factories/svg-polygon-element-factory.ts";
import { SvgPolylineElementFactory } from "./factories/svg-polyline-element-factory.ts";

/**
 * Converts drawing objects (`@g43/drawing`) to SVG.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 * import { type Circle, DrawingObjectType } from "@g43/drawing";
 *
 * const circle = { type: DrawingObjectType.CIRCLE, x: 5, y: 5, radius: 2 } as Circle;
 * const svg = new PaintSvgDrawer().getSvgStringForObjects(10, 10, [circle]);
 * assertEquals(svg.includes('<circle cx="5" cy="5" r="2"'), true);
 * ```
 */
export class PaintSvgDrawer {
    /**
     * Factory creators per object type. A new factory is created for every object: a shared factory used to
     * append its (single) element repeatedly, which failed for a second object of the same type.
     */
    private readonly svgFactories: { readonly [key in DrawingObjectType]?: () => SvgElementFactory } = {
        [DrawingObjectType.RECTANGLE]: () => new SvgRectElementFactory(),
        [DrawingObjectType.ARC]: () => new SvgArcElementFactory(),
        [DrawingObjectType.CIRCLE]: () => new SvgCircleElementFactory(),
        [DrawingObjectType.POLYGON]: () => new SvgPolygonElementFactory(),
        [DrawingObjectType.POLYLINE]: () => new SvgPolylineElementFactory(),
        [DrawingObjectType.PATH]: () => new SvgPathElementFactory(),
    };

    /** Returns the svg factory for. */
    private getSvgFactoryFor(object: DrawingObject): SvgElementFactory {
        const createFactory = this.svgFactories[object.type];
        if (createFactory) {
            return createFactory().setFrom(object);
        }

        throw new Error(`Cannot find svg factory for object '${object.type}'`);
    }

    /**
     * Draws all objects into a new {@link SvgHolder}.
     *
     * @param width - Width of the SVG.
     * @param height - Height of the SVG.
     * @param objects - Objects to draw (in order).
     * @returns Holder containing all objects.
     * @throws Error for unsupported object types.
     */
    public getSvgHolderForObjects(width: number, height: number, objects: readonly DrawingObject[]): SvgHolder {
        const svgHolder = SvgHolder.createNew({ x: width, y: height });
        for (const object of objects) {
            svgHolder.append(this.getSvgFactoryFor(object));
        }

        return svgHolder;
    }

    /**
     * Works without a DOM.
     *
     * @returns SVG markup of all objects.
     */
    public getSvgStringForObjects(width: number, height: number, objects: readonly DrawingObject[]): string {
        return this.getSvgHolderForObjects(width, height, objects).svg.outerHTML;
    }

    /**
     * Requires a DOM.
     *
     * @returns Parsed SVG element of all objects.
     * @throws Error when no DOM is available.
     */
    public getSvgForObjects(width: number, height: number, objects: readonly DrawingObject[]): SVGSVGElement {
        const svgElement = this.getSvgHolderForObjects(width, height, objects).getSvgElement;
        if (!svgElement) {
            throw new Error("Cannot get svg element");
        }

        return svgElement;
    }
}

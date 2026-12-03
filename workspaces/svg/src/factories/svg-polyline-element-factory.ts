import { type DrawerPolyline, DrawingObjectType } from "@g43/drawing";
import type { Color } from "@g43/tools";
import type { ReadonlySimpleVector2 } from "@g43/types";
import { SvgElementFactory } from "./svg-element-factory.ts";

/** Builder of open polylines (rendered as an unfilled SVG `<path>`). */
export class SvgPolylineElementFactory extends SvgElementFactory {
    /** Discriminator of the object type. */
    public readonly type: typeof DrawingObjectType.POLYLINE = DrawingObjectType.POLYLINE;
    private points: ReadonlySimpleVector2[] = [];

    /** Sets (or removes) the stroke color. */
    public setStrokeColor(color: string | Color): this {
        return this.processColorAttribute("stroke", color);
    }

    /** Stroke color. */
    public get strokeColor(): string | Color {
        return this.getColorAttribute("stroke");
    }

    /** Sets (or removes) the stroke width. */
    public setStrokeWidth(width: number): this {
        return this.processNumberAttribute("stroke-width", width);
    }

    /** Stroke width. */
    public get strokeWidth(): number {
        return this.getNumericAttribute("stroke-width");
    }

    public constructor() {
        super("path");
        this.element.setAttribute("fill", "none");
    }

    /**
     * Creates a polyline from points (objects or `[x, y]` tuples).
     *
     * @param points - Points of the polyline.
     * @returns A new factory.
     */
    public static fromPoints(points: readonly (ReadonlySimpleVector2 | [number, number])[]): SvgPolylineElementFactory {
        return new SvgPolylineElementFactory().setPoints(points);
    }

    /** Sets the author defined path length. */
    public setPathLength(pathLength: number): this {
        return this.processNumberAttribute("pathLength", pathLength);
    }

    /** Author defined total length of the path. */
    public get pathLength(): number {
        return this.getNumericAttribute("pathLength");
    }

    /** Sets all properties from the given object. */
    public override setFrom(polygon: DrawerPolyline): this {
        return this.setPoints(polygon.points)
            .setStrokeColor(polygon.strokeColor)
            .setStrokeWidth(polygon.strokeWidth ?? this.strokeWidth);
    }

    /** Sets the points. */
    public setPoints(points: readonly (ReadonlySimpleVector2 | [number, number])[]): this {
        this.points = points.map((e) => ("length" in e ? { x: e[0], y: e[1] } : e));

        return this.onPathChange();
    }

    /** Adds points. */
    public addPoints(...points: (ReadonlySimpleVector2 | [number, number])[]): this {
        this.points.push(...points.map((e) => ("length" in e ? { x: e[0], y: e[1] } : e)));

        return this.onPathChange();
    }

    /** Called whenever the path changes. */
    private onPathChange(): this {
        this._element.setAttribute("d", this.getPath());

        return this;
    }

    /**
     * Converts points into SVG path data (`M x y L x y x y …`).
     *
     * @param points - Points of the polyline.
     * @returns Path data, empty for no points (a single point produces only the `M` command).
     *
     * @example
     * ```ts
     * import { assertEquals } from "@std/assert";
     *
     * assertEquals(SvgPolylineElementFactory.getPathFromPoints([{ x: 0, y: 0 }, { x: 1, y: 2 }, { x: 3, y: 4 }]), "M0 0L1 2 3 4");
     * ```
     */
    public static getPathFromPoints(points: readonly ReadonlySimpleVector2[]): string {
        if (!points.length) {
            return "";
        }
        // String concatenation instead of an array join; no trailing space and no dangling `L` for a single point.
        let result = `M${points[0].x} ${points[0].y}`;
        for (let i = 1; i < points.length; i++) {
            result += `${i === 1 ? "L" : " "}${points[i].x} ${points[i].y}`;
        }

        return result;
    }

    /** Returns the path data. */
    private getPath(): string {
        return SvgPolylineElementFactory.getPathFromPoints(this.points);
    }
}

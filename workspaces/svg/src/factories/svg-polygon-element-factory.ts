import { DrawingObjectType, type Polygon2d } from "@g43/drawing";
import type { ReadonlySimpleVector2 } from "@g43/types";
import { SvgPathElementFactory } from "./svg-path-element-factory.ts";
import { SvgPolylineElementFactory } from "./svg-polyline-element-factory.ts";

/** Builder of closed polygons (rendered as an SVG `<path>` ending with `Z`). */
export class SvgPolygonElementFactory extends SvgPathElementFactory {
    /** Discriminator of the object type. */
    public override readonly type: typeof DrawingObjectType.POLYGON = DrawingObjectType.POLYGON;
    private points: ReadonlySimpleVector2[] = [];

    /** Creates an instance from polygon. */
    public static fromPolygon(
        polygon: Polygon2d,
        factory: SvgPolygonElementFactory = new SvgPolygonElementFactory(),
    ): SvgPolygonElementFactory {
        return factory.setFrom(polygon);
    }

    /** Sets all properties from the given object. */
    public override setFrom(polygon: Polygon2d): this {
        return this.setPoints(polygon.points)
            .setFillColor(polygon.fillColor)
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

    /** Returns the path from points. */
    public static getPathFromPoints(points: readonly ReadonlySimpleVector2[]): string {
        return `${SvgPolylineElementFactory.getPathFromPoints(points)}Z`;
    }

    /** Returns the path data. */
    private getPath(): string {
        return SvgPolygonElementFactory.getPathFromPoints(this.points);
    }
}

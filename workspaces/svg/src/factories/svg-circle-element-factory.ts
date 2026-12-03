import { type Circle, DrawingObjectType, PositionAble } from "@g43/drawing";
import type { Color } from "@g43/tools";
import type { ReadonlySimpleVector2 } from "@g43/types";
import { SvgElementFactory } from "./svg-element-factory.ts";

/**
 * Builds `<circle>` elements.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const circle = new SvgCircleElementFactory().setCenter(5, 6).setRadius(3);
 * assertEquals(circle.radius, 3);
 * assertEquals(circle.getSvgString(), '<circle cx="5" cy="6" r="3"></circle>');
 * ```
 */
export class SvgCircleElementFactory extends SvgElementFactory {
    /** Discriminator of the object type. */
    public readonly type: typeof DrawingObjectType.CIRCLE = DrawingObjectType.CIRCLE;

    /** Creates a factory from a drawing circle. */
    public static fromCircle(
        circle: Circle,
        factory: SvgCircleElementFactory = new SvgCircleElementFactory(),
    ): SvgCircleElementFactory {
        return factory.setFrom(circle);
    }

    /** Sets center, radius and style from a drawing circle. */
    public override setFrom(circle: Circle): this {
        return super.setFrom(circle)
            .setCenter(PositionAble.extractPosition(circle))
            .setRadius(circle.radius);
    }

    /** Updates only the properties defined on `circle`. */
    public override patchFrom(circle: Partial<Circle>): this {
        super.patchFrom(circle);
        if ((typeof circle.x === "number" && typeof circle.y === "number") || circle.position) {
            this.setCenter(PositionAble.extractPosition(circle));
        }
        if (typeof circle.radius === "number") {
            this.setRadius(circle.radius);
        }

        return this;
    }

    /** Sets (or removes) the `fill` attribute. */
    public setFillColor(color?: string | Color): this {
        return this.processColorAttribute("fill", color);
    }

    /** `fill` attribute. */
    public get fillColor(): string | Color {
        return this.getColorAttribute("fill");
    }

    /** Sets (or removes) the `stroke` attribute. */
    public setStrokeColor(color?: string | Color): this {
        return this.processColorAttribute("stroke", color);
    }

    /** `stroke` attribute. */
    public get strokeColor(): string | Color {
        return this.getColorAttribute("stroke");
    }

    /** Sets (or removes) the `stroke-width` attribute. */
    public setStrokeWidth(width?: number): this {
        return this.processNumberAttribute("stroke-width", width);
    }

    /** `stroke-width` attribute. */
    public get strokeWidth(): number {
        return this.getNumericAttribute("stroke-width");
    }

    /** Sets `cx` and `cy`. */
    public setCenter(center: ReadonlySimpleVector2): this;
    /** Sets `cx` and `cy`. */
    public setCenter(x: number, y: number): this;
    public setCenter(
        valueA: ReadonlySimpleVector2 | number,
        valueB?: number,
    ): this {
        return this.processVectorAttributes("cx", "cy", valueA, valueB);
    }

    /** Sets the `r` attribute. */
    public setRadius(r: number): this {
        return this.processNumberAttribute("r", r);
    }

    /** `r` attribute. */
    public get radius(): number {
        return this.getNumericAttribute("r");
    }

    /** Sets the `cx` attribute. */
    public setCx(x: number): this {
        return this.processNumberAttribute("cx", x);
    }

    /** `cx` attribute. */
    public get cx(): number {
        return this.getNumericAttribute("cx");
    }

    /** Sets the `cy` attribute. */
    public setCy(y: number): this {
        return this.processNumberAttribute("cy", y);
    }

    /** `cy` attribute. */
    public get cy(): number {
        return this.getNumericAttribute("cy");
    }

    /** Sets the `pathLength` attribute. */
    public setPathLength(pathLength: number): this {
        return this.processNumberAttribute("pathLength", pathLength);
    }

    /** `pathLength` attribute. */
    public get pathLength(): number {
        return this.getNumericAttribute("pathLength");
    }

    public constructor() {
        super("circle");
    }
}

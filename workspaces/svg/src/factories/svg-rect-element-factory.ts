import { DrawingObjectType, type Gradient, PositionAble, type Rectangle, SizeAble } from "@g43/drawing";
import type { Color } from "@g43/tools";
import type { ReadonlySimpleVector2 } from "@g43/types";
import { SvgElementFactory } from "./svg-element-factory.ts";

/** Builds `<rect>` elements. */
export class SvgRectElementFactory extends SvgElementFactory {
    /** Discriminator of the object type. */
    public readonly type: typeof DrawingObjectType.RECTANGLE = DrawingObjectType.RECTANGLE;

    /** Creates an instance from rectangle. */
    public static fromRectangle(
        rectangle: Rectangle,
        factory: SvgRectElementFactory = new SvgRectElementFactory(),
    ): SvgRectElementFactory {
        return factory.setFrom(rectangle);
    }

    /** Updates only the properties defined on the given object. */
    public override patchFrom(rectangle: Partial<Rectangle>): this {
        try {
            this.setPosition(PositionAble.extractPosition(rectangle));
        } catch (_: unknown) {
            // empty
        }
        try {
            this.setSize(SizeAble.extractSize(rectangle));
        } catch (_: unknown) {
            // empty
        }
        if (rectangle.fillColor) {
            this.setFillColor(rectangle.fillColor);
        }
        if (rectangle.strokeColor) {
            this.setStrokeColor(rectangle.strokeColor);
        }
        if (rectangle.strokeWidth) {
            this.setStrokeWidth(rectangle.strokeWidth);
        }

        return this;
    }

    /** Sets all properties from the given object. */
    public override setFrom(rectangle: Rectangle): this {
        return this.setPosition(PositionAble.extractPosition(rectangle))
            .setSize(SizeAble.extractSize(rectangle))
            .setFillColor(rectangle.fillColor)
            .setStrokeColor(rectangle.strokeColor)
            .setStrokeWidth(rectangle.strokeWidth ?? this.strokeWidth);
    }

    /** Sets (or removes) the fill color. */
    public setFillColor(color: string | Color | Gradient): this {
        return this.processColorAttribute("fill", color);
    }

    /** Fill color. */
    public get fillColor(): string | Color | Gradient {
        return this._element.getAttribute("fill") as string;
    }

    /** Sets (or removes) the stroke color. */
    public setStrokeColor(color?: string | Color): this {
        return this.processColorAttribute("stroke", color);
    }

    /** Stroke color. */
    public get strokeColor(): string | Color {
        return this._element.getAttribute("stroke") as string;
    }

    /** Sets (or removes) the stroke width. */
    public setStrokeWidth(width?: number): this {
        return this.processNumberAttribute("stroke-width", width);
    }

    /** Stroke width. */
    public get strokeWidth(): number {
        return this.getNumericAttribute("stroke-width");
    }

    /** Sets the size. */
    public setSize(size: ReadonlySimpleVector2): this;
    /** Sets the size. */
    public setSize(x: number, y: number): this;
    public setSize(
        valueA: ReadonlySimpleVector2 | number,
        valueB?: number,
    ): this {
        return this.processVectorAttributes("width", "height", valueA, valueB);
    }

    /** Sets the position. */
    public setPosition(position: ReadonlySimpleVector2): this;
    /** Sets the position. */
    public setPosition(x: number, y: number): this;
    public setPosition(
        valueA: ReadonlySimpleVector2 | number,
        valueB?: number,
    ): this {
        return this.processVectorAttributes("x", "y", valueA, valueB);
    }

    /** Sets the width. */
    public setWidth(x: number): this {
        return this.processNumberAttribute("width", x);
    }

    /** Width (size along x). */
    public get width(): number {
        return this.getNumericAttribute("width");
    }

    /** Sets the height. */
    public setHeight(y: number): this {
        return this.processNumberAttribute("height", y);
    }

    /** Height (size along y). */
    public get height(): number {
        return this.getNumericAttribute("height");
    }

    /** Sets the x. */
    public setX(x: number): this {
        return this.processNumberAttribute("x", x);
    }

    /** X coordinate. */
    public get x(): number {
        return this.getNumericAttribute("x");
    }

    /** Sets the y. */
    public setY(y: number): this {
        return this.processNumberAttribute("y", y);
    }

    /** Y coordinate. */
    public get y(): number {
        return this.getNumericAttribute("y");
    }

    /** Sets the rx. */
    public setRx(x: number): this {
        return this.processNumberAttribute("rx", x);
    }

    /** Sets the round. */
    public setRound(round: ReadonlySimpleVector2): this;
    /** Sets the round. */
    public setRound(rx: number, ry: number): this;
    public setRound(
        valueA: ReadonlySimpleVector2 | number,
        valueB?: number,
    ): this {
        return this.processVectorAttributes("rx", "ry", valueA, valueB);
    }

    /** Horizontal corner radius. */
    public get rx(): number {
        return this.getNumericAttribute("rx");
    }

    /** Sets the ry. */
    public setRy(y: number): this {
        return this.processNumberAttribute("ry", y);
    }

    /** Vertical corner radius. */
    public get ry(): number {
        return this.getNumericAttribute("ry");
    }

    /** Sets the author defined path length. */
    public setPathLength(pathLength: number): this {
        return this.processNumberAttribute("pathLength", pathLength);
    }

    /** Author defined total length of the path. */
    public get pathLength(): number {
        return this.getNumericAttribute("pathLength");
    }

    public constructor() {
        super("rect");
    }
}

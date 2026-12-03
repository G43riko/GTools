import { DrawingObjectType, type Gradient, type Text } from "@g43/drawing";
import type { Color } from "@g43/tools";
import type { PartiallyRequired, ReadonlySimpleVector2 } from "@g43/types";
import { SvgElementFactory } from "./svg-element-factory.ts";

/**
 * Builder of SVG `<text>` elements.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const text = new SvgTextElementFactory().setPosition(10, 20).setText("Hi").setHorizontalAlign("center");
 * assertEquals(text.getSvgString(), `<text x="10" y="20" text-anchor="middle">Hi</text>`);
 * ```
 */
export class SvgTextElementFactory extends SvgElementFactory {
    /** Discriminator of the object type. */
    public readonly type: typeof DrawingObjectType.TEXT = DrawingObjectType.TEXT;

    /** Creates an instance from the given values. */
    public static from(
        text: PartiallyRequired<Text, "x" | "y" | "text" | "type">,
        result: SvgTextElementFactory = new SvgTextElementFactory(),
    ): SvgTextElementFactory {
        return result.setFrom(text);
    }

    /** Sets all properties from the given object. */
    public override setFrom(text: PartiallyRequired<Text, "x" | "y" | "text" | "type">): this {
        const result = this.setPosition(text.x, text.y)
            .setText(text.text)
            .setStrokeWidth(text.strokeWidth ?? this.strokeWidth);

        if (text.fillColor) {
            result.setFillColor(text.fillColor);
        }
        if (text.strokeColor) {
            result.setStrokeColor(text.strokeColor);
        }
        if (text.weight) {
            result.setWeight(text.weight);
        }
        if (text.font) {
            result.setFont(text.font);
        }
        if (text.fontSize) {
            result.setFontSize(text.fontSize);
        }
        if (text.verticalAlign) {
            result.setVerticalAlign(text.verticalAlign);
        }
        if (text.horizontalAlign) {
            result.setHorizontalAlign(text.horizontalAlign);
        }

        return result;
    }

    /** Sets (or removes) the fill color. */
    public setFillColor(color: string | Color | Gradient): this {
        return this.processColorAttribute("fill", color);
    }

    /** Fill color. */
    public get fillColor(): string | Color | Gradient {
        return this._element.getAttribute("fill") as string;
    }

    /** Sets the font. */
    public setFont(font: string): this {
        this._element.setAttribute("font-family", font);

        return this;
    }

    /** Sets (or removes) the stroke color. */
    public setStrokeColor(color: string | Color): this {
        return this.processColorAttribute("stroke", color);
    }

    /** Stroke color. */
    public get strokeColor(): string | Color {
        return this._element.getAttribute("stroke") as string;
    }

    /** Sets (or removes) the stroke width. */
    public setStrokeWidth(width: number): this {
        return this.processNumberAttribute("stroke-width", width);
    }

    /** Stroke width. */
    public get strokeWidth(): number {
        return this.getNumericAttribute("stroke-width");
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

    /** Sets the text. */
    public setText(text: string): this {
        this._element.textContent = text;

        return this;
    }

    /** Text content. */
    public get text(): string | undefined {
        return this._element.textContent;
    }

    /** Sets the horizontal align. */
    public setHorizontalAlign(align: "left" | "center" | "right" | "start" | "middle" | "end"): this {
        if (align === "left" || align === "start") {
            this._element.setAttribute("text-anchor", "start");
        } else if (align === "right" || align === "end") {
            this._element.setAttribute("text-anchor", "end");
        } else {
            this._element.setAttribute("text-anchor", "middle");
        }

        return this;
    }

    /** Horizontal alignment. */
    public get horizontalAlign(): "start" | "middle" | "end" | undefined {
        return this._element.getAttribute("text-anchor") as "start" | "middle" | "end";
    }

    /** Sets the vertical align. */
    public setVerticalAlign(align: "top" | "middle" | "bottom" | "hanging" | "baseline" | "central"): this {
        if (align === "central") {
            this._element.setAttribute("alignment-baseline", "central");
        } else if (align === "hanging" || align === "top") {
            this._element.setAttribute("alignment-baseline", "hanging");
        } else if (align === "baseline" || align === "bottom") {
            this._element.setAttribute("alignment-baseline", "baseline");
        } else {
            this._element.setAttribute("alignment-baseline", "middle");
        }

        return this;
    }

    /** Sets the weight. */
    public setWeight(size: "normal" | "bold" | "bolder" | "lighter" | number): this {
        if (typeof size === "number") {
            return this.processNumberAttribute("font-weight", size);
        }

        this._element.setAttribute("font-weight", size);

        return this;
    }

    /** Font weight. */
    public get fontWeight(): string {
        return this._element.getAttribute("font-weight") as string;
    }

    /** Sets the font size. */
    public setFontSize(size: number | string): this {
        if (typeof size === "number") {
            this._element.setAttribute("font-size", `${size}px`);
        } else {
            this._element.setAttribute("font-size", size);
        }

        return this;
    }

    /** Font size in pixels. */
    public get fontSize(): string | undefined {
        return this._element.getAttribute("font-size");
    }

    /** Vertical alignment. */
    public get verticalAlign(): "middle" | "hanging" | "baseline" | undefined {
        return this._element.getAttribute("alignment-baseline") as "middle" | "hanging" | "baseline";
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

    public constructor() {
        super("text");
    }
}

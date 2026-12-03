import { type DrawingObject, type DrawingObjectType, Gradient } from "@g43/drawing";
import { Color } from "@g43/tools";
import type { ReadonlySimpleVector2 } from "@g43/types";
import { SvgElementProxy, type SvgElementProxyAttribute } from "../proxy/svg-element-proxy.ts";
import { SvgGradientFactory } from "./svg-gradient-factory.ts";

let idCounter = 0;

/** Common style properties every drawing object may define. */
interface CommonStyle {
    readonly fillColor?: string | Color | Gradient;
    readonly strokeColor?: string | Color;
    readonly strokeWidth?: number;
}

/**
 * Base class of the SVG element builders.
 *
 * Works both in the browser (real DOM elements) and in Deno/Node (string based {@link SvgElementProxy}).
 */
export abstract class SvgElementFactory {
    /** Type of the drawing objects this factory handles. */
    public abstract readonly type: DrawingObjectType;
    /** Unique identifier. */
    public readonly id: string = `element-${idCounter++}`;
    /** Svg ns. */
    protected static readonly svgNS = "http://www.w3.org/2000/svg";
    /** Element. */
    protected readonly _element: SvgElementProxy;
    /** CSS classes of the element. */
    public readonly classList: DOMTokenList;

    /** Wrapped element. */
    public get element(): SvgElementProxy {
        return this._element;
    }

    /** Returns the svg string. */
    public getSvgString(): string {
        return this._element.outerHTML;
    }

    private _hoverStyles = "";
    private _styles = "";
    private readonly _defs: string[] = [];
    /** Element name. */
    public readonly elementName: string;
    /** Creates a new `SvgElementFactory`. */
    protected constructor(elementName: string) {
        this.elementName = elementName;
        this._element = SvgElementProxy.create(this.elementName);
        this.classList = this._element.classList;
    }

    /** Adds class name. */
    public addClassName(className: string): this {
        this.classList.add(className);

        return this;
    }

    /**
     * Overrides the current factory data by data from the given object.
     *
     * The default implementation applies the common style properties (fill, stroke, stroke width) and removes
     * the ones the object does not define; subclasses add their shape specific properties.
     *
     * @param object - Source of the data.
     */
    public setFrom(object: DrawingObject): this {
        const style = object as CommonStyle;
        this.processColorAttribute("fill", style.fillColor);
        this.processColorAttribute("stroke", style.strokeColor);

        return this.processNumberAttribute("stroke-width", style.strokeWidth);
    }

    /**
     * Updates only the properties defined on the given (partial) object, everything else is kept.
     *
     * The default implementation patches the common style properties (fill, stroke, stroke width).
     *
     * @param object - Source of the data.
     */
    public patchFrom(object: Partial<DrawingObject>): this {
        const style = object as CommonStyle;
        if (style.fillColor !== undefined) {
            this.processColorAttribute("fill", style.fillColor);
        }
        if (style.strokeColor !== undefined) {
            this.processColorAttribute("stroke", style.strokeColor);
        }
        if (style.strokeWidth !== undefined) {
            this.processNumberAttribute("stroke-width", style.strokeWidth);
        }

        return this;
    }
    /** Sets the transform single. */
    public setTransformSingle(
        rot: number,
        originX: number,
        originY: number,
        posX: number,
        posY: number,
        scaleX: number,
        scaleY: number,
    ): this {
        const transform = `
               rotate(${rot} ${originX} ${originY})
               translate(${posX} ${posY})
               scale(${scaleX} ${scaleY})`;

        this._element.setAttribute("transform", transform);

        return this;
    }

    /** Sets the transform. */
    public setTransform(position: ReadonlySimpleVector2, rotation: number, scale: ReadonlySimpleVector2): this {
        return this.setTransformSingle(
            rotation,
            position.x,
            position.y,
            position.x,
            position.y,
            scale.x,
            scale.y,
        );
    }

    /** Sets the styles. */
    public setStyles(styles: string): this {
        this._styles = styles;

        return this;
    }

    /** Sets the hover styles. */
    public setHoverStyles(hoverAble: string): this {
        this._hoverStyles = hoverAble;

        if (this._hoverStyles) {
            this._element.setAttribute("class", `hover-able-${this.id}`);
        } else {
            this._element.removeAttribute("class");
        }

        return this;
    }

    /** Returns the defs string. */
    public getDefsString(): string {
        if (!this._defs.length) {
            return "";
        }

        return `<defs>${this._defs.join(" ")}</defs>`;
    }

    /** Returns the style string. */
    public getStyleString(): string {
        const styles: string[] = [];

        if (this._styles) {
            styles.push(`
                .hover-able-${this.id} {
                    ${this._styles}
                }
            `);
        }

        if (this._hoverStyles) {
            styles.push(`
                .hover-able-${this.id}:hover {
                    ${this._hoverStyles}
                }
            `);
        }
        if (!styles.length) {
            return "";
        }

        return `<style>${styles.join(" ")}</style>`;
    }

    /** Processes color attribute. */
    protected processColorAttribute(
        attribute: "fill" | "stroke",
        color?: string | Color | Gradient | undefined,
    ): this {
        if (!color) {
            this._element.removeAttribute(attribute);

            return this;
        }
        if (typeof color === "string") {
            this._element.setAttribute(attribute, color);
        } else if (color instanceof Color) {
            this._element.setAttribute(attribute, color.hex);
        } else if (Gradient.isGradient(color)) {
            const [id, gradient] = SvgGradientFactory.createGradient(color);
            this._defs.push(gradient);
            this._element.setAttribute(attribute, `url(#${id})`);
        } else {
            this._element.removeAttribute(attribute);
        }

        return this;
    }

    /** Processes vector attributes. */
    protected processVectorAttributes(
        attributeX: "rx" | "cx" | "x" | "width",
        attributeY: "ry" | "cy" | "y" | "height",
        valueA: ReadonlySimpleVector2 | number,
        valueB?: number,
    ): this {
        if (typeof valueA === "number") {
            this.processNumberAttribute(attributeX, valueA);
            this.processNumberAttribute(attributeY, valueB as number);
        } else {
            this.processNumberAttribute(attributeX, valueA.x);
            this.processNumberAttribute(attributeY, valueA.y);
        }

        return this;
    }

    /** Processes number attribute. */
    protected processNumberAttribute(attribute: string, value?: number): this {
        if (typeof value === "number") {
            this._element.setAttribute(attribute as SvgElementProxyAttribute, value.toString());
        } else {
            this._element.removeAttribute(attribute);
        }

        return this;
    }

    /** Returns the numeric attribute. */
    protected getNumericAttribute(key: SvgElementProxyAttribute): number {
        return +(this._element.getAttribute(key) as string);
    }

    /** Returns the color attribute. */
    protected getColorAttribute(key: SvgElementProxyAttribute): string | Color {
        return this._element.getAttribute(key) as string;
    }
}

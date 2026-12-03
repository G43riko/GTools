import type { ReadonlySimpleVector2 } from "@g43/types";
import { SvgArcElementFactory } from "./factories/svg-arc-element-factory.ts";
import { SvgCircleElementFactory } from "./factories/svg-circle-element-factory.ts";
import { SvgElementFactory } from "./factories/svg-element-factory.ts";
import { SvgPathElementFactory } from "./factories/svg-path-element-factory.ts";
import { SvgRectElementFactory } from "./factories/svg-rect-element-factory.ts";
import { SvgElementProxy } from "./proxy/svg-element-proxy.ts";

/** Factory creators passed to {@link SvgHolder.add}. */
export interface SvgHolderFactories {
    /** Rect. */
    readonly rect: () => SvgRectElementFactory;
    /** Circle. */
    readonly circle: () => SvgCircleElementFactory;
    /** Path. */
    readonly path: () => SvgPathElementFactory;
    /** Arc. */
    readonly arc: () => SvgArcElementFactory;
}

const svgHolderAddParameter: SvgHolderFactories = Object.freeze(
    {
        rect: () => new SvgRectElementFactory(),
        circle: () => new SvgCircleElementFactory(),
        path: () => new SvgPathElementFactory(),
        arc: () => new SvgArcElementFactory(),
    } as const,
);

/**
 * Root `<svg>` element with helpers to add shapes.
 *
 * Works without a DOM (elements are then serialized with {@link SvgHolder.toString}).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const svg = SvgHolder.createNew({ x: 10, y: 10 })
 *     .add((create) => create.circle().setCenter(5, 5).setRadius(2))
 *     .toString();
 * assertEquals(svg.includes('<circle cx="5" cy="5" r="2"></circle>'), true);
 * ```
 */
export class SvgHolder {
    /**
     * Creates a holder of a new empty `<svg>` element.
     *
     * @param size - Optional `width` and `height` attributes.
     * @returns New holder of an empty `<svg>`.
     */
    public static createNew(size?: ReadonlySimpleVector2): SvgHolder {
        const svgElement = SvgElementProxy.create("svg");
        if (size) {
            svgElement.setAttributeNumber("width", size.x);
            svgElement.setAttributeNumber("height", size.y);
        }

        return new SvgHolder(svgElement);
    }
    /** Root element. */
    public readonly svg: SvgElementProxy;

    /**
     * Creates a new {@link SvgHolder}.
     *
     * @param svg - Root `<svg>` element.
     */
    public constructor(svg: SvgElementProxy) {
        this.svg = svg;
    }

    /**
     * Returns the SVG markup.
     *
     * @returns The SVG markup.
     */
    public toString(): string {
        return this.svg.outerHTML;
    }

    /** Parses the markup into a DOM element; `undefined` without a DOM. */
    public get getSvgElement(): SVGSVGElement | undefined {
        if (typeof document === "undefined") {
            return undefined;
        }

        const parent = document.createElement("div");
        parent.innerHTML = this.svg.outerHTML;

        const svgElement = parent.querySelector("svg");

        return svgElement as SVGSVGElement;
    }

    /**
     * Adds an element created by `callback` (which gets factories of the common shapes).
     *
     * @returns This holder.
     */
    public add(
        callback: (
            creator: SvgHolderFactories,
        ) => SvgElementFactory | SVGElement,
    ): this {
        return this.append(callback(svgHolderAddParameter));
    }

    /**
     * Appends an element; for factories also their styles and definitions.
     *
     * @returns This holder.
     */
    public append(
        element: SvgElementFactory | SVGElement | SvgElementProxy,
    ): this {
        if (element instanceof SvgElementFactory) {
            const styles = element.getStyleString();
            if (styles) {
                this.svg.addChild(styles);
            }
            const defs = element.getDefsString();
            if (defs) {
                this.svg.addChild(defs);
            }
            this.svg.addChild(element.element);
        } else {
            this.svg.addChild(element);
        }

        return this;
    }

    /**
     * Removes the SVG previously appended to `element`.
     *
     * @returns This holder.
     */
    public removeFrom(element: Element): this {
        // used to throw when the element was attached, i.e. exactly when removing makes sense
        this.svg.removeFrom(element);

        return this;
    }

    /**
     * Renders the SVG into `element` (`document.body` by default).
     *
     * @returns This holder.
     * @throws Error when the SVG is already attached.
     */
    public appendTo(element: Element = document.body): this {
        if (this.svg.parentElement) {
            throw new Error("SVG Element is already in DOM");
        }
        this.svg.appendTo(element);

        return this;
    }
}

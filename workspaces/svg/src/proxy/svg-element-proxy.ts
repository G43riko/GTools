import type { XYWH } from "@g43/types";
import { CustomSvgElement } from "./custom-svg-element.ts";
import { DOMSvgElement } from "./dom-svg-element.ts";

const svgNS = "http://www.w3.org/2000/svg";

/** Attributes shared by all SVG elements. */
export type CommonAttribute = "title" | "class" | "transform";
/** Attributes supported by {@link SvgElementProxy}. */
export type SvgElementProxyAttribute =
    | "d"
    | "fill"
    | "stroke"
    | "stroke-width"
    | "pathLength"
    | "r"
    | "cx"
    | "cy"
    | "rx"
    | "ry"
    | "x"
    | "y"
    | "width"
    | "height"
    | "font-size"
    | "alignment-baseline"
    | "text-anchor"
    | "stroke-dasharray"
    | "font-weight"
    | "font-family"
    | "x1"
    | "x2"
    | "y1"
    | "y2"
    | CommonAttribute;

/** SVG element abstraction working with and without a DOM. */
export interface SvgElementProxy {
    /** Parent element, if any. */
    readonly parentElement?: SvgElementProxy;
    /** Serialized markup of the element. */
    readonly outerHTML: string;

    /** CSS classes of the element. */
    readonly classList: DOMTokenList;

    /** Text content of the element. */
    textContent: string;

    /** Adds event listener. */
    addEventListener<K extends keyof SVGElementEventMap>(
        type: K,
        listener: (this: SVGElement, ev: SVGElementEventMap[K]) => any,
        options?: boolean | AddEventListenerOptions,
    ): void;

    /** Removes event listener. */
    removeEventListener<K extends keyof SVGElementEventMap>(
        type: K,
        listener: (this: SVGElement, ev: SVGElementEventMap[K]) => any,
        options?: boolean | AddEventListenerOptions,
    ): void;

    /** Calculates the bounding box. */
    calculateBoundingBox(): XYWH;

    /** Returns the first descendant matching the selector. */
    querySelector(selector: string): SvgElementProxy | undefined;

    /** Adds child. */
    addChild(child: SVGElement | SvgElementProxy | string): void;

    /** Sets the attribute. */
    setAttribute(attribute: SvgElementProxyAttribute, value?: string): void;

    /** Sets the attribute number. */
    setAttributeNumber(attribute: SvgElementProxyAttribute, value: number): void;

    /** Returns the attribute. */
    getAttribute(attribute: SvgElementProxyAttribute): string | undefined;

    /** Removes attribute. */
    removeAttribute(attribute: string): void;

    /** Appends this element as the last child of `element`. */
    appendTo(element?: Element): void;

    /** Inserts this element as the first child of `element`. */
    prependTo(element?: Element): void;

    /** Removes this element from `element`. */
    removeFrom(element: Element): void;

    /** Removes all content. */
    clear(): void;
}

/** SVG element abstraction working with and without a DOM. */
export const SvgElementProxy = {
    create: (name: string): SvgElementProxy => {
        if (typeof document === "undefined") {
            return new CustomSvgElement(name);
        }

        const element = document.createElementNS(svgNS, name);

        return new DOMSvgElement(element);
    },
};

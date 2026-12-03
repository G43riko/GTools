import type { XYWH } from "@g43/types";
import type { SvgElementProxy, SvgElementProxyAttribute } from "./svg-element-proxy.ts";

/** {@link SvgElementProxy} backed by a real DOM element. */
export class DOMSvgElement implements SvgElementProxy {
    /** CSS classes of the element. */
    public readonly classList: DOMTokenList;

    /** Text content of the element. */
    public get textContent(): string {
        return this.element.textContent as string;
    }

    public set textContent(text: string) {
        this.element.textContent = text;
    }

    /** Wrapped element. */
    public readonly element: SVGElement;
    /** Parent element, if any. */
    public get parentElement(): SvgElementProxy | undefined {
        return this.element.parentElement ? new DOMSvgElement(this.element.parentNode as SVGElement) : undefined;
    }
    /** Creates a new `DOMSvgElement`. */
    public constructor(element: SVGElement) {
        this.element = element;
        this.classList = this.element.classList;
    }
    /** Adds event listener. */
    public addEventListener<K extends keyof SVGElementEventMap>(
        type: K,
        listener: (this: SVGElement, ev: SVGElementEventMap[K]) => any,
        options?: boolean | AddEventListenerOptions,
    ): void {
        this.element.addEventListener(type, listener, options);
    }

    /** Removes event listener. */
    public removeEventListener<K extends keyof SVGElementEventMap>(
        type: K,
        listener: (this: SVGElement, ev: SVGElementEventMap[K]) => any,
        options?: boolean | AddEventListenerOptions,
    ): void {
        this.element.removeEventListener(type, listener, options);
    }

    /** Adds child. */
    public addChild(child: SVGElement | SvgElementProxy | string): void {
        if (child instanceof Element) {
            this.element.append(child);
        } else if (typeof child === "string") {
            this.element.innerHTML += child;
        } else if (child instanceof DOMSvgElement) {
            this.element.append(child.element);
        } else {
            console.error({ child });
            throw new Error("SOMETHING IS WRONG");
        }
    }

    /** Returns the first descendant matching the selector. */
    public querySelector(selector: string): SvgElementProxy | undefined {
        const foundElement = this.element.querySelector<SVGElement>(selector);

        if (foundElement) {
            return new DOMSvgElement(foundElement);
        }
    }

    /** Calculates the bounding box. */
    public calculateBoundingBox(): XYWH {
        const isInDom = document.contains(this.element);

        if (!isInDom) {
            document.body.append(this.element);
        }

        const bbox = this.element.getBoundingClientRect();

        const result = {
            x: bbox.x,
            y: bbox.y,
            w: bbox.width,
            h: bbox.height,
        };
        if (!isInDom) {
            document.body.removeChild(this.element);
        }

        return result;
    }

    /** Appends this element as the last child of `element`. */
    public appendTo(element: Element = document.body): void {
        element.append(this.element);
    }

    /** Inserts this element as the first child of `element`. */
    public prependTo(element: Element = document.body): void {
        element.prepend(this.element);
    }

    /** Removes this element from `element`. */
    public removeFrom(element: Element = document.body): void {
        element.removeChild(this.element);
    }

    /** Removes all content. */
    public clear(): void {
        this.element.innerHTML = "";
    }

    /** Serialized markup of the element. */
    public get outerHTML(): string {
        return this.element.outerHTML;
    }

    /** Returns the attribute. */
    public getAttribute(attribute: string): string | undefined {
        return this.element.getAttribute(attribute) as string;
    }

    /** Removes attribute. */
    public removeAttribute(attribute: string): void {
        this.element.removeAttribute(attribute);
    }

    /** Sets the attribute. */
    public setAttribute(attribute: string, value?: string): void {
        this.element.setAttribute(attribute, value ?? "");
    }

    /** Sets the attribute number. */
    public setAttributeNumber(attribute: SvgElementProxyAttribute, value: number): void {
        this.element.setAttribute(attribute, String(value));
    }
}

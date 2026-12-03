import type { XYWH } from "@g43/types";
import { CustomSvgElementClassList } from "./custom-svg-element-class-list.ts";
import { DOMSvgElement } from "./dom-svg-element.ts";
import type { SvgElementProxy, SvgElementProxyAttribute } from "./svg-element-proxy.ts";

/** `true` when the DOM `SVGElement` class exists (browser), `false` in Deno/Node. */
const hasSvgElement = typeof SVGElement !== "undefined";

const ESCAPED_CHARACTERS: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
};

/**
 * Escapes `& < > " '` so the value can be safely used as XML text or attribute value.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(escapeXml('a < b & "c"'), "a &lt; b &amp; &quot;c&quot;");
 * ```
 */
export function escapeXml(value: string): string {
    return /[&<>"']/.test(value) ? value.replace(/[&<>"']/g, (character) => ESCAPED_CHARACTERS[character]) : value;
}

/**
 * String based {@link SvgElementProxy} used where no DOM is available (Deno, Node, workers).
 *
 * Text and attribute values are escaped in {@link outerHTML}.
 */
export class CustomSvgElement implements SvgElementProxy {
    private readonly attributes: { [attribute in string]: string } = {};
    private readonly children: (SVGElement | SvgElementProxy | string)[] = [];
    private _parent?: SvgElementProxy;
    /** Text content of the element. */
    public textContent = "";

    /** CSS classes of the element. */
    public readonly classList: CustomSvgElementClassList = new CustomSvgElementClassList();
    /** Name. */
    public readonly name: string;
    /** Creates a new `CustomSvgElement`. */
    public constructor(name: string) {
        this.name = name;
    }

    /** Returns the first descendant matching the selector. */
    public querySelector(selector: string): SvgElementProxy | undefined {
        // filter by tagName
        if (/^[a-zA-Z-]+$/.test(selector)) {
            const foundElement = this.children.find((element) => {
                if (element instanceof CustomSvgElement) {
                    if (element.name === selector) {
                        return true;
                    }
                } else if (hasSvgElement && element instanceof SVGElement) {
                    if (element.tagName === selector) {
                        return true;
                    }
                }
            });

            if (!foundElement) {
                return;
            }

            if (foundElement instanceof CustomSvgElement) {
                return foundElement;
            }
            if (hasSvgElement && foundElement instanceof SVGElement) {
                return new DOMSvgElement(foundElement);
            }
        }
        // filter by className
        if (/^\.[a-zA-Z-]+$/.test(selector)) {
            const className = selector.slice(1);
            const foundElement = this.children.find((element) => {
                const isSvgElement = element instanceof CustomSvgElement ||
                    (hasSvgElement && element instanceof SVGElement);
                if (isSvgElement && element.classList.contains(className)) {
                    return true;
                }
            });

            if (!foundElement) {
                return;
            }

            if (foundElement instanceof CustomSvgElement) {
                return foundElement;
            }
            if (hasSvgElement && foundElement instanceof SVGElement) {
                return new DOMSvgElement(foundElement);
            }
        }

        throw new Error(`Unsupported selector ${selector}`);
    }

    /** Calculates the bounding box. */
    public calculateBoundingBox(): XYWH {
        return {
            x: NaN,
            y: NaN,
            w: NaN,
            h: NaN,
        };
    }

    /** No-op: a string based element is never rendered, so it cannot receive events. */
    public addEventListener<K extends keyof SVGElementEventMap>(
        _type: K,
        _listener: (this: SVGElement, ev: SVGElementEventMap[K]) => any,
        _options?: boolean | AddEventListenerOptions,
    ): void {
        // intentionally empty
    }

    /** No-op: a string based element is never rendered, so it cannot receive events. */
    public removeEventListener<K extends keyof SVGElementEventMap>(
        _type: K,
        _listener: (this: SVGElement, ev: SVGElementEventMap[K]) => any,
        _options?: boolean | AddEventListenerOptions,
    ): void {
        // intentionally empty
    }

    /** Sets the parent. */
    public setParent(parent: SvgElementProxy): void {
        if (this._parent) {
            throw new Error("Parent already exists");
        }
        this._parent = parent;
    }

    /** Adds child. */
    public addChild(child: SVGElement | SvgElementProxy | string): void {
        this.children.push(child);
        if (child instanceof CustomSvgElement) {
            child.setParent(this);
        }
    }

    /** Parent element, if any. */
    public get parentElement(): SvgElementProxy | undefined {
        return this._parent;
    }

    private readonly width = 320;
    private readonly height = 240;

    /** Serialized markup of the element. */
    public get outerHTML(): string {
        if (this.name === "svg") {
            this.attributes["xmlns:svg"] = "http://www.w3.org/2000/svg";
            this.attributes["xmlns:xlink"] = "http://www.w3.org/1999/xlink";
            this.attributes.xmlns = "http://www.w3.org/2000/svg";
            this.attributes.version = "1.1";
            this.attributes.width = this.attributes.width ?? String(this.width);
            this.attributes.height = this.attributes.height ?? String(this.height);
            this.attributes.viewBox = `0 0 ${this.attributes.width} ${this.attributes.height}`;
        }
        type ProperyStringType = `${string}="${string}"`;
        const properties = Object.entries(this.attributes)
            .map(([key, value]) => `${key}="${escapeXml(value)}"` as ProperyStringType);

        // Text content is escaped; string children are raw markup (same as `innerHTML +=` in the DOM implementation).
        const text = this.textContent ? escapeXml(this.textContent) : this.children
            .map((e) => (typeof e === "string" ? e : e.outerHTML))
            .join("");

        if (this.classList.length) {
            properties.push(`class="${escapeXml(this.classList.value)}"`);
        }

        const propertiesText = properties.length ? ` ${properties.join(" ")}` : "";
        return `<${this.name}${propertiesText}>${text}</${this.name}>`;
    }

    /** DOM nodes created by {@link appendTo}/{@link prependTo}, so {@link removeFrom} can remove them. */
    private readonly renderedNodes = new Set<Element>();

    /** Inserts into. */
    private insertInto(element: Element | undefined, position: "afterbegin" | "beforeend"): void {
        const target = element ?? (typeof document === "undefined" ? undefined : document.body);
        if (!target) {
            throw new Error("No element to insert into (no DOM available)");
        }
        target.insertAdjacentHTML(position, this.outerHTML);
        const node = position === "beforeend" ? target.lastElementChild : target.firstElementChild;
        if (node) {
            this.renderedNodes.add(node);
        }
    }

    /**
     * Renders a snapshot of this element as the first child of `element` (default `document.body`).
     *
     * Later changes of this element are not reflected in the rendered node.
     */
    public prependTo(element?: Element): void {
        this.insertInto(element, "afterbegin");
    }

    /**
     * Renders a snapshot of this element as the last child of `element` (default `document.body`).
     *
     * Later changes of this element are not reflected in the rendered node.
     */
    public appendTo(element?: Element): void {
        this.insertInto(element, "beforeend");
    }

    /** Removes the nodes previously rendered into `element` by {@link appendTo}/{@link prependTo}. */
    public removeFrom(element: Element): void {
        for (const node of this.renderedNodes) {
            if (node.parentElement === element) {
                node.remove();
                this.renderedNodes.delete(node);
            }
        }
    }

    /** Removes all children and the text content. */
    public clear(): void {
        this.children.length = 0;
        this.textContent = "";
    }

    /** Sets the attribute. */
    public setAttribute(attribute: string, value?: string): void {
        if (!value) {
            delete this.attributes[attribute];
        } else {
            this.attributes[attribute] = value;
        }
    }

    /** Sets the attribute number. */
    public setAttributeNumber(attribute: SvgElementProxyAttribute, value: number): void {
        this.attributes[attribute] = String(value);
    }

    /** Returns the attribute. */
    public getAttribute(attribute: string): string | undefined {
        return this.attributes[attribute];
    }

    /** Removes attribute. */
    public removeAttribute(attribute: string): void {
        delete this.attributes[attribute];
    }
}

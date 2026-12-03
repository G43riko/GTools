import { beforeEach, describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";
import { CustomSvgElement } from "./custom-svg-element.ts";

describe("CustomSvgElement", () => {
    let element: CustomSvgElement;

    beforeEach(() => {
        element = new CustomSvgElement("rect");
    });

    it("should initialize with given name", () => {
        expect(element.name).toBe("rect");
    });

    it("should set and get attributes", () => {
        element.setAttribute("width", "100");
        expect(element.getAttribute("width")).toBe("100");
    });

    it("should remove attributes", () => {
        element.setAttribute("height", "200");
        element.removeAttribute("height");
        expect(element.getAttribute("height")).toBeUndefined();
    });

    it("should add child elements", () => {
        const child = new CustomSvgElement("circle");
        element.addChild(child);
        expect(element.querySelector("circle")).toBe(child);
    });

    it("should throw error when setting parent twice", () => {
        const parent = new CustomSvgElement("svg");
        element.setParent(parent);
        expect(() => element.setParent(new CustomSvgElement("g"))).toThrow("Parent already exists");
    });

    it("should generate correct outerHTML", () => {
        element.setAttribute("width", "100");
        element.setAttribute("height", "50");
        expect(element.outerHTML).toContain('<rect width="100" height="50">');
    });

    it("should not find non-existing selector", () => {
        expect(element.querySelector("nonexistent")).toBeUndefined();
    });

    it("should support class-based querySelector", () => {
        element.classList.add("my-class");
        const parent = new CustomSvgElement("svg");
        parent.addChild(element);
        expect(parent.querySelector(".my-class")).toBe(element);
    });

    it("should throw error for unsupported selectors", () => {
        expect(() => element.querySelector("#invalid"))
            .toThrow("Unsupported selector #invalid");
    });

    it("should return NaN bounding box", () => {
        const bbox = element.calculateBoundingBox();
        expect(bbox).toEqual({ x: NaN, y: NaN, w: NaN, h: NaN });
    });

    it("should render into and remove from a DOM like element", () => {
        // minimal fake of the used Element API
        const rendered: { html: string; parentElement: unknown; remove(): void }[] = [];
        const target = {
            insertAdjacentHTML(position: string, html: string) {
                const node = {
                    html,
                    parentElement: target,
                    remove: () => rendered.splice(rendered.indexOf(node), 1),
                };
                if (position === "afterbegin") {
                    rendered.unshift(node);
                } else {
                    rendered.push(node);
                }
            },
            get firstElementChild() {
                return rendered[0];
            },
            get lastElementChild() {
                return rendered[rendered.length - 1];
            },
        } as unknown as Element;

        element.setAttribute("width", "1");
        element.appendTo(target);
        const other = new CustomSvgElement("circle");
        other.prependTo(target);
        expect(rendered.map((node) => node.html)).toEqual(["<circle></circle>", '<rect width="1"></rect>']);

        element.removeFrom(target);
        expect(rendered.map((node) => node.html)).toEqual(["<circle></circle>"]);
    });

    it("should throw without DOM and target", () => {
        expect(() => element.appendTo()).toThrow("No element to insert into");
    });

    it("should escape text and attribute values", () => {
        const text = new CustomSvgElement("text");
        text.textContent = "a < b && c > d";
        text.setAttribute("title", 'say "hi"');
        expect(text.outerHTML).toBe('<text title="say &quot;hi&quot;">a &lt; b &amp;&amp; c &gt; d</text>');

        const group = new CustomSvgElement("g");
        // string children are markup (like `innerHTML += child` in the DOM implementation)
        group.addChild("<style>.a { fill: red; }</style>");
        group.addChild(new CustomSvgElement("rect"));
        expect(group.outerHTML).toBe("<g><style>.a { fill: red; }</style><rect></rect></g>");
        // string children are supported by querySelector without a DOM
        expect(group.querySelector("rect")).toBeDefined();
        expect(group.querySelector(".missing")).toBeUndefined();

        group.clear();
        expect(group.outerHTML).toBe("<g></g>");
    });

    it("should keep multiple spaces in text", () => {
        const text = new CustomSvgElement("text");
        text.textContent = "a  b";
        expect(text.outerHTML).toBe("<text>a  b</text>");
    });
});

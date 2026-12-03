import { Color } from "@g43/tools";
import { SvgArcElementFactory } from "../factories/svg-arc-element-factory.ts";
import { SvgElementProxy } from "../proxy/svg-element-proxy.ts";
import { SvgDiagram } from "./svg-diagram.ts";

import type { SimpleVector2 } from "@g43/types";

/**
 * Pie (or donut, with an inner radius) chart rendered into an SVG `<g>` element.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const pie = new SvgPieDiagram([1, 2, { value: 3, label: "Three", color: "red" }], { x: 50, y: 50 }, 40);
 * assertEquals(pie.getWrapperProxy().outerHTML.match(/<path/g)?.length, 3);
 * ```
 */
export class SvgPieDiagram extends SvgDiagram {
    /** Underlying data. */
    public readonly data: (
        | number
        | { value: number; label: string; color?: Color | string }
    )[];
    /** Center point. */
    public readonly center: SimpleVector2;
    /** Outer radius. */
    public readonly outerRadius: number;
    /** Inner radius (0 for a full disc). */
    public readonly innerRadius: number;
    /** Pad angle. */
    public readonly padAngle: number;
    /** Creates a new `SvgPieDiagram`. */
    public constructor(
        data: (
            | number
            | { value: number; label: string; color?: Color | string }
        )[],
        center: SimpleVector2 = { x: 0, y: 0 },
        outerRadius: number = 50,
        innerRadius: number = NaN,
        padAngle = 0,
    ) {
        super();
        this.data = data;
        this.center = center;
        this.outerRadius = outerRadius;
        this.innerRadius = innerRadius;
        this.padAngle = padAngle;
    }

    /**
     * Renders the slices (each with a `title` attribute containing its label).
     *
     * @returns Group element with one path per item.
     */
    public getWrapperProxy(): SvgElementProxy {
        const result = SvgElementProxy.create("g");

        const sum = this.data.reduce<number>((acc, curr) => {
            if (typeof curr === "number") {
                return acc + curr;
            }

            return acc + curr.value;
        }, 0);

        const padCount = this.data.length <= 1 ? 0 : this.data.length;

        const padSum = padCount * this.padAngle;

        const availableAngle = Math.PI * 2 - padSum;
        const sumFraction = 1 / sum;
        let currentAngle = 0;
        this.data.forEach((item, i) => {
            const label = typeof item === "number" ? `Item ${i}` : item.label;

            const rawColor = (item as { color: Color | string })?.color;
            const factory = new SvgArcElementFactory();
            factory.setStrokeColor(this._strokeColor)
                .setStrokeWidth(this._strokeWidth);

            // Deterministic, well distinguishable default colors (previously random).
            factory.setFillColor(rawColor ?? Color.distinct(i));
            const value = typeof item === "number" ? item : item.value;
            const ratio = sumFraction * value;
            const angle = ratio * availableAngle;

            factory
                .setOuterRadius(this.outerRadius)
                .setStartAngle(currentAngle + angle)
                .setCenter(this.center)
                .setStyles(
                    `
                        transition: fill .3s;
                   `,
                )
                .setHoverStyles(
                    `
                        fill: black;
                        cursor: pointer;
                   `,
                )
                .setEndAngle(currentAngle)
                .setInnerRadius(this.innerRadius);

            const styles = factory.getStyleString();
            if (styles) {
                result.addChild(styles);
            }
            factory.element.setAttribute("title", label);
            result.addChild(factory.element);
            currentAngle += angle + this.padAngle;
        });

        return result;
    }
}

import { DrawingObjectType, type Ellipse, PositionAble, SizeAble } from "@g43/drawing";
import type { ReadonlySimpleVector2 } from "@g43/types";
import { SvgPathElementFactory } from "./svg-path-element-factory.ts";

/**
 * Builder of circular arcs, pie slices and rings (rendered as an SVG `<path>`).
 *
 * The arc goes from `startAngle` to `endAngle` in the negative direction (angles in radians). With an inner radius the
 * shape is a ring segment, otherwise a pie slice.
 *
 * @example
 * ```ts
 * import { assert } from "@std/assert";
 *
 * const slice = new SvgArcElementFactory().setCenter(50, 50).setOuterRadius(40).setStartAngle(Math.PI).setEndAngle(0);
 * assert(slice.getSvgString().startsWith("<path"));
 * ```
 */
export class SvgArcElementFactory extends SvgPathElementFactory {
    /** Discriminator of the object type. */
    public override readonly type: typeof DrawingObjectType.ARC = DrawingObjectType.ARC;
    private _innerRadius = NaN;
    private _outerRadius = 50;
    private _startAngle = 0;
    private _endAngle = Math.PI * 2;
    private readonly _center = { x: 0, y: 0 };

    /** Creates an instance from ellipse. */
    public static fromEllipse(
        ellipse: Ellipse,
        factory: SvgArcElementFactory = new SvgArcElementFactory(),
    ): SvgArcElementFactory {
        return factory.setFrom(ellipse);
    }

    /**
     * Applies the defined properties of an ellipse.
     *
     * Same convention as the canvas drawer: `x`/`y` is the top-left corner and `width`/`height` the full size, so the
     * center is in the middle of the box and the radius is half of the size (`innerWidth`/`innerHeight` likewise).
     *
     * @param ellipse - Source ellipse (only circular ellipses are supported).
     * @returns This factory.
     */
    public override patchFrom(ellipse: Partial<Ellipse>): this {
        const hasPosition = (typeof ellipse.x === "number" && typeof ellipse.y === "number") || !!ellipse.position;
        const hasSize = (typeof ellipse.width === "number" && typeof ellipse.height === "number") || !!ellipse.size;
        if (hasPosition && hasSize) {
            const position = PositionAble.extractPosition(ellipse);
            const size = SizeAble.extractSize(ellipse);
            if (size.x !== size.y) {
                console.warn("Ellipse with not equal sizes are not supported yet");
            }
            this.setCenter(position.x + size.x / 2, position.y + size.y / 2).setOuterRadius((size.x + size.y) / 4);
        }
        if (typeof ellipse.innerWidth === "number" || typeof ellipse.innerHeight === "number") {
            const innerWidth = ellipse.innerWidth ?? ellipse.innerHeight ?? 0;
            const innerHeight = ellipse.innerHeight ?? innerWidth;
            if (innerWidth !== innerHeight) {
                console.warn("Ellipse with not equal sizes are not supported yet");
            }
            this.setInnerRadius((innerWidth + innerHeight) / 4);
        }
        if (ellipse.fillColor) {
            this.setFillColor(ellipse.fillColor);
        }
        if (ellipse.strokeColor) {
            this.setStrokeColor(ellipse.strokeColor);
        }
        if (typeof ellipse.strokeWidth === "number") {
            this.setStrokeWidth(ellipse.strokeWidth);
        }
        // Angles used to be written into `stroke-width` and `0` was ignored.
        if (typeof ellipse.startAngle === "number") {
            this.setStartAngle(ellipse.startAngle);
        }
        if (typeof ellipse.endAngle === "number") {
            this.setEndAngle(ellipse.endAngle);
        }

        return this;
    }

    /**
     * Applies all properties of an ellipse (missing angles reset to a full circle).
     *
     * @param ellipse - Source ellipse.
     * @returns This factory.
     */
    public override setFrom(ellipse: Ellipse): this {
        return this.setStartAngle(0).setEndAngle(Math.PI * 2).setInnerRadius(NaN).patchFrom(ellipse);
    }

    /** Sets the center point. */
    public setCenter(center: ReadonlySimpleVector2): this;
    /** Sets the center point. */
    public setCenter(x: number, y: number): this;
    public setCenter(
        valueA: ReadonlySimpleVector2 | number,
        valueB?: number,
    ): this {
        if (typeof valueA === "number") {
            this._center.x = valueA;
            this._center.y = valueB as number;
        } else {
            this._center.x = valueA.x;
            this._center.y = valueA.y;
        }

        return this.onPathChange();
    }

    /** Sets the start angle. */
    public setStartAngle(r: number): this {
        this._startAngle = r;

        return this.onPathChange();
    }

    /** Start angle in radians. */
    public get startAngle(): number {
        return this._startAngle;
    }

    /** Sets the end angle. */
    public setEndAngle(r: number): this {
        this._endAngle = r;

        return this.onPathChange();
    }

    /** End angle in radians. */
    public get endAngle(): number {
        return this._endAngle;
    }

    /** Sets the inner radius. */
    public setInnerRadius(r: number): this {
        this._innerRadius = r;

        return this.onPathChange();
    }

    /** Inner radius (0 for a full disc). */
    public get innerRadius(): number {
        return this._innerRadius;
    }

    /** Sets the outer radius. */
    public setOuterRadius(r: number): this {
        this._outerRadius = r;

        return this.onPathChange();
    }

    /** Outer radius. */
    public get outerRadius(): number {
        return this._outerRadius;
    }

    /** Sets the radius. */
    public setRadius(r: number): this {
        return this.setOuterRadius(r);
    }

    /** Sets the cx. */
    public setCx(x: number): this {
        this._center.x = x;

        return this.onPathChange();
    }

    /** X of the center. */
    public get cx(): number {
        return this._center.x;
    }

    /** Sets the cy. */
    public setCy(y: number): this {
        this._center.y = y;

        return this.onPathChange();
    }

    /** Y of the center. */
    public get cy(): number {
        return this._center.y;
    }

    /** Called whenever the path changes. */
    private onPathChange(): this {
        this._element.setAttribute("d", this.getPath());

        return this;
    }

    /** Whether the angles cover the whole circle. */
    public isFullArc(): boolean {
        return Math.abs(this._endAngle - this._startAngle) >= Math.PI * 2 - 1e-9;
    }

    /**
     * SVG `large-arc-flag` of the arc drawn from `startAngle` to `endAngle` in the negative direction
     * (previously always `0`, so arcs bigger than a half circle were drawn as their complement).
     */
    private getLargeArcFlag(): 0 | 1 {
        const PI2 = Math.PI * 2;
        const span = (((this._startAngle - this._endAngle) % PI2) + PI2) % PI2;

        return span > Math.PI ? 1 : 0;
    }

    /** Returns the path data. */
    private getPath(): string {
        if (this.isFullArc()) {
            if (!this._innerRadius) {
                return [
                    `M ${this._center.x} ${this._center.y}`,
                    `m -${this._outerRadius}, 0`,
                    `a ${this._outerRadius},${this._outerRadius} 0 1,0 ${this._outerRadius * 2},0`,
                    `a ${this._outerRadius},${this._outerRadius} 0 1,0 -${this._outerRadius * 2},0`,
                ].join(" ");
            }

            return [
                `M ${this._center.x} ${this._center.y - this._outerRadius}`,
                `A ${this._outerRadius} ${this._outerRadius} 0 1 0 ${this._center.x} ${
                    this._center.y + this._outerRadius
                }`,
                `A ${this._outerRadius} ${this._outerRadius} 0 1 0 ${this._center.x} ${
                    this._center.y - this._outerRadius
                }`,
                `Z`,
                `M ${this._center.x} ${this._center.y - this._innerRadius}`,
                `A ${this._innerRadius} ${this._innerRadius} 0 1 1 ${this._center.x} ${
                    this._center.y + this._innerRadius
                }`,
                `A ${this._innerRadius} ${this._innerRadius} 0 1 1 ${this._center.x} ${
                    this._center.y - this._innerRadius
                }`,
                `Z`,
            ].join(" ");
        }

        const largeArc = this.getLargeArcFlag();
        const startOuterPoint = {
            x: this._center.x + Math.cos(this._startAngle) * this._outerRadius,
            y: this._center.y + Math.sin(this._startAngle) * this._outerRadius,
        };
        const endOuterPoint = {
            x: this._center.x + Math.cos(this._endAngle) * this._outerRadius,
            y: this._center.y + Math.sin(this._endAngle) * this._outerRadius,
        };

        if (!this._innerRadius) {
            return [
                `M ${this._center.x} ${this._center.y}`,
                `L ${startOuterPoint.x}, ${startOuterPoint.y}`,
                `A ${this._outerRadius},${this._outerRadius} 0 ${largeArc},0 ${endOuterPoint.x},${endOuterPoint.y}`,
                `Z`,
            ].join(" ");
        }

        const endInnerPoint = {
            x: this._center.x + Math.cos(this._startAngle) * this._innerRadius,
            y: this._center.y + Math.sin(this._startAngle) * this._innerRadius,
        };
        const startInnerPoint = {
            x: this._center.x + Math.cos(this._endAngle) * this._innerRadius,
            y: this._center.y + Math.sin(this._endAngle) * this._innerRadius,
        };

        return [
            `M ${this._center.x} ${this._center.y}`,
            `M ${startOuterPoint.x}, ${startOuterPoint.y}`,
            `A ${this._outerRadius},${this._outerRadius} 0 ${largeArc},0 ${endOuterPoint.x},${endOuterPoint.y}`,
            `L ${startInnerPoint.x}, ${startInnerPoint.y}`,
            `A ${this._innerRadius},${this._innerRadius} 0 ${largeArc},1 ${endInnerPoint.x},${endInnerPoint.y}`,
            `Z`,
        ].join(" ");
    }
}

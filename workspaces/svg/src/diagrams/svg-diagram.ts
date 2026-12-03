import type { Color } from "@g43/tools";

/** Base of SVG diagrams holding the common stroke settings. */
export abstract class SvgDiagram {
    /** Stroke color. */
    protected _strokeColor?: string | Color;
    /** Stroke width. */
    protected _strokeWidth?: number;

    /**
     * Returns this diagram.
     *
     * @returns This diagram.
     */
    public setStrokeColor(color?: string | Color): this {
        this._strokeColor = color;

        return this;
    }

    /**
     * Returns this diagram.
     *
     * @returns This diagram.
     */
    public setStrokeWidth(width?: number): this {
        this._strokeWidth = width;

        return this;
    }

    /** Stroke color. */
    public get strokeColor(): string | Color | undefined {
        return this._strokeColor;
    }

    /** Stroke width. */
    public get strokeWidth(): number | undefined {
        return this._strokeWidth;
    }
}

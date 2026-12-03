import type { HorizontalAlign } from "./horizontal-align.ts";
import type { VerticalAlign } from "./vertical-align.ts";

/** Text rendering options. */
export interface TextOptionsInterface {
    /** Font size in pixels. */
    readonly fontSize: number;
    /** Font family. */
    readonly font: string;
    /** Font color. */
    readonly fontColor: string;
    /** Rotation in radians. */
    readonly rotation?: number;
    /** Vertical alignment. */
    readonly verticalAlign: VerticalAlign;
    /** Horizontal alignment. */
    readonly horizontalAlign: HorizontalAlign;
}

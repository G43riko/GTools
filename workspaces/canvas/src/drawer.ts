import type { RoundData, SimpleVector2, TextOptionsInterface } from "@g43/types";

/**
 * Rendering backend independent 2D drawing API (implemented by `CanvasDrawer`).
 *
 * Colors are CSS colors, widths are in pixels. Use {@link Drawer.drawClippedImage} to clip
 * a (background) image to an arbitrary polygon.
 */
export interface Drawer {
    /** Fills arc. */
    fillArc(x: number, y: number, w: number, h: number, color?: string): void;

    /** Strokes arc. */
    strokeArc(x: number, y: number, w: number, h: number, color?: string, width?: number): void;

    /** Fills rect. */
    fillRect(x: number, y: number, w: number, h: number, color?: string): void;

    /** Strokes rect. */
    strokeRect(x: number, y: number, w: number, h: number, color?: string, width?: number): void;

    /** Fills rounded rect. */
    fillRoundedRect(x: number, y: number, w: number, h: number, round: RoundData, color?: string): void;

    /** Strokes rounded rect. */
    strokeRoundedRect(
        x: number,
        y: number,
        w: number,
        h: number,
        round: RoundData,
        color?: string,
        width?: number,
    ): void;

    /** Draws image. */
    drawImage(image: CanvasImageSource, x: number, y: number, w?: number, h?: number): void;

    /** Draws an image clipped to the polygon `clipPath`. */
    drawClippedImage(
        image: CanvasImageSource,
        clipPath: readonly SimpleVector2[],
        x: number,
        y: number,
        w?: number,
        h?: number,
    ): void;

    /** Strokes path. */
    strokePath(points: SimpleVector2[], color?: string, width?: number, close?: boolean): void;

    /** Fills path. */
    fillPath(points: SimpleVector2[], color?: string, close?: boolean): void;

    /** Draws line. */
    drawLine(x1: number, y1: number, x2: number, y2: number, color?: string, width?: number): void;

    /** Draws text. */
    drawText(text: string, x: number, y: number, w: number, h: number, textOptions: TextOptionsInterface): void;

    /** Removes all content. */
    clear(resetTransform?: boolean): void;

    /** Moves the pen of the current path to `(x, y)`. */
    startDrawingLine(x: number, y: number): void;

    /** Adds point to line. */
    addPointToLine(x: number, y: number, stroke?: boolean): void;
}

import type { RoundData } from "@g43/types";
import { type ColorType, DrawerUtils } from "./drawer-utils.ts";

/** Uniform scale + offset transformation (e.g. of a zoomable / pannable viewport). */
export interface Transform2D {
    /** Uniform scale. */
    readonly avgScale: number;
    /** Translation in pixels. */
    readonly offset: { readonly x: number; readonly y: number };
}

/**
 * Stateless drawing helpers operating directly on a {@link CanvasRenderingContext2D}.
 *
 * Every `*Color` argument is optional; when omitted the current context style is used.
 * A width of `0` skips stroking entirely.
 */
export class StaticCanvasDrawer {
    /** Fills a circle. */
    public static fillArc(
        context: CanvasRenderingContext2D,
        centerX: number,
        centerY: number,
        radius: number,
        fillColor?: ColorType,
    ): void {
        if (fillColor) {
            context.fillStyle = DrawerUtils.extractColor(fillColor);
        }

        context.beginPath();
        context.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        context.fill();
    }

    /**
     * Fills a text rotated by `angle` (radians) around `(x, y)`.
     */
    public static fillRotatedText(
        context: CanvasRenderingContext2D,
        text: string,
        x: number,
        y: number,
        angle?: number,
        maxWidth?: number,
    ): void {
        if (!angle) {
            return context.fillText(text, x, y, maxWidth);
        }

        context.save();
        context.translate(x, y);
        context.rotate(angle);
        context.fillText(text, 0, 0, maxWidth);
        context.restore();
    }

    /**
     * Draws text along a circle, see {@link DrawerUtils.getCircularText}.
     *
     * @deprecated Use {@link DrawerUtils.getCircularText}, this is only an alias.
     */
    public static getCircularText(
        context: CanvasRenderingContext2D,
        texts: string,
        diameter: number,
        startAngle: number,
        textInside: boolean,
        inwardFacing: boolean,
        fName: string,
        fSize: string,
        centerX = context.canvas.width / 2,
        centerY = context.canvas.height / 2,
        align: "right" | "left" | "center" = "center",
        kerning = 0,
    ): void {
        DrawerUtils.getCircularText(
            context,
            texts,
            diameter,
            startAngle,
            textInside,
            inwardFacing,
            fName,
            fSize,
            centerX,
            centerY,
            align,
            kerning,
        );
    }

    /** Strokes a circle. */
    public static strokeArc(
        context: CanvasRenderingContext2D,
        centerX: number,
        centerY: number,
        radius: number,
        strokeWidth?: number,
        strokeColor?: ColorType,
    ): void {
        if (strokeColor) {
            // used to set `fillStyle`, so the color was ignored
            context.strokeStyle = DrawerUtils.extractColor(strokeColor);
        }

        if (typeof strokeWidth === "number") {
            if (strokeWidth === 0) {
                return;
            }

            context.lineWidth = strokeWidth;
        }

        context.beginPath();
        context.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        context.stroke();
    }

    /**
     * Draws a triangular arrow head pointing from `from` to `to`, optionally with the arrow line.
     *
     * @param context - Target context.
     * @param fromX - Start X.
     * @param fromY - Start Y.
     * @param toX - End X.
     * @param toY - End Y.
     * @param r - Radius (size) of the arrow head.
     * @param options - Options.
     * @param options.drawLineWidth - If greater than `0`, a line from the `from` to the `to` point is drawn.
     * @param options.arrowColor - Color of the arrow; the head is filled only when it is provided.
     * @param options.toPositionIsTop - If true, the tip of the arrow is exactly at the `to` point, otherwise its center.
     */
    public static drawArrow(
        context: CanvasRenderingContext2D,
        fromX: number,
        fromY: number,
        toX: number,
        toY: number,
        r: number,
        options: {
            drawLineWidth?: number;
            arrowColor?: string;
            toPositionIsTop?: boolean;
        } = {},
    ): void {
        const stepAngle = (1 / 3) * (2 * Math.PI);
        const direction = Math.atan2(toY - fromY, toX - fromX);
        const xCenter = options.toPositionIsTop ? toX - r * Math.cos(direction) : toX;
        const yCenter = options.toPositionIsTop ? toY - r * Math.sin(direction) : toY;

        if (options.drawLineWidth && options.drawLineWidth > 0) {
            if (options.arrowColor) {
                context.strokeStyle = options.arrowColor;
            }
            context.lineWidth = options.drawLineWidth;
            context.beginPath();
            context.moveTo(fromX, fromY);
            context.lineTo(xCenter, yCenter);
            context.stroke();
        }

        context.beginPath();
        for (let i = 0; i < 3; i++) {
            const angle = direction + i * stepAngle;
            const x = r * Math.cos(angle) + xCenter;
            const y = r * Math.sin(angle) + yCenter;
            if (i) {
                context.lineTo(x, y);
            } else {
                context.moveTo(x, y);
            }
        }
        context.closePath();

        if (options.arrowColor) {
            context.fillStyle = options.arrowColor;
            context.fill();
        }
    }

    /** Strokes an axis aligned rectangle. */
    public static strokeRect(
        context: CanvasRenderingContext2D,
        x: number,
        y: number,
        w: number,
        h: number,
        strokeWidth?: number,
        strokeColor?: ColorType,
    ): void {
        if (strokeColor) {
            context.strokeStyle = DrawerUtils.extractColor(strokeColor);
        }
        if (typeof strokeWidth === "number") {
            if (strokeWidth === 0) {
                return;
            }

            context.lineWidth = strokeWidth;
        }

        context.strokeRect(x, y, w, h);
    }

    /**
     * Fills a rectangle rotated around its center.
     *
     * @param angle - Rotation in radians.
     */
    public static fillRotatedRect(
        context: CanvasRenderingContext2D,
        x: number,
        y: number,
        w: number,
        h: number,
        angle: number,
        color?: ColorType,
    ): void {
        if (color) {
            context.fillStyle = DrawerUtils.extractColor(color);
        }

        context.beginPath();
        DrawerUtils.makeRotatedRect(context, x, y, w, h, angle);
        context.fill();
    }

    /**
     * Strokes a rectangle rotated around its center.
     *
     * @param angle - Rotation in radians.
     */
    public static strokeRotatedRect(
        context: CanvasRenderingContext2D,
        x: number,
        y: number,
        w: number,
        h: number,
        angle: number,
        color?: ColorType,
        width?: number,
    ): void {
        if (color) {
            context.strokeStyle = DrawerUtils.extractColor(color);
        }

        if (typeof width === "number") {
            if (width === 0) {
                return;
            }

            context.lineWidth = width;
        }

        context.beginPath();
        DrawerUtils.makeRotatedRect(context, x, y, w, h, angle);
        context.stroke();
    }

    /** Fills an axis aligned rectangle. */
    public static fillRect(
        context: CanvasRenderingContext2D,
        x: number,
        y: number,
        w: number,
        h: number,
        fillColor?: ColorType,
    ): void {
        if (fillColor) {
            context.fillStyle = DrawerUtils.extractColor(fillColor);
        }

        context.fillRect(x, y, w, h);
    }

    /** Fills a rectangle with rounded corners. */
    public static fillRoundedRect(
        context: CanvasRenderingContext2D,
        x: number,
        y: number,
        w: number,
        h: number,
        round: RoundData,
        color?: ColorType,
    ): void {
        if (color) {
            context.fillStyle = DrawerUtils.extractColor(color);
        }

        DrawerUtils.makeRoundedRect(context, x, y, w, h, round);
        context.fill();
    }

    /** Strokes a rectangle with rounded corners. */
    public static strokeRoundedRect(
        context: CanvasRenderingContext2D,
        x: number,
        y: number,
        w: number,
        h: number,
        round: RoundData,
        width?: number,
        color?: ColorType,
    ): void {
        if (color) {
            context.strokeStyle = DrawerUtils.extractColor(color);
        }
        if (typeof width === "number") {
            if (width === 0) {
                return;
            }

            context.lineWidth = width;
        }

        DrawerUtils.makeRoundedRect(context, x, y, w, h, round);
        context.stroke();
    }

    /**
     * Draws an image rotated around its center.
     *
     * @param rotation - Angle in radians.
     */
    public static drawRotatedImage(
        context: CanvasRenderingContext2D,
        image: CanvasImageSource,
        x: number,
        y: number,
        w: number,
        h: number,
        rotation: number,
    ): void {
        const halfW = w / 2;
        const halfH = h / 2;

        context.save();
        context.translate(x + halfW, y + halfH);
        context.rotate(rotation);
        context.drawImage(image, -halfW, -halfH, w, h);
        context.restore();
    }

    /** Strokes a single line segment. */
    public static drawLine(
        context: CanvasRenderingContext2D,
        x1: number,
        y1: number,
        x2: number,
        y2: number,
        width?: number,
        color?: ColorType,
    ): void {
        if (color) {
            context.strokeStyle = DrawerUtils.extractColor(color);
        }
        if (typeof width === "number") {
            if (width === 0) {
                return;
            }

            context.lineWidth = width;
        }

        context.beginPath();
        context.moveTo(x1, y1);
        context.lineTo(x2, y2);
        context.stroke();
    }

    /**
     * Clears (or fills with `color`) the whole canvas.
     *
     * @param context - Target context.
     * @param resetTransformOrTransform - `true` clears regardless of the current transformation (which is kept),
     *  `false` clears in the current transformation, a {@link Transform2D} is set as the new transformation after
     *  clearing.
     * @param color - Fill color, the canvas is made transparent when omitted.
     */
    public static clear(
        context: CanvasRenderingContext2D,
        resetTransformOrTransform: boolean | Transform2D = true,
        color: string | undefined = undefined,
    ): void {
        const clearCanvas = () => {
            if (color) {
                context.fillStyle = color;
                context.fillRect(0, 0, context.canvas.width, context.canvas.height);
            } else {
                context.clearRect(0, 0, context.canvas.width, context.canvas.height);
            }
        };
        if (resetTransformOrTransform === true) {
            context.save();
            context.resetTransform();
            clearCanvas();
            context.restore();

            return;
        }
        if (resetTransformOrTransform === false) {
            clearCanvas();

            return;
        }
        context.resetTransform();
        clearCanvas();
        // the canvas used to be cleared once more after setting the new transformation
        context.setTransform(
            resetTransformOrTransform.avgScale,
            0,
            0,
            resetTransformOrTransform.avgScale,
            resetTransformOrTransform.offset.x,
            resetTransformOrTransform.offset.y,
        );
    }
}

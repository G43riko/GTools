import { Color } from "@g43/tools";
import type { ReadonlyPair, ReadonlySimpleVector2, RoundData, TextOptionsInterface } from "@g43/types";
import type { Drawer } from "./drawer.ts";
import { type ColorType, DrawerUtils, type SizeType } from "./drawer-utils.ts";
import { StaticCanvasDrawer } from "./static-canvas-drawer.ts";

type TextAlignOptions = Pick<TextOptionsInterface, "horizontalAlign" | "verticalAlign">;

function isCanvasGradient(value: unknown): value is CanvasGradient {
    // `CanvasGradient` is not defined outside the browser (e.g. in Deno or workers without OffscreenCanvas)
    return typeof value === "object" && value !== null && typeof (value as CanvasGradient).addColorStop === "function";
}

/**
 * Stateful wrapper around a {@link CanvasRenderingContext2D} implementing the {@link Drawer} API.
 *
 * Colors may be CSS strings, {@link Color} instances or gradients. Passing a width of `0` to a stroke method skips
 * the stroke.
 *
 * @example
 * ```ts ignore
 * const drawer = CanvasDrawer.createFromSize(200, 100);
 * drawer.fillRect(0, 0, 200, 100, "white");
 * drawer.strokeArcByCenterAndRadius(100, 50, 40, "red", 2);
 * document.body.appendChild(drawer.context.canvas);
 * ```
 */
export class CanvasDrawer implements Drawer {
    /**
     * Creates a drawer for the 2D context of a canvas, optionally resizing the canvas first.
     *
     * @param canvas - Canvas to draw on.
     * @param size - Optional new canvas size.
     * @returns Drawer of the canvas.
     */
    public static fromCanvas(canvas: HTMLCanvasElement, size?: ReadonlySimpleVector2): CanvasDrawer {
        const context = canvas.getContext("2d");
        if (!context) {
            throw new Error("Cannot create context");
        }

        if (size) {
            canvas.width = size.x;
            canvas.height = size.y;
        }

        return new CanvasDrawer(context);
    }
    /** Creates a new detached canvas (requires a DOM). */
    public static createFromSize(size: number): CanvasDrawer;
    /** Creates a new detached canvas (requires a DOM). */
    public static createFromSize(x: number, y: number): CanvasDrawer;
    public static createFromSize(x: number, y = x): CanvasDrawer {
        const canvas = document.createElement("canvas");
        canvas.width = x;
        canvas.height = y;
        const context = canvas.getContext("2d");
        if (!context) {
            throw new Error("Context is required");
        }

        return new CanvasDrawer(context);
    }

    /** Sets the stroke color. */
    public set strokeStyle(color: ColorType) {
        this.context.strokeStyle = DrawerUtils.extractColor(color);
    }

    /** Sets the fill color or gradient. */
    public set fillStyle(colorOrGradient: ColorType | CanvasGradient) {
        if (isCanvasGradient(colorOrGradient)) {
            this.context.fillStyle = colorOrGradient;
        } else {
            this.context.fillStyle = DrawerUtils.extractColor(colorOrGradient);
        }
    }
    /** Wrapped context. */
    public readonly context: CanvasRenderingContext2D;

    /**
     * Creates a new {@link CanvasDrawer}.
     *
     * @param context - Context to draw on.
     */
    public constructor(
        context: CanvasRenderingContext2D,
    ) {
        this.context = context;
    }

    // Paths

    /** Fills a polygon (at least 2 points). */
    public fillPath(points: readonly ReadonlySimpleVector2[], color?: ColorType): void {
        this.fillPathWithOffset(points, color);
    }

    /** Fills a polygon (at least 2 points) moved by `offset`. */
    public fillPathWithOffset(
        points: readonly ReadonlySimpleVector2[],
        color?: ColorType,
        offset?: ReadonlySimpleVector2,
    ): void {
        if (!Array.isArray(points) || points.length < 2) {
            return;
        }

        if (color) {
            this.context.fillStyle = DrawerUtils.extractColor(color);
        }

        this.context.beginPath();
        DrawerUtils.makePath(this.context, points, offset);

        this.context.fill();
    }

    /**
     * Fills the path if `fillColor` is provided and strokes it if `strokeColor` and a positive `strokeWidth` are
     * provided. Every point is transformed to `point * multiplier + offset`.
     *
     * @param points - Path points (at least 2).
     * @param fillColor - Fill color.
     * @param strokeColor - Stroke color.
     * @param offset - Offset added to every point.
     * @param multiplier - Scale of every point.
     * @param strokeWidth - Stroke width.
     * @param close - Whether to close the path.
     */
    public drawPathWithOffsetAndMultiplier(
        points: readonly ReadonlySimpleVector2[],
        fillColor?: ColorType,
        strokeColor?: ColorType,
        offset?: ReadonlySimpleVector2,
        multiplier?: number,
        strokeWidth?: number,
        close = false,
    ): void {
        if (!Array.isArray(points) || points.length < 2) {
            return;
        }

        this.context.beginPath();
        DrawerUtils.makePath(this.context, points, offset, multiplier);
        if (close) {
            this.context.closePath();
        }

        if (fillColor) {
            this.context.fillStyle = DrawerUtils.extractColor(fillColor);
            this.context.fill();
        }

        if (strokeColor && typeof strokeWidth === "number" && strokeWidth > 0) {
            this.context.strokeStyle = DrawerUtils.extractColor(strokeColor);
            this.context.lineWidth = strokeWidth;

            this.context.stroke();
        }
    }

    /** Strokes a path moved by `offset` (requires a positive `width`). */
    public strokePathWithOffset(
        points: readonly ReadonlySimpleVector2[],
        color?: ColorType,
        offset?: ReadonlySimpleVector2,
        width = NaN,
        close = false,
    ): void {
        return this.drawPathWithOffsetAndMultiplier(points, undefined, color, offset, undefined, width, close);
    }

    /** Strokes a path (requires a positive `width`). */
    public strokePath(points: readonly ReadonlySimpleVector2[], color?: ColorType, width = NaN, close = false): void {
        return this.drawPathWithOffsetAndMultiplier(points, undefined, color, undefined, undefined, width, close);
    }

    // Images

    /**
     * Draws an image rotated around its center.
     *
     * @param rotation - Angle in radians.
     */
    public drawRotatedImage(
        image: CanvasImageSource,
        x: number,
        y: number,
        w: number,
        h: number,
        rotation: number,
    ): void {
        StaticCanvasDrawer.drawRotatedImage(this.context, image, x, y, w, h, rotation);
    }

    /**
     * Draws an image clipped to the polygon `clipPath` (e.g. a background image of a non rectangular shape).
     *
     * The clip only affects this call; the context state is restored afterwards.
     *
     * @param image - Image to draw.
     * @param clipPath - Polygon the image is clipped to (at least 3 points, otherwise nothing is drawn).
     * @param x - Left of the image.
     * @param y - Top of the image.
     * @param w - Width of the image (natural width when omitted).
     * @param h - Height of the image (natural height when omitted).
     */
    public drawClippedImage(
        image: CanvasImageSource,
        clipPath: readonly ReadonlySimpleVector2[],
        x: number,
        y: number,
        w?: number,
        h?: number,
    ): void {
        if (clipPath.length < 3) {
            return;
        }
        this.context.save();
        this.context.beginPath();
        DrawerUtils.makePath(this.context, clipPath);
        this.context.closePath();
        this.context.clip();
        this.drawImage(image, x, y, w, h);
        this.context.restore();
    }

    /** Draws an image, in its natural size when `w` or `h` is omitted. */
    public drawImage(image: CanvasImageSource, x: number, y: number, w?: number, h?: number): void {
        if (typeof w !== "number" || typeof h !== "number") {
            this.context.drawImage(image, x, y);

            return;
        }
        this.context.drawImage(image, x, y, w, h);
    }

    /** Moves the pen of the current path. */
    public startDrawingLine(x: number, y: number): void {
        this.context.moveTo(x, y);
    }

    /** Adds a line to the current path and (by default) strokes it. */
    public addPointToLine(x: number, y: number, stroke = true): void {
        this.context.lineTo(x, y);

        if (stroke) {
            this.context.stroke();
        }
    }

    // Texts

    /**
     * Draws a box with lines of text, ignoring the current transformation (e.g. a debug overlay).
     *
     * @param texts - Lines of text.
     * @param x - Left position or a canvas edge.
     * @param y - Top position or a canvas edge.
     * @param width - Box width (estimated from the longest text when omitted).
     * @param height - Box height (computed from the number of lines when omitted).
     */
    public drawStaticTextWithinGrid(
        texts: readonly string[],
        x: number | "left" | "right",
        y: number | "top" | "bottom",
        width?: number,
        height?: number,
        {
            padding = 5,
            font = "courier",
            fontSize = 12,
            fontColor = Color.BLACK.hex,
            horizontalAlign = "left",
            verticalAlign = "top",
            gridFillColor = Color.WHITE,
            gridStrokeColor = Color.BLACK,
            gridStrokeWidth = 2,
        }: Partial<TextOptionsInterface> & {
            padding?: number;
            gridFillColor?: Color;
            gridStrokeColor?: Color;
            gridStrokeWidth?: number;
        } = {},
    ): void {
        const realHeight = height ?? fontSize * texts.length + 2 * padding;
        let longestText = 0;
        for (const text of texts) {
            longestText = Math.max(longestText, text.length);
        }
        const realWidth = width ?? longestText * 7.5 + 2 * padding;

        let realX: number;
        let realY: number;
        switch (x) {
            case "left":
                realX = 0;
                break;
            case "right":
                realX = this.context.canvas.width - realWidth;
                break;
            default:
                realX = x;
        }
        switch (y) {
            case "top":
                realY = 0;
                break;
            case "bottom":
                realY = this.context.canvas.height - realHeight;
                break;
            default:
                realY = y;
        }
        realY = Math.round(realY);
        realX = Math.round(realX);
        this.drawInClearTransform(() => {
            this.fillRect(realX, realY, realWidth, realHeight, gridFillColor);
            this.strokeRect(realX, realY, realWidth, realHeight, gridStrokeColor, gridStrokeWidth);
            this.drawTexts(texts, realX + padding, realY + padding, realWidth, realHeight, {
                font,
                fontColor,
                fontSize,
                horizontalAlign,
                verticalAlign,
            });
        });
    }

    /** Draws a single text at `(x, y)` with the current alignment. */
    public drawTextSimple(
        text: string,
        x: number,
        y: number,
        textOptions: Omit<TextOptionsInterface, "horizontalAlign" | "verticalAlign">,
    ): void {
        this.context.fillStyle = textOptions.fontColor;
        this.context.font = `${textOptions.fontSize}px ${textOptions.font}`;
        this.fillRotatedText(text, x, y, textOptions.rotation ?? 0);
    }

    /** Draws lines of text starting at `(x, y)`. */
    public drawSimpleTexts(
        texts: readonly string[],
        x: number,
        y: number,
        textOptions: Omit<TextOptionsInterface, "horizontalAlign" | "verticalAlign">,
    ): void {
        this.context.fillStyle = textOptions.fontColor;
        this.context.font = `${textOptions.fontSize}px ${textOptions.font}`;
        texts.forEach((text, i) => {
            this.fillRotatedText(text, x, y + i * textOptions.fontSize, textOptions.rotation ?? 0);
        });
    }

    /**
     * Sets font, color and alignment and returns the anchor point of a text inside the `x, y, w, h` box.
     */
    private prepareAlignedText(
        x: number,
        y: number,
        w: number,
        h: number,
        textOptions: TextAlignOptions & Pick<TextOptionsInterface, "font" | "fontColor" | "fontSize">,
    ): [x: number, y: number] {
        this.context.fillStyle = textOptions.fontColor;
        this.context.font = `${textOptions.fontSize}px ${textOptions.font}`;

        let realX = x;
        let realY = y;

        if (textOptions.verticalAlign === "top") {
            this.context.textBaseline = "top";
        } else if (textOptions.verticalAlign === "center") {
            this.context.textBaseline = "middle";
            realY += h / 2;
        } else if (textOptions.verticalAlign === "bottom") {
            this.context.textBaseline = "bottom";
            realY += h;
        }

        if (textOptions.horizontalAlign === "left") {
            this.context.textAlign = "left";
        } else if (textOptions.horizontalAlign === "center") {
            this.context.textAlign = "center";
            realX += w / 2;
        } else if (textOptions.horizontalAlign === "right") {
            this.context.textAlign = "right";
            realX += w;
        }

        return [realX, realY];
    }

    /** Draws lines of text aligned inside the `x, y, w, h` box. */
    public drawTexts(
        texts: readonly string[],
        x: number,
        y: number,
        w: number,
        h: number,
        textOptions: Omit<TextOptionsInterface, "rotation">,
    ): void {
        const [realX, startY] = this.prepareAlignedText(x, y, w, h, textOptions);
        let realY = startY;
        for (const text of texts) {
            this.fillRotatedText(text, realX, realY, 0, w);
            realY += textOptions.fontSize;
        }
    }

    /** Draws a text aligned inside the `x, y, w, h` box. */
    public drawText(text: string, x: number, y: number, w: number, h: number, textOptions: TextOptionsInterface): void {
        const [realX, realY] = this.prepareAlignedText(x, y, w, h, textOptions);
        this.fillRotatedText(text, realX, realY, textOptions.rotation ?? 0, w);
    }

    /** Fills a text with the current style. */
    public fillText(text: string, x: number, y: number, maxWidth?: number): void {
        this.fillRotatedText(text, x, y, 0, maxWidth);
    }

    /** Fills a text rotated by -90° (bottom to top). */
    public fillVerticalText(text: string, x: number, y: number, maxWidth?: number): void {
        this.fillRotatedText(text, x, y, -DrawerUtils.PI05, maxWidth);
    }

    /** Fills rotated text. */
    private fillRotatedText(text: string, x: number, y: number, angle?: number, maxWidth?: number): void {
        StaticCanvasDrawer.fillRotatedText(this.context, text, x, y, angle, maxWidth);
    }

    // Shapes

    /** Fills a rectangle with rounded corners. */
    public fillRoundedRect(x: number, y: number, w: number, h: number, round: RoundData, color?: ColorType): void {
        StaticCanvasDrawer.fillRoundedRect(this.context, x, y, w, h, round, color);
    }

    /** Strokes a rectangle with rounded corners. */
    public strokeRoundedRect(
        x: number,
        y: number,
        w: number,
        h: number,
        round: RoundData,
        color?: ColorType,
        width?: number,
    ): void {
        StaticCanvasDrawer.strokeRoundedRect(this.context, x, y, w, h, round, width, color);
    }

    /** Fills multiple rectangles with one color. */
    public fillRectangles(data: [x: number, y: number, w: number, h: number][], color?: ColorType): void {
        if (color) {
            this.context.fillStyle = DrawerUtils.extractColor(color);
        }

        for (const item of data) {
            this.context.fillRect(item[0], item[1], item[2], item[3]);
        }
    }

    /** Fills a rectangle. */
    public fillRect(x: number, y: number, w: number, h: number, color?: ColorType): this {
        StaticCanvasDrawer.fillRect(this.context, x, y, w, h, color);

        return this;
    }

    /** Fills the outer rectangle except the inner one (even-odd rule). */
    public fillRectWithHole(
        x: number,
        y: number,
        outerWidth: number,
        outerHeight: number,
        innerX: number,
        innerY: number,
        innerWidth: number,
        innerHeight: number,
        fillColor: ColorType,
    ): void {
        // Draw the outer rectangle
        this.context.beginPath();
        this.context.rect(x, y, outerWidth, outerHeight);

        // Create the inner rectangle as a hole
        this.context.moveTo(innerX, innerY);
        this.context.rect(innerX, innerY, innerWidth, innerHeight);

        // Fill the shape (outer rectangle with inner hole)
        this.context.fillStyle = DrawerUtils.extractColor(fillColor);
        this.context.fill("evenodd"); // Use 'evenodd' fill rule to create a hole
    }

    /** Strokes multiple rectangles with one color. */
    public strokeRectangles(
        data: [x: number, y: number, w: number, h: number][],
        color?: ColorType,
        width?: number,
    ): void {
        if (color) {
            this.context.strokeStyle = DrawerUtils.extractColor(color);
        }
        if (typeof width === "number") {
            if (width === 0) {
                return;
            }

            this.context.lineWidth = width;
        }

        for (const item of data) {
            this.context.strokeRect(item[0], item[1], item[2], item[3]);
        }
    }

    /** Strokes a rectangle given by position and size vectors. */
    public strokeRectVec(
        position: ReadonlySimpleVector2,
        size: ReadonlySimpleVector2,
        color?: ColorType,
        width?: number,
    ): void {
        StaticCanvasDrawer.strokeRect(this.context, position.x, position.y, size.x, size.y, width, color);
    }

    /** Strokes a rectangle. */
    public strokeRect(x: number, y: number, w: number, h: number, color?: ColorType, width?: number): void {
        StaticCanvasDrawer.strokeRect(this.context, x, y, w, h, width, color);
    }

    /**
     * Fills a rectangle rotated around its center.
     *
     * @param angle - Rotation in radians.
     */
    public fillRotatedRect(x: number, y: number, w: number, h: number, angle: number, color?: ColorType): void {
        StaticCanvasDrawer.fillRotatedRect(
            this.context,
            x,
            y,
            w,
            h,
            angle,
            color,
        );
    }

    /**
     * Strokes a rectangle rotated around its center.
     *
     * @param angle - Rotation in radians.
     */
    public strokeRotatedRect(
        x: number,
        y: number,
        w: number,
        h: number,
        angle: number,
        color?: ColorType,
        width?: number,
    ): void {
        StaticCanvasDrawer.strokeRotatedRect(
            this.context,
            x,
            y,
            w,
            h,
            angle,
            color,
            width,
        );
    }

    /** Strokes a circle. */
    public strokeArcByCenterAndRadius(cx: number, cy: number, radius: number, color?: ColorType, width?: number): void {
        this.strokeRotatedArc(cx - radius, cy - radius, radius * 2, radius * 2, 0, color, width);
    }
    /** Strokes an ellipse given by its center and size. */
    public strokeArcByCenter(cx: number, cy: number, w: number, h: number, color?: ColorType, width?: number): void {
        this.strokeRotatedArc(cx - w / 2, cy - h / 2, w, h, 0, color, width);
    }

    /** Fills a circle (or a ring when `innerRadius` is set). */
    public fillArcByCenterAndRadius(
        cx: number,
        cy: number,
        radius: number,
        color?: ColorType,
        innerRadius?: number,
    ): void {
        this.fillRotatedArc(cx - radius, cy - radius, radius * 2, radius * 2, 0, color, innerRadius);
    }

    /** Fills an ellipse given by its center and size (or a ring when `innerRadius` is set). */
    public fillArcByCenter(
        cx: number,
        cy: number,
        w: number,
        h: number,
        color?: ColorType,
        innerRadius?: number,
    ): void {
        this.fillRotatedArc(cx - w / 2, cy - h / 2, w, h, 0, color, innerRadius);
    }

    /** Fills an ellipse inscribed into the box (or a ring when `innerRadius` is set). */
    public fillArc(x: number, y: number, w: number, h: number, color?: ColorType, innerRadius?: number): void {
        this.fillRotatedArc(x, y, w, h, 0, color, innerRadius);
    }

    /**
     * Fills a rotated ellipse inscribed into the box. With `innerRadius` a ring is drawn instead
     * (requires `w === h`).
     *
     * @param angle - Rotation in radians.
     */
    public fillRotatedArc(
        x: number,
        y: number,
        w: number,
        h: number,
        angle: number,
        color?: ColorType,
        innerRadius?: number,
    ): void {
        if (color) {
            this.context.fillStyle = DrawerUtils.extractColor(color);
        }

        this.context.beginPath();
        if (innerRadius) {
            if (w !== h) {
                throw new Error("Width and height must be equal for elliptical arc with inner radius");
            }

            const radius = w / 2;
            this.context.arc(x + radius, y + radius, radius, 0, DrawerUtils.PI2, false);
            this.context.arc(x + radius, y + radius, innerRadius, DrawerUtils.PI2, 0, true); // Inner arc in reverse direction
            this.context.closePath();
        } else {
            DrawerUtils.makeEllipse(this.context, x, y, w, h, angle);
        }
        this.context.fill();
    }

    /** Strokes an ellipse inscribed into the box. */
    public strokeArc(x: number, y: number, w: number, h: number, color?: ColorType, width?: number): void {
        this.strokeRotatedArc(x, y, w, h, 0, color, width);
    }

    /**
     * Strokes a rotated ellipse inscribed into the box.
     *
     * @param angle - Rotation in radians.
     */
    public strokeRotatedArc(
        x: number,
        y: number,
        w: number,
        h: number,
        angle: number,
        color?: ColorType,
        width?: number,
    ): void {
        if (color) {
            this.context.strokeStyle = DrawerUtils.extractColor(color);
        }

        if (typeof width === "number") {
            if (width === 0) {
                return;
            }

            this.context.lineWidth = width;
        }

        this.context.beginPath();
        DrawerUtils.makeEllipse(this.context, x, y, w, h, angle);
        this.context.stroke();
    }

    /** Fills a closed polygon of `[x, y]` pairs. */
    public fillPolygon(points: readonly ReadonlyPair<number>[], color?: ColorType): void {
        if (color) {
            this.context.fillStyle = DrawerUtils.extractColor(color);
        }

        this.context.beginPath();
        DrawerUtils.makePathFromNumbers(this.context, points);
        this.context.closePath();
        this.context.fill();
    }

    /** Fills a circle of `radius` at every point. */
    public fillDots(points: readonly ReadonlyPair<number>[], color: ColorType, radius: number): this {
        this.context.fillStyle = DrawerUtils.extractColor(color);
        for (const [x, y] of points) {
            this.context.beginPath();
            this.context.arc(x, y, radius, 0, DrawerUtils.PI2);
            this.context.fill();
        }

        return this;
    }

    /** Strokes an open polyline. */
    public strokeLine(
        points: readonly ReadonlySimpleVector2[],
        color?: ColorType,
        width?: number,
    ): this {
        if (typeof width === "number") {
            if (width === 0) {
                return this;
            }
            this.context.lineWidth = width;
        }
        if (color) {
            this.context.strokeStyle = DrawerUtils.extractColor(color);
        }
        this.context.beginPath();
        DrawerUtils.makePath(this.context, points);
        this.context.stroke();

        return this;
    }
    /** Strokes an open polyline of `[x, y]` pairs. */
    public strokePolyline(points: readonly ReadonlyPair<number>[], color?: ColorType, width?: number): this {
        if (color) {
            this.context.strokeStyle = DrawerUtils.extractColor(color);
        }
        if (typeof width === "number") {
            if (width === 0) {
                return this;
            }
            this.context.lineWidth = width;
        }
        // a new path is required, otherwise the previously drawn path was stroked again
        this.context.beginPath();
        DrawerUtils.makePathFromNumbers(this.context, points);
        this.context.stroke();

        return this;
    }

    /** Strokes a closed polygon of `[x, y]` pairs. */
    public strokePolygon(points: readonly ReadonlyPair<number>[], color?: ColorType, width?: number): void {
        if (color) {
            this.context.strokeStyle = DrawerUtils.extractColor(color);
        }
        if (typeof width === "number") {
            if (width === 0) {
                return;
            }
            this.context.lineWidth = width;
        }
        this.context.beginPath();
        DrawerUtils.makePathFromNumbers(this.context, points);
        this.context.closePath();

        this.context.stroke();
    }

    // Lines, Grid, Cross, Arrow

    /**
     * Draws a line from `(x1, y1)` to `(x2, y2)` with a filled triangular head at the end point.
     *
     * @param x1 - Start X.
     * @param y1 - Start Y.
     * @param x2 - End X (tip of the arrow).
     * @param y2 - End Y (tip of the arrow).
     * @param color - Color of the line and the head.
     * @param width - Line width.
     * @param arrowWidth - Width of the arrow head.
     * @param arrowLength - Length of the arrow head.
     */
    public drawArrow(
        x1: number,
        y1: number,
        x2: number,
        y2: number,
        color?: ColorType,
        width?: number,
        arrowWidth: number = width ? (width * 2) : 4,
        arrowLength: number = 10,
    ): void {
        const length = Math.hypot(x2 - x1, y2 - y1);
        if (length === 0) {
            return;
        }
        const dirX = (x2 - x1) / length;
        const dirY = (y2 - y1) / length;
        // the line ends at the base of the head, so a wide line does not overflow the tip
        const headLength = Math.min(arrowLength, length);
        const baseX = x2 - dirX * headLength;
        const baseY = y2 - dirY * headLength;

        this.drawLine(x1, y1, baseX, baseY, color, width);

        if (color) {
            this.context.fillStyle = DrawerUtils.extractColor(color);
        }
        const halfWidth = arrowWidth / 2;
        this.context.beginPath();
        this.context.moveTo(x2, y2);
        this.context.lineTo(baseX - dirY * halfWidth, baseY + dirX * halfWidth);
        this.context.lineTo(baseX + dirY * halfWidth, baseY - dirX * halfWidth);
        this.context.closePath();
        this.context.fill();
    }

    /** Strokes a single line segment. */
    public drawLine(x1: number, y1: number, x2: number, y2: number, color?: ColorType, width?: number): void {
        StaticCanvasDrawer.drawLine(this.context, x1, y1, x2, y2, width, color);
    }

    /** Makes grid. */
    private makeGrid(blocks: ReadonlySimpleVector2, blockSize: SizeType, offset?: ReadonlySimpleVector2): void {
        const [blockWidth, blockHeight] = DrawerUtils.extractSize(blockSize);
        const mapSize = {
            x: blocks.x * blockWidth,
            y: blocks.y * blockHeight,
        };
        const start = {
            x: offset?.x ?? 0,
            y: offset?.y ?? 0,
        };

        // vertical lines
        for (let x = 0; x <= blocks.x; x++) {
            this.verticalLine(
                start.x + x * blockWidth,
                start.y,
                start.y + mapSize.y,
            );
        }

        // horizontal lines
        for (let y = 0; y <= blocks.y; y++) {
            this.horizontalLine(
                start.y + y * blockHeight,
                start.x,
                start.x + mapSize.x,
            );
        }
    }

    /**
     * Strokes a grid of `blocks.x × blocks.y` cells of size `blockSize` starting at `offset`.
     */
    public strokeGrid(
        blocks: ReadonlySimpleVector2,
        blockSize: SizeType,
        color?: ColorType,
        width?: number,
        offset?: ReadonlySimpleVector2,
    ): void {
        if (color) {
            this.context.strokeStyle = DrawerUtils.extractColor(color);
        }
        if (typeof width === "number") {
            if (width === 0) {
                return;
            }
            this.context.lineWidth = width;
        }

        this.context.beginPath();
        this.makeGrid(blocks, blockSize, offset);
        this.context.stroke();
    }

    /**
     * Draws both diagonals of the `x, y, w, h` box.
     *
     * Previously the first line started at `(x, x)` and `w, h` were used as an end point instead of a size.
     */
    public drawCross(x: number, y: number, w: number, h: number, color?: ColorType, width?: number): this {
        this.drawLine(x, y, x + w, y + h, color, width);
        this.drawLine(x + w, y, x, y + h, color, width);

        return this;
    }

    /** Strokes {@link CanvasDrawer.fullCanvasGrid}. */
    public drawFullCanvasGrid(startX: number, startY: number, offset: number, rows: number, columns: number): void {
        this.context.beginPath();
        this.fullCanvasGrid(startX, startY, offset, rows, columns);
        this.context.stroke();
    }

    /** Adds `columns` vertical and `rows` horizontal full canvas lines to the current path. */
    public fullCanvasGrid(startX: number, startY: number, offset: number, rows: number, columns: number): void {
        this.verticalLines(
            startX,
            offset,
            columns,
        );
        this.horizontalLines(
            startY,
            offset,
            rows,
        );
    }

    /** Adds `steps` horizontal lines to the current path. */
    public horizontalLines(
        startY: number,
        offsetY: number,
        steps: number,
        startX = 0,
        endX = this.context.canvas.width,
    ): void {
        for (let i = 0; i < steps; i++) {
            const y = startY + offsetY * i;
            this.horizontalLine(y, startX, endX);
        }
    }

    /** Adds a horizontal line to the current path. */
    public horizontalLine(y: number, startX = 0, endX = this.context.canvas.width): void {
        this.context.moveTo(startX, y);
        this.context.lineTo(endX, y);
    }

    /** Adds `steps` vertical lines to the current path. */
    public verticalLines(
        startX: number,
        offsetX: number,
        steps: number,
        startY = 0,
        endY = this.context.canvas.height,
    ): void {
        for (let i = 0; i < steps; i++) {
            const x = startX + offsetX * i;
            this.verticalLine(x, startY, endY);
        }
    }

    /** Adds a vertical line to the current path. */
    public verticalLine(x: number, startY = 0, endY = this.context.canvas.height): void {
        this.context.moveTo(x, startY);
        this.context.lineTo(x, endY);
    }

    // Misc

    /** Opens the canvas content as an image in a new window. */
    public show(format = "image/png"): void {
        globalThis.open(this.context.canvas.toDataURL(format), "_blank");
    }

    /** Clears the whole canvas, see {@link StaticCanvasDrawer.clear}. */
    public clear(resetTransform = true, color: string | undefined = undefined): void {
        StaticCanvasDrawer.clear(this.context, resetTransform, color);
    }

    /**
     * Returns data URL of the canvas content.
     *
     * @returns Data URL of the canvas content.
     */
    public toUrl(format = "image/png"): string {
        return this.context.canvas.toDataURL(format);
    }

    /** Runs `callback` with the context translated by `(x, y)`; the translation is reverted even on error. */
    public drawInOffsetTransform(x: number, y: number, callback: (drawer: CanvasDrawer) => unknown): void {
        this.context.translate(x, y);
        try {
            callback(this);
        } finally {
            this.context.translate(-x, -y);
        }
    }

    /** Runs `callback` with the identity transformation; the previous one is restored even on error. */
    public drawInClearTransform(callback: (drawer: CanvasDrawer) => unknown): void {
        const transform = this.context.getTransform();
        this.context.resetTransform();
        try {
            callback(this);
        } finally {
            this.context.setTransform(transform);
        }
    }
}

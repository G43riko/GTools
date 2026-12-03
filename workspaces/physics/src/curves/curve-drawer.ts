import type { ReadonlySimpleVector2 } from "@g43/types";
import type { Curve2D } from "./curve-2d.ts";

/**
 * Debug renderer of {@link Curve2D} instances into a canvas.
 */
export class CurveDrawer {
    private readonly context: CanvasRenderingContext2D;
    /** Point color. */
    public pointColor = "blue";
    /** Line color. */
    public lineColor = "green";
    /** Line width. */
    public lineWidth = 2;
    /** Point size. */
    public pointSize = 5;

    /** Creates a new `CurveDrawer`. */
    public constructor(
        context: CanvasRenderingContext2D,
    ) {
        this.context = context;
    }

    /** Renders all control points of the curve. */
    public renderPoints(
        curve: Curve2D,
        context: CanvasRenderingContext2D = this.context,
        color: string = this.pointColor,
        size: number = this.pointSize,
    ): void {
        context.fillStyle = color;

        context.beginPath();
        curve.points.forEach((point) => {
            context.arc(point.x, point.y, size, 0, Math.PI * 2, true);
            context.closePath();
            context.fill();
        });
    }

    /** Renders the polyline connecting the control points of the curve. */
    public renderLine(
        curve: Curve2D,
        context: CanvasRenderingContext2D = this.context,
        color: string = this.lineColor,
        width: number = this.lineWidth,
    ): void {
        context.lineWidth = width;
        context.strokeStyle = color;
        context.beginPath();
        curve.points.forEach((point, i) => {
            if (i) {
                context.lineTo(point.x, point.y);
            } else {
                context.moveTo(point.x, point.y);
            }
        });
        context.stroke();
    }

    /** Renders the control polyline and control points. */
    public render(curve: Curve2D, context: CanvasRenderingContext2D = this.context): void {
        this.renderLine(curve, context);
        this.renderPoints(curve, context);
    }

    /** Renders direct point. */
    private renderDirectPoint(
        context: CanvasRenderingContext2D,
        point: ReadonlySimpleVector2 | undefined,
        color: string,
        size: number,
    ): void {
        if (!point) {
            return;
        }

        context.fillStyle = color;
        context.beginPath();
        context.arc(point.x, point.y, size, 0, Math.PI * 2, true);
        context.closePath();
        context.fill();
    }

    /**
     * Renders the control point with the given index.
     *
     * @param value - Index of the control point.
     * @param curve - Rendered curve.
     * @param context - Target context.
     * @param color - Fill color.
     * @param size - Radius of the point.
     */
    public renderPoint(
        value: number,
        curve: Curve2D,
        context: CanvasRenderingContext2D = this.context,
        color: string = this.pointColor,
        size: number = this.pointSize,
    ): void {
        const point = curve.getPoint(value);
        this.renderDirectPoint(context, point, color, size);
    }

    /**
     * Renders the point of the curve at parameter `t` (see {@link Curve2D.getPointAt}).
     *
     * @param value - Curve parameter in `0..1`.
     * @param curve - Rendered curve.
     * @param context - Target context.
     * @param color - Fill color.
     * @param size - Radius of the point.
     */
    public renderPointAt(
        value: number,
        curve: Curve2D,
        context: CanvasRenderingContext2D = this.context,
        color: string = this.pointColor,
        size: number = this.pointSize,
    ): void {
        const point = curve.getPointAt(value);
        this.renderDirectPoint(context, point, color, size);
    }

    /**
     * Renders the point at the given fraction of the curve length (see {@link Curve2D.getPointAtArc}).
     *
     * @param value - Fraction of the curve length in `0..1`.
     * @param curve - Rendered curve.
     * @param context - Target context.
     * @param color - Fill color.
     * @param size - Radius of the point.
     */
    public renderPointArcAt(
        value: number,
        curve: Curve2D,
        context: CanvasRenderingContext2D = this.context,
        color: string = this.pointColor,
        size: number = this.pointSize,
    ): void {
        const point = curve.getPointAtArc(value);
        this.renderDirectPoint(context, point, color, size);
    }
}

import { describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";
import { ArcCurve } from "./arc-curve.ts";
import { CubicBezierCurve2D } from "./cubic-bezier-curve-2d.ts";
import { CubicBezierCurve3D } from "./cubic-bezier-curve-3d.ts";
import { CurveDrawer } from "./curve-drawer.ts";
import { QuadraticBezierCurve2D } from "./quadratic-bezier-curve-2d.ts";
import { QuadraticBezierCurve3D } from "./quadratic-bezier-curve-3d.ts";

describe("Bezier curves", () => {
    it("cubic 2D starts and ends at the end control points", () => {
        const curve = new CubicBezierCurve2D({ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 0 });
        expect(curve.getPointAt(0)).toEqual({ x: 0, y: 0 });
        expect(curve.getPointAt(1)).toEqual({ x: 1, y: 0 });
        expect(curve.getPointAt(0.5)).toEqual({ x: 0.5, y: 0.75 });
        expect(curve.length).toBe(4);
        expect(curve.getCurveLength()).toBeCloseTo(2, 3);
    });

    it("quadratic 2D", () => {
        const curve = new QuadraticBezierCurve2D({ x: 0, y: 0 }, { x: 1, y: 2 }, { x: 2, y: 0 });
        expect(curve.getPointAt(0.5)).toEqual({ x: 1, y: 1 });
        expect(curve.getPoints(2)).toEqual([{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 0 }]);
    });

    it("3D curves", () => {
        const cubic = new CubicBezierCurve3D(
            { x: 0, y: 0, z: 0 },
            { x: 0, y: 0, z: 1 },
            { x: 0, y: 0, z: 2 },
            { x: 0, y: 0, z: 3 },
        );
        expect(cubic.getPointAt(0.5)).toEqual({ x: 0, y: 0, z: 1.5 });
        expect(cubic.getCurveLength()).toBeCloseTo(3);
        const quadratic = new QuadraticBezierCurve3D({ x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1 }, { x: 2, y: 2, z: 2 });
        expect(quadratic.getPointAt(0.5)).toEqual({ x: 1, y: 1, z: 1 });
    });

    it("default control points are at the origin", () => {
        expect(new CubicBezierCurve2D().getPointAt(0.3)).toEqual({ x: 0, y: 0 });
    });
});

describe("ArcCurve", () => {
    const close = (a: { x: number; y: number }, b: { x: number; y: number }) => {
        expect(a.x).toBeCloseTo(b.x);
        expect(a.y).toBeCloseTo(b.y);
    };

    it("full circle by default", () => {
        const arc = new ArcCurve();
        close(arc.getPoint(0), { x: 1, y: 0 });
        close(arc.getPoint(0.25), { x: 0, y: 1 });
        close(arc.getPoint(1), { x: 1, y: 0 });
    });

    it("clockwise half circle", () => {
        const arc = new ArcCurve(0, 0, 1, 1, 0, Math.PI, true);
        close(arc.getPoint(0.5), { x: 0, y: -1 });
    });

    it("negative delta is normalized", () => {
        const arc = new ArcCurve(0, 0, 1, 1, Math.PI, 0);
        close(arc.getPoint(0.5), { x: 0, y: -1 });
    });

    it("same start and end angle is a single point", () => {
        const arc = new ArcCurve(0, 0, 1, 1, 1, 1);
        close(arc.getPoint(0.7), { x: Math.cos(1), y: Math.sin(1) });
    });

    it("rotated ellipse", () => {
        const arc = new ArcCurve(1, 1, 2, 1, 0, Math.PI * 2, false, Math.PI / 2);
        close(arc.getPoint(0), { x: 1, y: 3 });
    });
});

describe("CurveDrawer", () => {
    it("issues canvas calls", () => {
        const calls: string[] = [];
        const context = new Proxy({} as Record<string, unknown>, {
            get: (target, key) => target[key as string] ?? ((..._args: unknown[]) => calls.push(String(key))),
            set: (target, key, value) => {
                target[key as string] = value;
                return true;
            },
        }) as unknown as CanvasRenderingContext2D;
        const drawer = new CurveDrawer(context);
        const curve = new QuadraticBezierCurve2D({ x: 0, y: 0 }, { x: 1, y: 2 }, { x: 2, y: 0 });

        drawer.render(curve);
        expect(calls.filter((call) => call === "arc").length).toBe(3);
        expect(calls).toContain("moveTo");
        expect(calls.filter((call) => call === "lineTo").length).toBe(2);
        expect(context.strokeStyle).toBe("green");

        calls.length = 0;
        drawer.renderPoint(1, curve);
        drawer.renderPointAt(0.5, curve);
        drawer.renderPointArcAt(0.5, curve);
        drawer.renderPoint(10, curve); // missing control point is ignored
        expect(calls.filter((call) => call === "arc").length).toBe(3);
    });
});

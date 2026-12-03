import type { Gradient, LinearGradient, RadialGradient } from "@g43/drawing";
import { Color } from "@g43/tools";
import { assert, assertEquals, assertThrows } from "@std/assert";
import { describe, it } from "@std/testing/bdd";
import { SvgGradientFactory } from "./svg-gradient-factory.ts";

describe("SvgGradientFactory", () => {
    const steps = [{ value: "0%", color: Color.RED }, { value: "100%", color: "blue" }];

    it("creates linear gradients", () => {
        const gradient: LinearGradient = { steps, startPoint: { x: 0, y: 0 }, endPoint: { x: 100, y: 50 } };
        const [id, content] = SvgGradientFactory.createGradient(gradient);
        assert(id.startsWith("linear-gradient-"));
        assert(content.startsWith(`<linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="50%"`));
        assert(content.includes(`<stop offset="0%" stop-color="${Color.RED.hex}" />`));
        assert(content.includes('<stop offset="100%" stop-color="blue" />'));
    });

    it("creates radial gradients with unique ids", () => {
        const gradient: RadialGradient = {
            steps,
            startCenter: { x: 40, y: 40 },
            startRadius: 0,
            endCenter: { x: 50, y: 50 },
            endRadius: 50,
        };
        const [id, content] = SvgGradientFactory.createGradient(gradient);
        const [otherId] = SvgGradientFactory.createGradient(gradient);
        assert(id !== otherId);
        assertEquals(
            content,
            `<radialGradient id="${id}" fx="40%" fy="40%" fr="0%" cx="50%" cy="50%" r="50%">` +
                `<stop offset="0%" stop-color="${Color.RED.hex}" /><stop offset="100%" stop-color="blue" />` +
                "</radialGradient>",
        );
    });

    it("throws for unknown gradients", () => {
        assertThrows(() => SvgGradientFactory.createGradient({ steps } as Gradient), Error, "Unsupported");
    });
});

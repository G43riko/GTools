import { hex2rgb, hsl2rgb, int2rgb, rgb2hex, rgb2int, rgba2hex } from "@g43/utils";
import { Random } from "./random.ts";

function checkColorValue(value: number): number {
    console.assert(value >= 0, `Color value must be greater than or equal to 0 but now is ${value}`);
    console.assert(value <= 255, `Color value must be less than or equal to 255 but now is ${value}`);

    return value;
}

const MAXIMAL_INT_COLOR_VALUE = 16777215;

/** Color given as a hex string. */
export interface HexColor {
    /** Hex representation. */
    readonly hex: `#${string}`;
    /** `#RGBA` hex string. */
    readonly hex4: `#${string}`;
}

/** Color given by its red, green and blue channels. */
export interface RgbColor {
    /** `[red, green, blue]` channels (`0..255`). */
    readonly rgb: readonly [red: number, green: number, blue: number];
    /** Rgb string. */
    readonly rgbString: `rgb(${number}, ${number}, ${number})`;
}

/** Color given by its red, green, blue and alpha channels. */
export interface RgbaColor extends RgbColor {
    /** `[red, green, blue, alpha]` channels. */
    readonly rgba: readonly [red: number, green: number, blue: number, alpha: number];
    /** Rgba string. */
    readonly rgbaString: `rgba(${number}, ${number}, ${number}, ${number})`;
}

/** Color given as a packed integer. */
export interface IntColor {
    /** Color packed into a single integer. */
    readonly int: number;
}

/**
 * A comprehensive color manipulation class with support for RGB, RGBA, HEX, and integer color formats.
 *
 * This class provides methods for creating, converting, and manipulating colors in various formats.
 * It includes predefined color constants, color transformation methods, and parsing utilities.
 *
 * @see https://github.com/excaliburjs/Excalibur/blob/main/src/engine/Color.ts
 * @see https://colorjs.io/
 */
export class Color implements HexColor, RgbColor, RgbaColor, IntColor {
    /** White. */
    public static readonly WHITE: Color = new Color(255, 255, 255);
    /** Yellow. */
    public static readonly YELLOW: Color = new Color(255, 255, 0);
    /** Magenta. */
    public static readonly MAGENTA: Color = new Color(255, 0, 255);
    /** Aqua. */
    public static readonly AQUA: Color = new Color(0, 255, 255);
    /** Lemon. */
    public static readonly LEMON: Color = new Color(255, 247, 0);
    /** Orange. */
    public static readonly ORANGE: Color = Color.fromHex("#FFA500");

    /** Black. */
    public static readonly BLACK: Color = new Color(0, 0, 0);
    /** Red. */
    public static readonly RED: Color = new Color(255, 0, 0);
    /** Green. */
    public static readonly GREEN: Color = new Color(0, 255, 0);
    /** Blue. */
    public static readonly BLUE: Color = new Color(0, 0, 255);

    /** Gray. */
    public static readonly GRAY: Color = new Color(128, 128, 128);
    /** Navy. */
    public static readonly NAVY: Color = new Color(0, 0, 128);
    /** Teal. */
    public static readonly TEAL: Color = new Color(0, 128, 128);
    /** Olive. */
    public static readonly OLIVE: Color = new Color(128, 128, 0);
    /** Purple. */
    public static readonly PURPLE: Color = new Color(128, 0, 128);

    /** Silver. */
    public static readonly SILVER: Color = new Color(192, 192, 192);
    /** Transparent. */
    public static readonly TRANSPARENT: Color = new Color(0, 0, 0, 0);

    /**
     * Generates a random color.
     *
     * @param seedOrRandom - Optional seed number or Random instance to use for generation
     * @returns A new Color instance with random RGB values
     *
     * @example
     * ```ts
     * import {Random} from "@g43/tools";
     * // Generate a completely random color
     * const color1 = Color.random();
     *
     * // Generate a random color with a specific seed
     * const color2 = Color.random(42);
     *
     * // Generate a random color using an existing Random instance
     * const random = new Random(123);
     * const color3 = Color.random(random);
     * ```
     */
    public static random(seedOrRandom?: number | Random): Color {
        if (typeof seedOrRandom === "number") {
            // return new Color(seed * 1515648 % 255, seed * 13518874 % 255, seed * 884141063 % 255);

            const random = new Random(seedOrRandom);

            return new Color(
                random.nextIntBetween(0, 255),
                random.nextIntBetween(0, 255),
                random.nextIntBetween(0, 255),
            );
        } else if (seedOrRandom instanceof Random) {
            return new Color(
                seedOrRandom.nextIntBetween(0, 255),
                seedOrRandom.nextIntBetween(0, 255),
                seedOrRandom.nextIntBetween(0, 255),
            );
        }

        return new Color(Random.intBetween(0, 255), Random.intBetween(0, 255), Random.intBetween(0, 255));
    }

    /**
     * Creates a color from HSL components.
     *
     * @param hue - Hue in degrees (`0..360`).
     * @param saturation - Saturation in percent (`0..100`).
     * @param lightness - Lightness in percent (`0..100`).
     *
     * @example
     * ```ts
     * import { assertEquals } from "@std/assert";
     *
     * assertEquals(Color.fromHsl(120, 100, 50).hex, "#00FF00");
     * ```
     */
    public static fromHsl(hue: number, saturation: number, lightness: number): Color {
        const [red, green, blue] = hsl2rgb(((hue % 360) + 360) % 360, saturation, lightness);

        return new Color(red, green, blue);
    }

    /**
     * Returns the `index`-th color of a sequence of visually distinct colors.
     *
     * Hues are spread by the golden angle (≈137.5°), so any number of consecutive indices gets well separated hues
     * (unlike {@link random}, which may produce very similar colors).
     *
     * @param index - Position in the sequence.
     * @param saturation - Saturation in percent (default `65`).
     * @param lightness - Lightness in percent (default `55`).
     *
     * @example
     * ```ts
     * import { assertNotEquals } from "@std/assert";
     *
     * assertNotEquals(Color.distinct(0).hex, Color.distinct(1).hex);
     * ```
     */
    public static distinct(index: number, saturation = 65, lightness = 55): Color {
        return Color.fromHsl(index * 137.50776405003785, saturation, lightness);
    }

    /**
     * Creates a Color instance from an RGBA array.
     *
     * @param data - An array containing red, green, blue, and alpha values (0-255)
     * @returns A new Color instance with the specified RGBA values
     *
     * @example
     * ```ts
     * const color = Color.fromRgbaArray([255, 0, 0, 128]); // Semi-transparent red
     * ```
     */
    public static fromRgbaArray(data: readonly [red: number, green: number, blue: number, alpha: number]): Color {
        return new Color(data[0], data[1], data[2], data[3]);
    }

    /**
     * Returns the color as a string in hexadecimal format.
     *
     * @returns The color in hex format (e.g., "#ff0000" for red)
     */
    public toString(): string {
        return this.hex;
    }

    /** Hex representation. */
    public readonly hex: `#${string}`;
    /** Hex alpha. */
    public readonly hexAlpha: `#${string}`;
    /**
     * Red color value between 0 and 255
     */
    public readonly red: number;
    /**
     * Green color value between 0 and 255
     */
    public readonly green: number;
    /**
     * Blue color value between 0 and 255
     */
    public readonly blue: number;
    /**
     * Alpha color value between 0 and 255
     */
    public readonly alpha: number;

    /** Creates a new `Color`. */
    public constructor(
        red: number,
        green: number,
        blue: number,
        alpha = 255,
    ) {
        this.red = checkColorValue(red);
        this.green = checkColorValue(green);
        this.blue = checkColorValue(blue);
        this.alpha = checkColorValue(alpha);
        this.hex = rgb2hex(Math.floor(this.red), Math.floor(this.green), Math.floor(this.blue));
        this.hexAlpha = rgba2hex(
            Math.floor(this.red),
            Math.floor(this.green),
            Math.floor(this.blue),
            Math.floor(this.alpha),
        );
    }

    /** `[red, green, blue]` channels (`0..255`). */
    public get rgb(): readonly [red: number, green: number, blue: number] {
        return [this.red, this.green, this.blue];
    }

    /** Rgba string. */
    public get rgbaString(): `rgba(${number}, ${number}, ${number}, ${number})` {
        return `rgba(${this.red}, ${this.green}, ${this.blue}, ${this.alpha})`;
    }

    /** Rgb string. */
    public get rgbString(): `rgb(${number}, ${number}, ${number})` {
        return `rgb(${this.red}, ${this.green}, ${this.blue})`;
    }

    /** Returns the darker. */
    public getDarker(amount: number): Color {
        return new Color(
            Math.max(0, this.red - amount),
            Math.max(0, this.green - amount),
            Math.max(0, this.blue - amount),
            this.alpha,
        );
    }

    /** Returns the transparent. */
    public getTransparent(alpha: number): Color {
        return new Color(
            this.red,
            this.green,
            this.blue,
            alpha,
        );
    }

    /** Returns the lighter. */
    public getLighter(amount: number): Color {
        return new Color(
            Math.min(255, this.red + amount),
            Math.min(255, this.green + amount),
            Math.min(255, this.blue + amount),
            this.alpha,
        );
    }

    /** `[red, green, blue, alpha]` channels. */
    public get rgba(): readonly [red: number, green: number, blue: number, alpha: number] {
        return [this.red, this.green, this.blue, this.alpha];
    }

    /** `#RGBA` hex string. */
    public get hex4(): `#${string}` {
        return rgb2hex(Math.floor(this.red), Math.floor(this.green), Math.floor(this.blue));
    }

    /** Color packed into a single integer. */
    public get int(): number {
        return rgb2int(this.red, this.green, this.blue);
    }

    /** Creates an instance from hex. */
    public static fromHex(color: string): Color {
        const value = hex2rgb(color);

        return new Color(...value);
    }

    /** Creates an instance from int. */
    public static fromInt(color: number): Color {
        const value = int2rgb(color);

        return new Color(...value);
    }

    /** Returns the color with channels normalized to `0..1`. */
    public normalized(): Color {
        if (this.red > 1 || this.green > 1 || this.blue > 1 || this.alpha > 1) {
            return new Color(this.red / 255, this.green / 255, this.blue / 255, this.alpha / 255);
        }

        return this;
    }

    /** Parses a hex, `rgb()`/`rgba()` or named color. */
    public static parse(color: string): Color {
        const namedColor = Color[color.toUpperCase() as keyof typeof Color];
        if (namedColor instanceof Color) {
            return namedColor;
        }

        const hexaWithAlphaMatch = /^#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/.exec(color);
        if (hexaWithAlphaMatch) {
            return new Color(
                parseInt(hexaWithAlphaMatch[1], 16),
                parseInt(hexaWithAlphaMatch[2], 16),
                parseInt(hexaWithAlphaMatch[3], 16),
                parseInt(hexaWithAlphaMatch[4], 16),
            );
        }
        const hexaMatch = /^#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/.exec(color);
        if (hexaMatch) {
            return new Color(
                parseInt(hexaMatch[1], 16),
                parseInt(hexaMatch[2], 16),
                parseInt(hexaMatch[3], 16),
            );
        }

        const rgbaMath = /rgba\(( *\d{1,3}) *, *(\d{1,3}) *, *(\d{1,3}) *, *( *\d*.?\d*) *\)/.exec(color);
        if (rgbaMath) {
            return new Color(
                parseInt(rgbaMath[1], 10),
                parseInt(rgbaMath[2], 10),
                parseInt(rgbaMath[3], 10),
            );
        }

        const rgbMath = /rgb\( *(\d{1,3}) *, *(\d{1,3}) *, *(\d{1,3}) *\)/.exec(color);
        if (rgbMath) {
            return new Color(
                parseInt(rgbMath[1], 10),
                parseInt(rgbMath[2], 10),
                parseInt(rgbMath[3], 10),
            );
        }

        const parsedInt = parseInt(color, 10);
        if (!isNaN(parsedInt) && parsedInt >= 0 && parsedInt <= MAXIMAL_INT_COLOR_VALUE) {
            return Color.fromInt(parsedInt);
        }

        throw new Error(`Cannot parse color: ${color}`);
    }

    /** Returns a copy. */
    public clone(): Color {
        return new Color(this.red, this.green, this.blue, this.alpha);
    }
}

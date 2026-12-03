import type { ReadonlyTrinity } from "@g43/types";

/**
 * Color conversion helpers between hex strings (`#RRGGBB`), integers (`0xRRGGBB`),
 * RGB(A) tuples (channels `0..255`) and HSL tuples (`h: 0..360`, `s/l: 0..100`).
 *
 * Every converter accepting a `validate` flag returns `null` for invalid input when
 * `validate` is `true`; without it, input is assumed valid and no checks are performed.
 *
 * @module
 */

const MAXIMAL_INT_COLOR_VALUE = 0xFFFFFF;
const HEX_COLOR = /^#?[a-fA-F0-9]{6}$/;

/**
 * Linearly interpolates between two RGBA colors.
 *
 * This function performs a linear interpolation between two colors represented as RGBA arrays.
 * The progress parameter determines the blend ratio between the colors.
 *
 * @param fromColor - The starting color as an RGBA array [r, g, b, a] (values 0-255)
 * @param toColor - The ending color as an RGBA array [r, g, b, a] (values 0-255)
 * @param progress - Weight of `fromColor` (1.0 returns `fromColor`, 0.0 returns `toColor`)
 * @returns A new RGBA color array representing the interpolated color, each channel clamped to `0..255`
 *
 * @example
 * ```ts
 * import {assertEquals} from "@std/assert";
 *
 * // Blend red and blue to create purple (50% blend)
 * const red = [255, 0, 0, 255] as const;
 * const blue = [0, 0, 255, 255] as const;
 * const purple = lerpColor(red, blue, 0.5);
 * assertEquals(purple, [127.5, 0, 127.5, 255]);
 * ```
 */
export function lerpColor(
    fromColor: readonly [number, number, number, number],
    toColor: readonly [number, number, number, number],
    progress: number,
): [number, number, number, number] {
    // `inv` is computed once and clamping is inlined as ternaries instead of
    // 4x `clamp()` (= 8 Math.* calls). ~3x faster, see color-utils.bench.ts.
    const inv = 1 - progress;
    const r = progress * fromColor[0] + inv * toColor[0];
    const g = progress * fromColor[1] + inv * toColor[1];
    const b = progress * fromColor[2] + inv * toColor[2];
    const a = progress * fromColor[3] + inv * toColor[3];

    return [
        r < 0 ? 0 : r > 255 ? 255 : r,
        g < 0 ? 0 : g > 255 ? 255 : g,
        b < 0 ? 0 : b > 255 ? 255 : b,
        a < 0 ? 0 : a > 255 ? 255 : a,
    ];
}

/**
 * Linearly interpolates between two hexadecimal color strings.
 *
 * This function performs a linear interpolation between two colors represented as hex strings.
 * The amount parameter determines the blend ratio between the colors.
 *
 * @param a - The starting color as a hex string (e.g., "#FF0000")
 * @param b - The ending color as a hex string (e.g., "#0000FF")
 * @param amount - The interpolation factor (0.0 to 1.0)
 * @returns A new hex color string representing the interpolated color
 *
 * @example
 * ```ts
 * // Blend red and blue to create purple (50% blend)
 * const purple = lerpHexColor("#FF0000", "#0000FF", 0.5); // "#7f007f"
 * ```
 */
export function lerpHexColor(a: string, b: string, amount: number): string {
    const ah = +a.replace("#", "0x");
    const ar = ah >> 16;
    const ag = ah >> 8 & 0xFF;
    const ab = ah & 0xFF;
    const bh = +b.replace("#", "0x");
    const br = bh >> 16;
    const bg = bh >> 8 & 0xFF;
    const bb = bh & 0xFF;
    const rr = ar + amount * (br - ar);
    const rg = ag + amount * (bg - ag);
    const rb = ab + amount * (bb - ab);

    return `#${((1 << 24) + (rr << 16) + (rg << 8) + rb | 0).toString(16).slice(1)}`;
}

/**
 * Converts a hex color (`#RRGGBB` or `RRGGBB`) into an RGB tuple.
 *
 * @param color - Hex color with or without leading `#`.
 * @param validate - When `true`, returns `null` for strings that are not 6-digit hex colors.
 * @returns `[red, green, blue]` with channels in `0..255`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(hex2rgb("#FF8000"), [255, 128, 0]);
 * assertEquals(hex2rgb("nope", true), null);
 * ```
 */
export function hex2rgb(color: string, validate?: false): ReadonlyTrinity<number>;
/**
 * Converts a hex color (`#RRGGBB` or `RRGGBB`) into an RGB tuple.
 *
 * @param color - Hex color with or without leading `#`.
 * @param validate - When `true`, returns `null` for strings that are not 6-digit hex colors.
 * @returns `[red, green, blue]` with channels in `0..255`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(hex2rgb("#FF8000"), [255, 128, 0]);
 * assertEquals(hex2rgb("nope", true), null);
 * ```
 */
export function hex2rgb(color: string, validate: true): ReadonlyTrinity<number> | null;
export function hex2rgb(color: string, validate?: boolean): ReadonlyTrinity<number> | null {
    if (validate && !HEX_COLOR.test(color)) {
        return null;
    }
    const num = parseInt(color.startsWith("#") ? color.slice(1) : color, 16);

    return [
        (num >> 16) & 0xFF, // Extract red component
        (num >> 8) & 0xFF, // Extract green component
        num & 0xFF, // Extract blue component
    ];
}

/**
 * Lightens (positive `percent`) or darkens (negative `percent`) a hex color.
 *
 * @param color - Hex color (`#RRGGBB`).
 * @param percent - Amount in percent of full channel range (`-100..100`).
 * @returns The shaded color as an uppercase hex string.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(shadeHexColor("#000000", 100), "#FFFFFF");
 * ```
 */
export function shadeHexColor(color: string, percent: number): string {
    const num = hex2rgb(color);
    const amt = Math.round(2.55 * percent);
    const R = num[0] + amt;
    const G = num[1] + amt;
    const B = num[2] + amt;

    return rgb2hex(R, G, B);
}

/**
 * Converts RGB channels into an uppercase hex color. Channels are clamped to `0..255`.
 *
 * @param R - Red channel.
 * @param G - Green channel.
 * @param B - Blue channel.
 * @param validate - When `true`, returns `null` for channels outside `0..255` or non-integers.
 * @returns Hex color like `#FF00FF`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(rgb2hex(255, 0, 255), "#FF00FF");
 * ```
 */
export function rgb2hex(R: number, G: number, B: number, validate?: false): `#${string}`;
/**
 * Converts RGB channels into an uppercase hex color. Channels are clamped to `0..255`.
 *
 * @param R - Red channel.
 * @param G - Green channel.
 * @param B - Blue channel.
 * @param validate - When `true`, returns `null` for channels outside `0..255` or non-integers.
 * @returns Hex color like `#FF00FF`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(rgb2hex(255, 0, 255), "#FF00FF");
 * ```
 */
export function rgb2hex(R: number, G: number, B: number, validate: true): `#${string}` | null;
export function rgb2hex(R: number, G: number, B: number, validate?: boolean): `#${string}` | null {
    if (
        validate &&
        (R < 0 || G < 0 || B < 0 || R > 255 || G > 255 || B > 255 || R % 1 !== 0 || G % 1 !== 0 || B % 1 !== 0)
    ) {
        return null;
    }
    return `#${
        (
            0x1000000 + Math.min(255, Math.max(0, R)) *
                0x10000 +
            Math.min(255, Math.max(0, G)) *
                0x100 +
            Math.min(255, Math.max(0, B))
        ).toString(16).slice(1).toUpperCase()
    }`;
}

/**
 * Converts RGBA channels into an uppercase 8-digit hex color. Channels are clamped to `0..255`.
 *
 * @param R - Red channel.
 * @param G - Green channel.
 * @param B - Blue channel.
 * @param A - Alpha channel.
 * @param validate - When `true`, returns `null` for channels outside `0..255` or non-integers.
 * @returns Hex color like `#FF00FFFF`.
 */
export function rgba2hex(R: number, G: number, B: number, A: number, validate?: false): `#${string}`;
/**
 * Converts RGBA channels into an uppercase 8-digit hex color. Channels are clamped to `0..255`.
 *
 * @param R - Red channel.
 * @param G - Green channel.
 * @param B - Blue channel.
 * @param A - Alpha channel.
 * @param validate - When `true`, returns `null` for channels outside `0..255` or non-integers.
 * @returns Hex color like `#FF00FFFF`.
 */
export function rgba2hex(R: number, G: number, B: number, A: number, validate: true): `#${string}` | null;
export function rgba2hex(R: number, G: number, B: number, A: number, validate?: boolean): `#${string}` | null {
    if (
        validate &&
        (R < 0 || G < 0 || B < 0 || A < 0 || R > 255 || G > 255 || B > 255 || A > 255 || R % 1 !== 0 || G % 1 !== 0 ||
            B % 1 !== 0 || A % 1 !== 0)
    ) {
        return null;
    }

    const hex = 0x100000000 +
        (R < 255 ? R < 1 ? 0 : R : 255) * 0x1000000 +
        (G < 255 ? G < 1 ? 0 : G : 255) * 0x10000 +
        (B < 255 ? B < 1 ? 0 : B : 255) * 0x100 +
        (A < 255 ? A < 1 ? 0 : A : 255);

    return `#${hex.toString(16).toUpperCase().slice(1)}`;
}

/**
 * Tuple variant of {@link rgba2hex}.
 *
 * @param rgba - `[red, green, blue, alpha]` tuple.
 * @param validate - When `true`, returns `null` for invalid channels.
 * @returns Hex color like `#FF00FFFF`.
 */
export function rgbaArray2hex(
    rgba: readonly [r: number, g: number, b: number, a: number],
    validate?: false,
): `#${string}`;
/**
 * Tuple variant of {@link rgba2hex}.
 *
 * @param rgba - `[red, green, blue, alpha]` tuple.
 * @param validate - When `true`, returns `null` for invalid channels.
 * @returns Hex color like `#FF00FFFF`.
 */
export function rgbaArray2hex(
    rgba: readonly [r: number, g: number, b: number, a: number],
    validate: true,
): `#${string}` | null;
export function rgbaArray2hex(
    rgba: readonly [r: number, g: number, b: number, a: number],
    validate?: boolean,
): `#${string}` | null {
    return rgba2hex(...rgba, validate as true);
}

/**
 * Converts an integer color (`0xRRGGBB`) into an uppercase hex string.
 *
 * @param val - Integer color in `0..0xFFFFFF`.
 * @param validate - When `true`, returns `null` for values outside the valid range.
 * @returns Hex color like `#0000FF`.
 */
export function int2hex(val: number, validate?: false): string;
/**
 * Converts an integer color (`0xRRGGBB`) into an uppercase hex string.
 *
 * @param val - Integer color in `0..0xFFFFFF`.
 * @param validate - When `true`, returns `null` for values outside the valid range.
 * @returns Hex color like `#0000FF`.
 */
export function int2hex(val: number, validate: true): string | null;
export function int2hex(val: number, validate?: boolean): string | null {
    if (validate && (val < 0 || val > MAXIMAL_INT_COLOR_VALUE)) {
        return null;
    }
    const value = val.toString(16);

    // `"000000".slice(length)` yields exactly the missing leading zeros (and "" for longer values).
    return `#${("000000".slice(value.length) + value).toUpperCase()}`;
}

/**
 * Converts an integer color (`0xRRGGBB`) into an RGB tuple.
 *
 * @param val - Integer color in `0..0xFFFFFF`.
 * @param validate - When `true`, returns `null` for values outside the valid range.
 * @returns `[red, green, blue]`.
 */
export function int2rgb(val: number, validate?: false): ReadonlyTrinity<number>;
/**
 * Converts an integer color (`0xRRGGBB`) into an RGB tuple.
 *
 * @param val - Integer color in `0..0xFFFFFF`.
 * @param validate - When `true`, returns `null` for values outside the valid range.
 * @returns `[red, green, blue]`.
 */
export function int2rgb(val: number, validate: true): ReadonlyTrinity<number> | null;
export function int2rgb(val: number, validate?: boolean): ReadonlyTrinity<number> | null {
    if (validate && (val < 0 || val > MAXIMAL_INT_COLOR_VALUE)) {
        return null;
    }

    return [
        val >> 16,
        val >> 8 & 0xFF,
        val & 0xFF,
    ];
}

/**
 * Converts a hex color into an integer color.
 *
 * @param val - Hex color with or without leading `#`.
 * @param validate - When `true`, returns `null` for strings that are not 6-digit hex colors.
 * @returns Integer color (`0xRRGGBB`).
 */
export function hex2int(val: string, validate?: false): number;
/**
 * Converts a hex color into an integer color.
 *
 * @param val - Hex color with or without leading `#`.
 * @param validate - When `true`, returns `null` for strings that are not 6-digit hex colors.
 * @returns Integer color (`0xRRGGBB`).
 */
export function hex2int(val: string, validate: true): number | null;
export function hex2int(val: string, validate?: boolean): number | null {
    if (validate && !HEX_COLOR.test(val)) {
        return null;
    }

    return val[0] === "#" ? parseInt(val.slice(1), 16) : parseInt(val, 16);
}

/**
 * Packs RGB channels into an integer color (`0xRRGGBB`).
 *
 * @param R - Red channel.
 * @param G - Green channel.
 * @param B - Blue channel.
 * @param validate - When `true`, returns `null` for channels outside `0..255` or non-integers.
 * @returns Integer color.
 */
export function rgb2int(R: number, G: number, B: number, validate?: false): number;
/**
 * Packs RGB channels into an integer color (`0xRRGGBB`).
 *
 * @param R - Red channel.
 * @param G - Green channel.
 * @param B - Blue channel.
 * @param validate - When `true`, returns `null` for channels outside `0..255` or non-integers.
 * @returns Integer color.
 */
export function rgb2int(R: number, G: number, B: number, validate: true): number | null;
export function rgb2int(R: number, G: number, B: number, validate?: boolean): number | null {
    if (
        validate &&
        (R < 0 || G < 0 || B < 0 || R > 255 || G > 255 || B > 255 || R % 1 !== 0 || G % 1 !== 0 || B % 1 !== 0)
    ) {
        return null;
    }

    return R << 16 | G << 8 & 0xFFFF | B;
}

/**
 * Converts RGB channels into HSL.
 *
 * @param r - Red channel (`0..255`).
 * @param g - Green channel (`0..255`).
 * @param b - Blue channel (`0..255`).
 * @returns `[hue (0..360), saturation (0..100), lightness (0..100)]`, rounded to integers.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(rgb2hsl(255, 0, 0), [0, 100, 50]);
 * ```
 */
export function rgb2hsl(r: number, g: number, b: number): ReadonlyTrinity<number> {
    const red = r / 255;
    const green = g / 255;
    const blue = b / 255;

    const min = Math.min(red, Math.min(green, blue));
    const max = Math.max(red, Math.max(green, blue));
    const delta = max - min;

    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (delta !== 0) {
        if (l < 0.5) {
            s = delta / (max + min);
        } else {
            s = delta / (2 - max - min);
        }

        const deltaR = (((max - red) / 6) + (delta / 2)) / delta;
        const deltaG = (((max - green) / 6) + (delta / 2)) / delta;
        const deltaB = (((max - blue) / 6) + (delta / 2)) / delta;

        if (red === max) {
            h = deltaB - deltaG;
        } else if (green === max) {
            h = (1 / 3) + deltaR - deltaB;
        } else if (blue === max) {
            h = (2 / 3) + deltaG - deltaR;
        }
        if (h < 0) {
            h += 1;
        }
        if (h > 1) {
            h -= 1;
        }
    }

    return [Math.round(360 * h), Math.round(s * 100), Math.round(l * 100)];
}

/**
 * Computes the average color of interleaved pixel data (e.g. `ImageData.data`).
 *
 * @param data - Interleaved channel values (`RGBA RGBA ...`).
 * @param colors - Number of channels per pixel (default `4`); with `3` channels the alpha is `255`.
 * @returns Average `[red, green, blue, alpha]`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(getAverageColorFromArrayData([0, 0, 0, 255, 255, 255, 255, 255]), [127.5, 127.5, 127.5, 255]);
 * assertEquals(getAverageColorFromArrayData([10, 20, 30, 30, 40, 50], 3), [20, 30, 40, 255]);
 * ```
 */
export function getAverageColorFromArrayData(
    data: ArrayLike<number>,
    colors = 4,
): [red: number, green: number, blue: number, alpha: number] {
    const pixels = Math.floor(data.length / colors);
    if (pixels === 0) {
        return [0, 0, 0, 0];
    }
    let r = 0;
    let g = 0;
    let b = 0;
    let a = 0;
    // the loop used to always step by 4 regardless of `colors`
    for (let i = 0; i < pixels * colors; i += colors) {
        r += data[i] || 0;
        g += data[i + 1] || 0;
        b += data[i + 2] || 0;
        if (colors >= 4) {
            a += data[i + 3] || 0;
        }
    }

    return [
        r / pixels,
        g / pixels,
        b / pixels,
        colors >= 4 ? a / pixels : 255,
    ];
}

/**
 * Converts HSL into RGB channels.
 *
 * @param h - Hue (`0..360`).
 * @param s - Saturation (`0..100`).
 * @param l - Lightness (`0..100`).
 * @returns `[red, green, blue]` rounded to integers in `0..255`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(hsl2rgb(0, 100, 50), [255, 0, 0]);
 * ```
 */
export function hsl2rgb(h: number, s: number, l: number): ReadonlyTrinity<number> {
    const hue = h / 360;
    const saturation = s / 100;
    const lightness = l / 100;
    let r;
    let g;
    let b;
    let tmp1;
    let tmp2;

    if (saturation === 0) {
        r = lightness * 255;
        g = lightness * 255;
        b = lightness * 255;
    } else {
        if (lightness < 0.5) {
            tmp2 = lightness * (1 + saturation);
        } else {
            tmp2 = (lightness + saturation) - (saturation * lightness);
        }

        tmp1 = 2 * lightness - tmp2;

        r = 255 * hue2rgb(tmp1, tmp2, hue + (1 / 3));
        g = 255 * hue2rgb(tmp1, tmp2, hue);
        b = 255 * hue2rgb(tmp1, tmp2, hue - (1 / 3));
    }

    return [Math.round(r), Math.round(g), Math.round(b)];
}

/**
 * Helper of {@link hsl2rgb} converting a hue offset into a single channel value.
 *
 * @param v1 - Lower bound computed from lightness/saturation.
 * @param v2 - Upper bound computed from lightness/saturation.
 * @param vH - Hue in `0..1` (wrapped into range).
 * @returns Channel value in `0..1`.
 */
export function hue2rgb(v1: number, v2: number, vH: number): number {
    if (vH < 0) {
        vH += 1;
    }
    if (vH > 1) {
        vH -= 1;
    }
    if ((6 * vH) < 1) {
        return (v1 + (v2 - v1) * 6 * vH);
    }
    if ((2 * vH) < 1) {
        return v2;
    }
    if ((3 * vH) < 2) {
        return (v1 + (v2 - v1) * (2 / 3 - vH) * 6);
    }

    return v1;
}

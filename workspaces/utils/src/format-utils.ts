/**
 * Formatting helpers for durations, byte sizes, relative dates and JSON.
 *
 * @module
 */

/**
 * Formats an elapsed time duration given in milliseconds into a human-readable string.
 * - For durations < 1s, it returns milliseconds with decimal precision.
 * - For durations ≥ 1s, it returns a breakdown like "1d 3h 15m 42s".
 *
 * Once a larger unit is present, all smaller units are printed (`"1d 0h 0m 0s"`).
 * Use {@link formatElapsedNew} with `{ includeZero: false }` to get compact output like `"1d"`.
 *
 * @param ms - The elapsed time in milliseconds.
 * @returns A human-readable string representing the duration.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(formatElapsed(1234), "1s");
 * assertEquals(formatElapsed(9654321), "2h 40m 54s");
 * ```
 */
export function formatElapsed(ms: number): string {
    if (ms < 1000) {
        return ms < 1 ? `${ms.toFixed(2)} ms` : ms < 10 ? `${ms.toFixed(1)} ms` : `${Math.round(ms)} ms`;
    }

    const sec = Math.floor(ms / 1000);
    const days = Math.floor(sec / 86400);
    const hours = Math.floor((sec % 86400) / 3600);
    const minutes = Math.floor((sec % 3600) / 60);
    const seconds = sec % 60;

    // One template literal per output shape instead of building and joining an array
    // (~5x faster, see format-utils.bench.ts).
    if (days) {
        return `${days}d ${hours}h ${minutes}m ${seconds}s`;
    }
    if (hours) {
        return `${hours}h ${minutes}m ${seconds}s`;
    }
    if (minutes) {
        return `${minutes}m ${seconds}s`;
    }

    return `${seconds}s`;
}

const INTERVALS = {
    year: { short: "y", ms: 365 * 24 * 60 * 60 * 1000 },
    month: { short: "mo", ms: 30 * 24 * 60 * 60 * 1000 },
    week: { short: "w", ms: 7 * 24 * 60 * 60 * 1000 },
    day: { short: "d", ms: 24 * 60 * 60 * 1000 },
    hour: { short: "h", ms: 60 * 60 * 1000 },
    minute: { short: "m", ms: 60 * 1000 },
    second: { short: "s", ms: 1000 },
} as const;

const INTERVAL_ENTRIES = Object.entries(INTERVALS).map(
    ([label, { short, ms }]) => ({ label, short, ms }),
);
const INTERVAL_MS: readonly number[] = INTERVAL_ENTRIES.map((entry) => entry.ms);
const INTERVAL_SHORT: readonly string[] = INTERVAL_ENTRIES.map((entry) => entry.short);
const INTERVAL_COUNT = INTERVAL_ENTRIES.length;

/**
 * Options for {@link formatElapsedNew}.
 */
export interface FormatElapsedOptions {
    /**
     * Number of decimal places for milliseconds.
     *
     * @default 2
     */
    msDecimals?: number;

    /**
     * Maximum number of units to display.
     *
     * @example
     * 1 → "2h"
     * 2 → "2h 5m"
     *
     * @default Infinity
     */
    maxUnits?: number;

    /**
     * Include zero-value units between non-zero ones.
     *
     * @example
     * true  → "1h 0m 5s"
     * false → "1h 5s"
     *
     * @default true
     */
    includeZero?: boolean;

    /**
     * Trim surrounding whitespace.
     *
     * The output never contains surrounding whitespace anymore, the option is kept for backwards compatibility.
     *
     * @default true
     */
    trim?: boolean;
}

/**
 * Formats a duration (in milliseconds) into a human-readable string.
 *
 * Uses millisecond precision for sub-second values and compact units for larger durations.
 *
 * @example
 * ```ts
 * formatElapsed(250);
 * // → "250 ms"
 * ```
 *
 * @example
 * ```ts
 * formatElapsed(1_234);
 * // → "1s"
 * ```
 *
 * @example
 * ```ts
 * formatElapsed(90_000);
 * // → "1m 30s"
 * ```
 *
 * @example
 * ```ts
 * formatElapsed(3_600_000 + 5_000);
 * // → "1h 0m 5s"
 * ```
 *
 * @param ms - Duration in milliseconds.
 * @param options - Formatting options.
 *
 * @returns Human-readable elapsed time string.
 */
export function formatElapsedNew(
    ms: number,
    options?: FormatElapsedOptions,
): string {
    // Reading options directly is cheaper than destructuring a default `{}` on every call.
    const msDecimals = options?.msDecimals ?? 2;
    const maxUnits = options?.maxUnits ?? Infinity;
    const includeZero = options?.includeZero ?? true;

    if (!Number.isFinite(ms)) {
        return String(ms);
    }

    const sign = ms < 0 ? "-" : "";
    let remaining = ms < 0 ? -ms : ms;

    // Sub-second formatting
    if (remaining < 1000) {
        let value: string;

        if (remaining < 1) {
            value = remaining.toFixed(msDecimals);
        } else if (remaining < 10) {
            value = remaining.toFixed(Math.min(msDecimals, 1));
        } else {
            value = Math.round(remaining).toString();
        }

        return `${sign}${value} ms`;
    }

    // String concatenation over parallel arrays instead of `parts.push` + `join`
    // (see format-utils.bench.ts).
    let result = "";
    let units = 0;

    for (let i = 0; i < INTERVAL_COUNT && units < maxUnits; i++) {
        const unitMs = INTERVAL_MS[i];
        const value = Math.floor(remaining / unitMs);
        remaining %= unitMs;

        if (value > 0 || (includeZero && units > 0)) {
            result += units === 0 ? `${value}${INTERVAL_SHORT[i]}` : ` ${value}${INTERVAL_SHORT[i]}`;
            units++;
        }
    }

    return sign + (result || "0s");
}

const LOG_1024 = Math.log(1024);
const FILE_SIZE_UNITS = ["B", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
const FILE_SIZE_UNITS_LONG = [
    "Bytes",
    "Kilobytes",
    "Megabytes",
    "Gigabytes",
    "Terabytes",
    "Petabytes",
    "Exabytes",
    "Zettabytes",
    "Yottabytes",
];
/**
 * Converts a byte size into a human-readable string with appropriate units.
 *
 * @param bytes - The size in bytes.
 * @param decimalsOrOptions - Number of decimal places (default `2`) or an options object
 *   with `decimals` and `long` (full unit names such as `"Kilobytes"`).
 * @returns A formatted string like "5.67 MB", "1.2 GB", etc.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(formatBytes(1024), "1 KB");
 * assertEquals(formatBytes(123456789), "117.74 MB");
 * assertEquals(formatBytes(1024 ** 4, { long: true }), "1 Terabytes");
 * ```
 */
export function formatBytes(
    bytes: number,
    decimalsOrOptions?:
        | number
        | {
            readonly decimals?: number;
            readonly long?: boolean;
        },
): string {
    const decimals = typeof decimalsOrOptions === "number" ? decimalsOrOptions : (decimalsOrOptions?.decimals ?? 2);
    const long = typeof decimalsOrOptions === "object" ? decimalsOrOptions.long : false;
    const sizes = long ? FILE_SIZE_UNITS_LONG : FILE_SIZE_UNITS;
    if (bytes === 0) {
        return `0 ${sizes[0]}`;
    }

    const exponent = Math.floor(Math.log(Math.abs(bytes)) / LOG_1024);
    // Clamp so sub-byte values and values above the largest unit still map to a valid unit.
    const i = exponent < 0 ? 0 : exponent >= sizes.length ? sizes.length - 1 : exponent;
    const size = parseFloat((bytes / Math.pow(1024, i)).toFixed(decimals));
    // Rounding may reach the next unit: 1048575 bytes are "1 MB", not "1024 KB".
    if (Math.abs(size) >= 1024 && i < sizes.length - 1) {
        return `${size / 1024} ${sizes[i + 1]}`;
    }

    return `${size} ${sizes[i]}`;
}

/**
 * Returns a human-readable relative time string for the given date or timestamp.
 * For example: "2 hours ago", "5 minutes ago", "Just now".
 *
 * Use {@link formatRelative } if you want full names, time in future, custom "now" time, or custom "just now" threshold
 *
 * @param input - A date input (Date object, ISO string, or timestamp).
 * @returns A formatted string indicating how long ago the date was.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(formatDateAgo(new Date(Date.now() - 90_000)), "1 minute ago");
 * ```
 */
export function formatDateAgo(input: number | string | Date): string {
    const now = Date.now();
    const then = new Date(input).getTime();

    if (isNaN(then)) {
        return String(input);
    }
    const diffMs = now - then;
    // Handle future dates (optional: adjust wording if needed)
    if (diffMs < 0) {
        return "Just now";
    }

    if (diffMs < 30_000) {
        return "Just now";
    }

    for (const { label, ms } of INTERVAL_ENTRIES) {
        if (diffMs >= ms) {
            const count = Math.floor(diffMs / ms);
            if (count > 0) {
                return `${count} ${label}${count > 1 ? "s" : ""} ago`;
            }
        }
    }

    return "Just now"; // fallback
}

/**
 * Formats a date/time value into a human-readable relative string (e.g. "2h ago", "in 5m").
 *
 * Converts absolute times to relative descriptions for the current moment or a custom reference time.
 * Supports past and future times, multiple input types (ISO string, timestamp, Date), and customizable
 * output format (short vs. long labels and custom suffixes/prefixes).
 *
 * @param iso - Date input (ISO 8601 string, millisecond timestamp, or Date object), or null/undefined.
 * @param options - Formatting options.
 *
 * @returns A human-readable relative time string, or `"—"` if input is invalid.
 *
 * @example
 * ```ts
 * import { formatRelative } from "./format-utils.ts";
 *
 * // Relative to current time: "2h ago"
 * formatRelative(new Date(Date.now() - 7_200_000));
 * // → "2h ago" (short format)
 *
 * // Future time: "in 1h"
 * formatRelative(new Date(Date.now() + 3_600_000));
 * // → "in 1h"
 *
 * // Just now for recent changes
 * formatRelative(Date.now() - 2_000);
 * // → "just now"
 * ```
 *
 * @example
 * ```ts
 * import { formatRelative } from "./format-utils.ts";
 *
 * // Long format with full words
 * formatRelative(new Date(Date.now() - 86_400_000), { short: false });
 * // → "1 day ago"
 *
 * // Custom reference time
 * const refTime = new Date("2026-05-06T12:00:00Z").getTime();
 * formatRelative("2026-05-06T10:00:00Z", { now: refTime });
 * // → "2h ago"
 * ```
 */
export function formatRelative(
    iso: string | number | Date | null | undefined,
    options: {
        now?: number; // override current time
        justNowThresholdMs?: number; // default: 5s
        suffixPast?: string; // default: "ago"
        prefixFuture?: string; // default: "in"
        short?: boolean; // short format (e.g. 5m vs 5 min)
    } = {},
): string {
    if (!iso) {
        return "—";
    }

    const {
        now = Date.now(),
        justNowThresholdMs = 5_000,
        suffixPast = "ago",
        prefixFuture = "in",
        short = true,
    } = options;

    const time = new Date(iso).getTime();
    if (Number.isNaN(time)) {
        return "—";
    }

    const diff = now - time;
    const abs = Math.abs(diff);

    const isPast = diff >= 0;

    if (abs < justNowThresholdMs) {
        return "just now";
    }

    for (const unit of INTERVAL_ENTRIES) {
        if (abs >= unit.ms) {
            const value = Math.floor(abs / unit.ms);

            if (short) {
                return isPast ? `${value}${unit.short} ${suffixPast}` : `${prefixFuture} ${value}${unit.short}`;
            }

            const plural = value === 1 ? "" : "s";
            const label = `${unit.label}${plural}`;

            return isPast ? `${value} ${label} ${suffixPast}` : `${prefixFuture} ${value} ${label}`;
        }
    }

    return "just now";
}

/**
 * Pretty-prints JSON with 2-space indentation.
 *
 * Strings are parsed first, so already serialized JSON is re-formatted.
 * Returns `String(value)` when parsing or serialization fails.
 *
 * @param value - JSON string or any serializable value.
 * @returns Formatted JSON.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(formatJson('{"a":1}'), '{\n  "a": 1\n}');
 * assertEquals(formatJson("not json"), "not json");
 * ```
 */
export function formatJson(value: unknown): string {
    try {
        return JSON.stringify(
            typeof value === "string" ? JSON.parse(value) : value,
            null,
            2,
        );
    } catch {
        return String(value);
    }
}

import { formatElapsed, formatElapsedNew, type FormatElapsedOptions } from "./format-utils.ts";

// ---------------------------------------------------------------------------
// Previous implementations kept as baselines
// ---------------------------------------------------------------------------

function formatElapsedOld(ms: number): string {
    if (ms < 1000) {
        return ms < 1 ? `${ms.toFixed(2)} ms` : ms < 10 ? `${ms.toFixed(1)} ms` : `${Math.round(ms)} ms`;
    }

    const sec = Math.floor(ms / 1000);
    const days = Math.floor(sec / 86400);
    const hours = Math.floor((sec % 86400) / 3600);
    const minutes = Math.floor((sec % 3600) / 60);
    const seconds = sec % 60;

    const parts: string[] = [];
    if (days) {
        parts.push(`${days}d`);
    }
    if (hours || parts.length) {
        parts.push(`${hours}h`);
    }
    if (minutes || parts.length) {
        parts.push(`${minutes}m`);
    }
    parts.push(`${seconds}s`);

    return parts.join(" ");
}

const INTERVAL_ENTRIES = [
    { short: "y", ms: 365 * 24 * 60 * 60 * 1000 },
    { short: "mo", ms: 30 * 24 * 60 * 60 * 1000 },
    { short: "w", ms: 7 * 24 * 60 * 60 * 1000 },
    { short: "d", ms: 24 * 60 * 60 * 1000 },
    { short: "h", ms: 60 * 60 * 1000 },
    { short: "m", ms: 60 * 1000 },
    { short: "s", ms: 1000 },
];

function formatElapsedNewOld(ms: number, options: FormatElapsedOptions = {}): string {
    const { msDecimals = 2, maxUnits = Infinity, includeZero = true, trim = true } = options;

    if (!Number.isFinite(ms)) {
        return String(ms);
    }

    const sign = ms < 0 ? "-" : "";
    let remaining = Math.abs(ms);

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

    const parts: string[] = [];
    for (const unit of INTERVAL_ENTRIES) {
        if (parts.length >= maxUnits) break;
        const value = Math.floor(remaining / unit.ms);
        remaining %= unit.ms;
        if (value > 0 || (includeZero && parts.length > 0)) {
            parts.push(`${value}${unit.short}`);
        }
    }

    let result = parts.join(" ");
    if (trim) {
        result = result.trim();
    }

    return sign + (result || "0s");
}

// ---------------------------------------------------------------------------
// Benchmarks
// ---------------------------------------------------------------------------

const elapsedSamples = [
    0.42, // sub-ms
    7.3, // single-digit ms
    850, // whole ms
    1_234, // ~1 s
    90_000, // 1m 30s
    3_661_000, // 1h 1m 1s
    90_061_000, // 1d + hours + minutes + seconds
];

Deno.bench("formatElapsed old", { group: "format-utils.formatElapsed", baseline: true }, () => {
    for (const ms of elapsedSamples) formatElapsedOld(ms);
});
Deno.bench("formatElapsed new", { group: "format-utils.formatElapsed" }, () => {
    for (const ms of elapsedSamples) formatElapsed(ms);
});

Deno.bench("formatElapsedNew old", { group: "format-utils.formatElapsedNew", baseline: true }, () => {
    for (const ms of elapsedSamples) formatElapsedNewOld(ms);
});
Deno.bench("formatElapsedNew new", { group: "format-utils.formatElapsedNew" }, () => {
    for (const ms of elapsedSamples) formatElapsedNew(ms);
});

Deno.bench(
    "formatElapsedNew old (options)",
    { group: "format-utils.formatElapsedNew(options)", baseline: true },
    () => {
        for (const ms of elapsedSamples) formatElapsedNewOld(ms, { maxUnits: 2, includeZero: false });
    },
);
Deno.bench("formatElapsedNew new (options)", { group: "format-utils.formatElapsedNew(options)" }, () => {
    for (const ms of elapsedSamples) formatElapsedNew(ms, { maxUnits: 2, includeZero: false });
});

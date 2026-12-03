import { escapeHtml } from "./escape-html.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

const HTML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
/** Previous implementation (from table-maker). */
function escapeHtmlOld(value: string): string {
    return value.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
}

// Typical table cells: mostly plain values, a few with special characters.
const values = Array.from({ length: 200 }, (_, i) => (i % 10 === 0 ? `Tom & Jerry <${i}>` : `Cell value ${i}`));

Deno.bench("escapeHtml old", { group: "escapeHtml", baseline: true }, () => {
    for (const value of values) sink = (sink + escapeHtmlOld(value).length) | 0;
});
Deno.bench("escapeHtml new", { group: "escapeHtml" }, () => {
    for (const value of values) sink = (sink + escapeHtml(value).length) | 0;
});

const HTML_ESCAPES: Readonly<Record<string, string>> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
};
const HTML_ESCAPE_PATTERN = /[&<>"']/g;
const HTML_ESCAPE_TEST = /[&<>"']/;

/**
 * Escapes `&`, `<`, `>`, `"` and `'` so the value can be inserted into HTML text or a quoted attribute.
 *
 * @param value - Raw text.
 * @returns Escaped text (the same string when nothing needs escaping).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(escapeHtml(`<a href="x">Tom & Jerry's</a>`), "&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;");
 * ```
 */
export function escapeHtml(value: string): string {
    // Most values contain nothing to escape, so a cheap test avoids the replace callback.
    return HTML_ESCAPE_TEST.test(value)
        ? value.replace(HTML_ESCAPE_PATTERN, (character) => HTML_ESCAPES[character])
        : value;
}

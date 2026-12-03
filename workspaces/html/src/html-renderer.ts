import { escapeHtml } from "./escape-html.ts";

/** Options of {@link renderPage}. */
export interface RenderPageOptions {
    /** Adds the Tailwind browser build and a few base styles (default `false`). */
    readonly includeTailwind?: boolean;
    /** Page title, HTML escaped (default `"Document"`). */
    readonly title?: string;
    /** Value of `<meta charset>` (default `"UTF-8"`). */
    readonly encoding?: string;
    /** Value of `<html lang>` (default `"en"`). */
    readonly language?: string;
}

const TAILWIND_HEAD = `
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
    <style type="text/tailwindcss">
        @theme {
            --color-clifford: #da373d;
        }
        @layer base {
            .google-map * {
                border-style: none;
            }
            a {
                @apply text-blue-600 hover:underline dark:text-blue-800;
            }
            tbody tr {
                @apply hover:bg-black/10
            }
        }
    </style>`;

/**
 * Wraps HTML content into a complete HTML5 document.
 *
 * @param bodyContent - Raw HTML inserted into `<body>` (not escaped).
 * @param options - See {@link RenderPageOptions}.
 * @returns The HTML document.
 *
 * @example
 * ```ts
 * import { assert } from "@std/assert";
 *
 * const page = renderPage("<h1>Hello</h1>", { title: "Tom & Jerry" });
 * assert(page.startsWith("<!DOCTYPE html>"));
 * assert(page.includes("<title>Tom &amp; Jerry</title>"));
 * assert(page.includes("<h1>Hello</h1>"));
 * ```
 */
export function renderPage(
    bodyContent: string,
    { includeTailwind = false, title = "Document", encoding = "UTF-8", language = "en" }: RenderPageOptions = {},
): string {
    return `<!DOCTYPE html>
<html lang="${escapeHtml(language)}">
<head>
    <meta charset="${escapeHtml(encoding)}">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>${includeTailwind ? TAILWIND_HEAD : ""}
</head>
<body>
    ${bodyContent}
</body>
</html>`;
}

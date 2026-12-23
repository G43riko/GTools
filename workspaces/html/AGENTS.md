# AGENTS.md: @g43/html

HTML as strings, for server-side pages. General rules: [root AGENTS.md](../../AGENTS.md).
[API index](../../documentation/api/html.md).

- `TableMaker<T>(config).render(rows)`: table from objects; types of the configuration are in `table-maker/`.
- `renderPage(content, options)`: complete document.
- `escapeHtml(text)`: escape **every** value from outside. (`escapeXml` in `svg` is a separate copy.)

## Traps

- Cell values are escaped; labels, class names and colors are not.
- The configuration offers more than is implemented: `selectable` and `onSelectionChange` are ignored, `onRowClick`,
  filters and sorting throw or cannot be set from outside. See [TODO.md](../../TODO.md#svg-canvas-html).
- A column without `label` has no header cell and shifts the others. Always give a label.

## Rules

- No DOM, no dependencies, no client-side JavaScript in the output.

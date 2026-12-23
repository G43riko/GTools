# AGENTS.md: @g43/svg

SVG created in a browser or as a string. General rules: [root AGENTS.md](../../AGENTS.md).
[API index](../../documentation/api/svg.md), [class diagram](../../documentation/package-internals.md#svg),
[rendering flow](../../documentation/data-flows.md#rendering).

- `SvgElementProxy.create(tag)` returns `DOMSvgElement` when `document` exists, otherwise `CustomSvgElement`.
- `Svg…ElementFactory`: builder of one element. `setFrom(object)` sets everything, `patchFrom(partial)` only what is
  given.
- `SvgHolder`: the root element with `defs` and `styles`.
- `PaintSvgDrawer`: `DrawingObject[]` → SVG.
- `SvgPieDiagram`: pie and donut chart.

## Traps

- `PaintSvgDrawer` throws for `TEXT` and `ELLIPSE`; opacity, shadow, line dash, rounded corners and fill images are
  ignored.
- `setFrom` without `strokeWidth` writes `NaN`.
- One factory is one element. Do not reuse a factory for the next object.
- Bounding boxes and text measuring return nothing useful without a DOM.
- `SvgBarDiagram` is a prototype with random data. Do not build on it.
- Identifiers of gradients and classes use global counters, so do not compare whole outputs of several tests.

See [TODO.md](../../TODO.md#svg-canvas-html).

## Rules

- Never call `document` directly, use `SvgElementProxy`; every feature must work in the string mode, which is what the
  tests check.
- Escape text by `escapeXml`.
- A new element: factory extending `SvgElementFactory` in `factories/`, export, registration in `PaintSvgDrawer`, tests.

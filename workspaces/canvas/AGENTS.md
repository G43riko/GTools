# AGENTS.md: @g43/canvas

Drawing on a canvas 2D context. General rules: [root AGENTS.md](../../AGENTS.md).
[API index](../../documentation/api/canvas.md).

| Class                | Use                                                                                           |
| :------------------- | :-------------------------------------------------------------------------------------------- |
| `CanvasDrawer`       | holds a context; an application drawing much                                                  |
| `StaticCanvasDrawer` | static methods, the context is the first argument; one-off drawing inside a library           |
| `DrawerUtils`        | paths (rounded, rotated, elliptic), `extractColor`, `extractSize`, silhouettes, circular text |
| `Drawer`             | interface of the common methods                                                               |

## Traps

- **Order of the last parameters differs:** `CanvasDrawer.strokeRect(…, color, width)`,
  `StaticCanvasDrawer.strokeRect(ctx, …, width, color)`, but `StaticCanvasDrawer.strokeRotatedRect(…, color, width)`.
- `CanvasDrawer.fillArc` takes a bounding box, `StaticCanvasDrawer.fillArc` a center and radius. For a center use
  `fillArcByCenterAndRadius`.
- `strokePath` without a color and a positive width draws nothing.
- Width 0 skips the stroke.
- The alpha of a `Color` object is lost (`hex` is used). Pass a string with alpha.
- `StaticCanvasDrawer.getCircularText` is deprecated in favour of `DrawerUtils`.

## Rules

- Colors are `ColorType`, sizes `SizeType`; resolve them by `DrawerUtils.extractColor` / `extractSize`.
- Do not create a canvas inside of a function without the possibility to pass one.
- Unit tests use a mock context that records calls. For a visual check add an example to `canvas-drawer-test.ts` and run
  `deno task run-tests`; pictures are written into `out/images/`.

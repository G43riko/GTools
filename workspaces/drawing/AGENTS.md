# AGENTS.md: @g43/drawing

Plain descriptions of shapes. Rendering is in `canvas` and `svg`. General rules: [root AGENTS.md](../../AGENTS.md).
[API index](../../documentation/api/drawing.md), [diagram](../../documentation/package-internals.md#drawing).

- `DrawingObject` with `type: DrawingObjectType`: `Rectangle`, `Circle`, `Ellipse`, `Text`, `Polygon2d`,
  `DrawerPolyline`.
- Capabilities, combined into the shapes: `PositionAble`, `SizeAble`, `PointAble`, `FillAble`, `StrokeAble`,
  `ShadowAble`.
- `Gradient` (`LinearGradient`, `RadialGradient`) with type guards.
- `Polygon2dFactory` creates polygons, `AdvancedPolygon2d` is a polygon with points relative to its bounds.

## Traps

- `Polygon2d` and `Circle` of `physics` are different types (classes with geometry).
- `position` and `size` are deprecated, use `x`, `y`, `width`, `height`. The interfaces still **require** both forms and
  all colors, opacities and arcs, so literals are written as `{ … } as Rectangle`, also in the tests.
- `Text.verticalAlign` uses `"middle"`, the general `VerticalAlign` in `types` `"center"`.
- Not everything described can be rendered: see the traps of [svg](../svg/AGENTS.md).

## Rules

- Data only, no canvas and no DOM.
- A new shape needs: a value in `DrawingObjectType`, an interface, a factory in `svg`, its registration in
  `PaintSvgDrawer`.
- Directory `gradiants` and file `sizeAble.ts` are existing typos; keep the imports as they are.

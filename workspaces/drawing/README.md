[![license](https://img.shields.io/github/license/mashape/apistatus.svg)](https://github.com/G43riko/GTools/blob/master/LICENSE)
[![JSR](https://jsr.io/badges/@g43/drawing)](https://jsr.io/@g43/drawing)
[![JSR Score](https://jsr.io/badges/@g43/drawing/score)](https://jsr.io/@g43/drawing)

# @g43/drawing

Plain, renderer independent descriptions of 2D shapes: what to draw, not how. Render them with
[`@g43/svg`](https://jsr.io/@g43/svg), or read them in your own renderer.

## Installation

```bash
deno add jsr:@g43/drawing
# or
npx jsr add @g43/drawing
```

## Features

- **Shapes**: `Rectangle`, `Circle`, `Ellipse`, `Text`, `Polygon2d` and `DrawerPolyline`, distinguished by `type`
  (`DrawingObjectType`).
- **Capabilities**: interfaces `FillAble`, `StrokeAble`, `ShadowAble`, `PositionAble`, `SizeAble`, `PointAble` to build
  own shapes.
- **Gradients**: `LinearGradient`, `RadialGradient` and their type guards.
- **Polygons**: `Polygon2dFactory` centers and normalizes points, `AdvancedPolygon2d` stores a polygon with its bounds.

## Usage

```typescript
import { type Circle, DrawingObjectType, Polygon2dFactory, type Rectangle } from "@g43/drawing";

// The interfaces require every property, renderers do not. Use `as` for the ones you leave out.
const background = {
    type: DrawingObjectType.RECTANGLE,
    x: 0,
    y: 0,
    width: 200,
    height: 100,
    fillColor: "#eeeeee",
} as Rectangle;

const circle = {
    type: DrawingObjectType.CIRCLE,
    x: 100,
    y: 50,
    radius: 40,
    strokeColor: "red",
    strokeWidth: 2,
} as Circle;

const triangle = new Polygon2dFactory([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 5, y: 10 }])
    .setCentered(true)
    .getPolygon2d();
```

## API Documentation

For detailed API documentation, see the [full documentation](https://g43riko.github.io/GTools/).

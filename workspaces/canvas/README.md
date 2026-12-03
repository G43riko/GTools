[![license](https://img.shields.io/github/license/mashape/apistatus.svg)](https://github.com/G43riko/GTools/blob/master/LICENSE)
[![JSR](https://jsr.io/badges/@g43/canvas)](https://jsr.io/@g43/canvas)
[![JSR Score](https://jsr.io/badges/@g43/canvas/score)](https://jsr.io/@g43/canvas)

# @g43/canvas

Helpers for drawing on an HTML `<canvas>` with a small, chainable API on top of `CanvasRenderingContext2D`.

## Installation

```bash
deno add jsr:@g43/canvas
# or
npx jsr add @g43/canvas
```

## Features

- **`CanvasDrawer`**: stateful wrapper around a 2D context (rectangles, rounded rectangles, arcs, rings, polygons,
  polylines, arrows, grids, rotated images and texts, aligned multi-line texts).
- **`StaticCanvasDrawer`**: the same primitives as stateless static functions taking the context as the first argument.
- **`DrawerUtils`**: low level path builders (`makePath`, `makeRoundedRect`, `makeRotatedRect`, `makeEllipse`), color
  conversion and image silhouettes.
- **`Drawer`** interface, so drawing code can be written once and pointed to other backends.

Colors can be CSS strings, `Color` instances from `@g43/tools` or canvas gradients. Passing a width of `0` to a stroke
method skips the stroke.

## Usage

```typescript
import { CanvasDrawer, StaticCanvasDrawer } from "@g43/canvas";

const drawer = CanvasDrawer.createFromSize(200, 100);
drawer.fillRect(0, 0, 200, 100, "white");
drawer.strokeArcByCenterAndRadius(100, 50, 40, "red", 2);
drawer.drawArrow(10, 90, 190, 10, "black", 2);
document.body.appendChild(drawer.context.canvas);

// stateless variant
StaticCanvasDrawer.fillRoundedRect(drawer.context, 20, 20, 60, 30, 8, "#3b82f6");
```

## API Documentation

For detailed API documentation, see the [full documentation](https://g43riko.github.io/GTools/).

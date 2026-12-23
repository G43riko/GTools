[![license](https://img.shields.io/github/license/mashape/apistatus.svg)](https://github.com/G43riko/GTools/blob/master/LICENSE)
[![JSR](https://jsr.io/badges/@g43/svg)](https://jsr.io/@g43/svg)
[![JSR Score](https://jsr.io/badges/@g43/svg/score)](https://jsr.io/@g43/svg)

# @g43/svg

SVG images and charts, created in a browser as DOM elements or anywhere else as a string.

## Installation

```bash
deno add jsr:@g43/svg
# or
npx jsr add @g43/svg
```

## Features

- **Element factories**: fluent builders of `rect`, `circle`, `path`, arc, polygon, `polyline` and `text`.
- **`SvgHolder`**: the root `<svg>` element with definitions and styles.
- **`PaintSvgDrawer`**: converts shapes of [`@g43/drawing`](https://jsr.io/@g43/drawing) (rectangle, circle, arc,
  polygon, polyline, path) to SVG.
- **Charts**: `SvgPieDiagram`, also with an inner radius.
- **`SvgElementProxy`**: the same element API with and without a DOM.

## Usage

```typescript
import { type Circle, DrawingObjectType, type Rectangle } from "@g43/drawing";
import { PaintSvgDrawer, SvgHolder, SvgRectElementFactory } from "@g43/svg";

// Element by element
const holder = SvgHolder.createNew({ x: 200, y: 100 });
holder.append(
    new SvgRectElementFactory()
        .setPosition({ x: 10, y: 10 })
        .setSize({ x: 180, y: 80 })
        .setFillColor("#3b82f6"),
);
console.log(holder.toString()); // <svg …><rect …

// From drawing objects
const rectangle = {
    type: DrawingObjectType.RECTANGLE,
    x: 0,
    y: 0,
    width: 200,
    height: 100,
    fillColor: "white",
    strokeColor: "black",
    strokeWidth: 1,
} as Rectangle;
const circle = { type: DrawingObjectType.CIRCLE, x: 100, y: 50, radius: 40, fillColor: "red" } as Circle;
const svg: string = new PaintSvgDrawer().getSvgStringForObjects(200, 100, [rectangle, circle]);
```

## API Documentation

For detailed API documentation, see the [full documentation](https://g43riko.github.io/GTools/).

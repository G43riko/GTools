# `@g43/canvas` API index

> Snapshot of every public export, generated from `deno doc workspaces/canvas/src/index.ts`. Run that command for the
> live truth (full JSDoc, parameters, examples). Rules and gotchas:
> [`workspaces/canvas/AGENTS.md`](../../workspaces/canvas/AGENTS.md).

## [`canvas-drawer.ts`](../../workspaces/canvas/src/canvas-drawer.ts)

### `class CanvasDrawer implements Drawer`

Stateful wrapper around a `CanvasRenderingContext2D` implementing the `Drawer` API.

- **Constructor**: `constructor(context: CanvasRenderingContext2D)`
- **Static**
  - `fromCanvas(canvas: HTMLCanvasElement, size?: ReadonlySimpleVector2): CanvasDrawer`
  - `createFromSize(size: number): CanvasDrawer` (+1)
- **Properties**: `context: CanvasRenderingContext2D`
- **Methods**
  - `fillPath(points: readonly ReadonlySimpleVector2[], color?: ColorType): void`
  - `fillPathWithOffset(points: readonly ReadonlySimpleVector2[], color?: ColorType, offset?: ReadonlySimpleVector2): void`
  - `drawPathWithOffsetAndMultiplier(points: readonly ReadonlySimpleVector2[], fillColor?: ColorType, strokeColor?: ColorType, offset?: ReadonlySimpleVector2, multiplier?: number, strokeWidth?...`
  - `strokePathWithOffset(points: readonly ReadonlySimpleVector2[], color?: ColorType, offset?: ReadonlySimpleVector2, width, close: boolean): void`
  - `strokePath(points: readonly ReadonlySimpleVector2[], color?: ColorType, width, close: boolean): void`
  - `drawRotatedImage(image: CanvasImageSource, x: number, y: number, w: number, h: number, rotation: number): void`
  - `drawClippedImage(image: CanvasImageSource, clipPath: readonly ReadonlySimpleVector2[], x: number, y: number, w?: number, h?: number): void`
  - `drawImage(image: CanvasImageSource, x: number, y: number, w?: number, h?: number): void`
  - `startDrawingLine(x: number, y: number): void`
  - `addPointToLine(x: number, y: number, stroke: boolean): void`
  - `drawStaticTextWithinGrid(texts: readonly string[], x: number | "left" | "right", y: number | "top" | "bottom", width?: number, height?: number, {padding, font, fontSize, fontColor, horizo...`
  - `drawTextSimple(text: string, x: number, y: number, textOptions: Omit<TextOptionsInterface, "horizontalAlign" | "verticalAlign">): void`
  - `drawSimpleTexts(texts: readonly string[], x: number, y: number, textOptions: Omit<TextOptionsInterface, "horizontalAlign" | "verticalAlign">): void`
  - `drawTexts(texts: readonly string[], x: number, y: number, w: number, h: number, textOptions: Omit<TextOptionsInterface, "rotation">): void`
  - `drawText(text: string, x: number, y: number, w: number, h: number, textOptions: TextOptionsInterface): void`
  - `fillText(text: string, x: number, y: number, maxWidth?: number): void`
  - `fillVerticalText(text: string, x: number, y: number, maxWidth?: number): void`
  - `fillRoundedRect(x: number, y: number, w: number, h: number, round: RoundData, color?: ColorType): void`
  - `strokeRoundedRect(x: number, y: number, w: number, h: number, round: RoundData, color?: ColorType, width?: number): void`
  - `fillRectangles(data: [number, number, number, number][], color?: ColorType): void`
  - `fillRect(x: number, y: number, w: number, h: number, color?: ColorType): this`
  - `fillRectWithHole(x: number, y: number, outerWidth: number, outerHeight: number, innerX: number, innerY: number, innerWidth: number, innerHeight: number, fillColor: ColorType): void`
  - `strokeRectangles(data: [number, number, number, number][], color?: ColorType, width?: number): void`
  - `strokeRectVec(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2, color?: ColorType, width?: number): void`
  - `strokeRect(x: number, y: number, w: number, h: number, color?: ColorType, width?: number): void`
  - `fillRotatedRect(x: number, y: number, w: number, h: number, angle: number, color?: ColorType): void`
  - `strokeRotatedRect(x: number, y: number, w: number, h: number, angle: number, color?: ColorType, width?: number): void`
  - `strokeArcByCenterAndRadius(cx: number, cy: number, radius: number, color?: ColorType, width?: number): void`
  - `strokeArcByCenter(cx: number, cy: number, w: number, h: number, color?: ColorType, width?: number): void`
  - `fillArcByCenterAndRadius(cx: number, cy: number, radius: number, color?: ColorType, innerRadius?: number): void`
  - `fillArcByCenter(cx: number, cy: number, w: number, h: number, color?: ColorType, innerRadius?: number): void`
  - `fillArc(x: number, y: number, w: number, h: number, color?: ColorType, innerRadius?: number): void`
  - `fillRotatedArc(x: number, y: number, w: number, h: number, angle: number, color?: ColorType, innerRadius?: number): void`
  - `strokeArc(x: number, y: number, w: number, h: number, color?: ColorType, width?: number): void`
  - `strokeRotatedArc(x: number, y: number, w: number, h: number, angle: number, color?: ColorType, width?: number): void`
  - `fillPolygon(points: readonly ReadonlyPair<number>[], color?: ColorType): void`
  - `fillDots(points: readonly ReadonlyPair<number>[], color: ColorType, radius: number): this`
  - `strokeLine(points: readonly ReadonlySimpleVector2[], color?: ColorType, width?: number): this`
  - `strokePolyline(points: readonly ReadonlyPair<number>[], color?: ColorType, width?: number): this`
  - `strokePolygon(points: readonly ReadonlyPair<number>[], color?: ColorType, width?: number): void`
  - `drawArrow(x1: number, y1: number, x2: number, y2: number, color?: ColorType, width?: number, arrowWidth: number, arrowLength: number): void`
  - `drawLine(x1: number, y1: number, x2: number, y2: number, color?: ColorType, width?: number): void`
  - `strokeGrid(blocks: ReadonlySimpleVector2, blockSize: SizeType, color?: ColorType, width?: number, offset?: ReadonlySimpleVector2): void`
  - `drawCross(x: number, y: number, w: number, h: number, color?: ColorType, width?: number): this`
  - `drawFullCanvasGrid(startX: number, startY: number, offset: number, rows: number, columns: number): void`
  - `fullCanvasGrid(startX: number, startY: number, offset: number, rows: number, columns: number): void`
  - `horizontalLines(startY: number, offsetY: number, steps: number, startX: number, endX): void`
  - `horizontalLine(y: number, startX: number, endX): void`
  - `verticalLines(startX: number, offsetX: number, steps: number, startY: number, endY): void`
  - `verticalLine(x: number, startY: number, endY): void`
  - `show(format: string): void`
  - `clear(resetTransform: boolean, color: string | undefined): void`
  - `toUrl(format: string): string`
  - `drawInOffsetTransform(x: number, y: number, callback: (drawer: CanvasDrawer) => unknown): void`
  - `drawInClearTransform(callback: (drawer: CanvasDrawer) => unknown): void`

## [`canvas-shape-utils.ts`](../../workspaces/canvas/src/canvas-shape-utils.ts)

- `renderAdvancedPolygonAtPosition(polygon: AdvancedPolygon2d, ctx: CanvasRenderingContext2D, min: ReadonlySimpleVector2): void`:
  Draws a polygon translated so that `min` is at the origin of the context.

## [`drawer-utils.ts`](../../workspaces/canvas/src/drawer-utils.ts)

- `type ColorType = string | Color | CanvasGradient`: CSS color string, `Color` or a canvas gradient.
- `type SizeType = ReadonlySimpleVector2 | number`: Size as a vector or a single number used for both dimensions.

### `class DrawerUtils`

Low level path and style helpers shared by the canvas drawers.

- **Static**
  - `PI2: number`
  - `PI05: number`
  - `extractSize(size: SizeType): [number, number]`
  - `extractColor(color: CanvasGradient): CanvasGradient` (+2)
  - `createSilhouetteFrom(image: HTMLImageElement, size: number, color?: ColorType): HTMLCanvasElement`
  - `makePathFromNumbers(context: CanvasRenderingContext2D, points: readonly ReadonlyPair<number>[]): void`
  - `getCircularText(context: CanvasRenderingContext2D, texts: string, diameter: number, startAngle: number, textInside: boolean, inwardFacing: boolean, fName: string, fSize: string, centerX: ...`
  - `makeRotatedRect(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, angle: number): void`
  - `makeEllipse(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, angle: number): void`
  - `makeRoundedRect(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: RoundData): void`
  - `makePath(context: CanvasRenderingContext2D, points: readonly ReadonlySimpleVector2[], offset?: ReadonlySimpleVector2, multiplier?: number): void`

## [`drawer.ts`](../../workspaces/canvas/src/drawer.ts)

### `interface Drawer`

Rendering backend independent 2D drawing API (implemented by `CanvasDrawer`).

- **Methods**
  - `fillArc(x: number, y: number, w: number, h: number, color?: string): void`
  - `strokeArc(x: number, y: number, w: number, h: number, color?: string, width?: number): void`
  - `fillRect(x: number, y: number, w: number, h: number, color?: string): void`
  - `strokeRect(x: number, y: number, w: number, h: number, color?: string, width?: number): void`
  - `fillRoundedRect(x: number, y: number, w: number, h: number, round: RoundData, color?: string): void`
  - `strokeRoundedRect(x: number, y: number, w: number, h: number, round: RoundData, color?: string, width?: number): void`
  - `drawImage(image: CanvasImageSource, x: number, y: number, w?: number, h?: number): void`
  - `drawClippedImage(image: CanvasImageSource, clipPath: readonly SimpleVector2[], x: number, y: number, w?: number, h?: number): void`
  - `strokePath(points: SimpleVector2[], color?: string, width?: number, close?: boolean): void`
  - `fillPath(points: SimpleVector2[], color?: string, close?: boolean): void`
  - `drawLine(x1: number, y1: number, x2: number, y2: number, color?: string, width?: number): void`
  - `drawText(text: string, x: number, y: number, w: number, h: number, textOptions: TextOptionsInterface): void`
  - `clear(resetTransform?: boolean): void`
  - `startDrawingLine(x: number, y: number): void`
  - `addPointToLine(x: number, y: number, stroke?: boolean): void`

## [`static-canvas-drawer.ts`](../../workspaces/canvas/src/static-canvas-drawer.ts)

### `interface Transform2D`

Uniform scale + offset transformation (e.g. of a zoomable / pannable viewport).

- **Properties**: `avgScale: number`, `offset: { readonly x: number; readonly y: number; }`

### `class StaticCanvasDrawer`

Stateless drawing helpers operating directly on a `CanvasRenderingContext2D`.

- **Static**
  - `fillArc(context: CanvasRenderingContext2D, centerX: number, centerY: number, radius: number, fillColor?: ColorType): void`
  - `fillRotatedText(context: CanvasRenderingContext2D, text: string, x: number, y: number, angle?: number, maxWidth?: number): void`
  - `getCircularText(context: CanvasRenderingContext2D, texts: string, diameter: number, startAngle: number, textInside: boolean, inwardFacing: boolean, fName: string, fSize: string, centerX: ...`
    (deprecated)
  - `strokeArc(context: CanvasRenderingContext2D, centerX: number, centerY: number, radius: number, strokeWidth?: number, strokeColor?: ColorType): void`
  - `drawArrow(context: CanvasRenderingContext2D, fromX: number, fromY: number, toX: number, toY: number, r: number, options: { drawLineWidth?: number; arrowColor?: string; toPositionIsTop?: b...`
  - `strokeRect(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, strokeWidth?: number, strokeColor?: ColorType): void`
  - `fillRotatedRect(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, angle: number, color?: ColorType): void`
  - `strokeRotatedRect(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, angle: number, color?: ColorType, width?: number): void`
  - `fillRect(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fillColor?: ColorType): void`
  - `fillRoundedRect(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, round: RoundData, color?: ColorType): void`
  - `strokeRoundedRect(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, round: RoundData, width?: number, color?: ColorType): void`
  - `drawRotatedImage(context: CanvasRenderingContext2D, image: CanvasImageSource, x: number, y: number, w: number, h: number, rotation: number): void`
  - `drawLine(context: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, width?: number, color?: ColorType): void`
  - `clear(context: CanvasRenderingContext2D, resetTransformOrTransform: boolean | Transform2D, color: string | undefined): void`

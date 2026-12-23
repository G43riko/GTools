# `@g43/drawing` API index

> Snapshot of every public export, generated from `deno doc workspaces/drawing/src/index.ts`. Run that command for the
> live truth (full JSDoc, parameters, examples). Rules and gotchas:
> [`workspaces/drawing/AGENTS.md`](../../workspaces/drawing/AGENTS.md).

## [`drawing-object-type.ts`](../../workspaces/drawing/src/drawing-object-type.ts)

- `const DrawingObjectType: { RECTANGLE: string; TEXT: string; ARC: string; CIRCLE: string; ELLIPSE: string; POLYLINE: string; POLYGON: string; PATH: string; }`:
  Discriminator values of drawing objects.
- `type DrawingObjectType = (typeof DrawingObjectType)[keyof typeof DrawingObjectType]`: Discriminator values of drawing
  objects.

## [`drawing-object.ts`](../../workspaces/drawing/src/drawing-object.ts)

### `interface DrawingObject`

Base of all drawing objects.

- **Properties**: `type: DrawingObjectType`

## [`gradiants/gradient.ts`](../../workspaces/drawing/src/gradiants/gradient.ts)

- `const Gradient: { isGradient: (object: unknown) => object is Gradient; }`: Gradient helpers.

### `interface Gradient`

Color stops shared by all gradients.

- **Properties**: `steps: { value: string; color: string | Color; }[]`

## [`gradiants/linear-gradient.ts`](../../workspaces/drawing/src/gradiants/linear-gradient.ts)

- `const LinearGradient: { isLinearGradient: (object: Gradient) => object is LinearGradient; }`: Linear gradient
  helpers.

### `interface LinearGradient extends Gradient`

Gradient along the line from `startPoint` to `endPoint` (in percents of the shape bounding box).

- **Properties**: `startPoint: ReadonlySimpleVector2`, `endPoint: ReadonlySimpleVector2`

## [`gradiants/radial-gradient.ts`](../../workspaces/drawing/src/gradiants/radial-gradient.ts)

- `const RadialGradient: { isRadialGradient: (object: Gradient) => object is RadialGradient; }`: Radial gradient
  helpers.

### `interface RadialGradient extends Gradient`

Gradient between the start circle (focal point) and the end circle (in percents of the shape bounding box), like
`CanvasRenderingContext2D.createRadialGradient`.

- **Properties**: `startCenter: ReadonlySimpleVector2`, `startRadius: number`, `endCenter: ReadonlySimpleVector2`,
  `endRadius: number`

## [`interfaces/fillable.ts`](../../workspaces/drawing/src/interfaces/fillable.ts)

### `interface FillAble`

Object with a fill.

- **Properties**: `fillColor: Color | string | Gradient`, `fillOpacity: number`, `fillImage?: HTMLImageElement`

## [`interfaces/pointable.ts`](../../workspaces/drawing/src/interfaces/pointable.ts)

### `interface PointAble`

Object defined by a list of points.

- **Properties**: `points: readonly (ReadonlySimpleVector2 | [number, number])[]`

## [`interfaces/positionable.ts`](../../workspaces/drawing/src/interfaces/positionable.ts)

- `const PositionAble: { extractPosition(positionAble: Partial<PositionAble>): ReadonlySimpleVector2; }`: Object with a
  position, given either as `position` or as `x` and `y`.

### `interface PositionAble`

Object with a position, given either as `position` or as `x` and `y`.

- **Properties**: `position: ReadonlySimpleVector2` (deprecated), `x: number`, `y: number`

## [`interfaces/shadowable.ts`](../../workspaces/drawing/src/interfaces/shadowable.ts)

### `interface ShadowAble`

Object with an optional shadow.

- **Properties**: `shadowOptions?: ShadowOptions`

## [`interfaces/sizeAble.ts`](../../workspaces/drawing/src/interfaces/sizeAble.ts)

- `const SizeAble: { extractSize(sizeable: Partial<SizeAble>): ReadonlySimpleVector2; }`: Object with a size, given
  either as `size` or as `width` and `height`.

### `interface SizeAble`

Object with a size, given either as `size` or as `width` and `height`.

- **Properties**: `size: ReadonlySimpleVector2` (deprecated), `width: number`, `height: number`

## [`interfaces/strokeable.ts`](../../workspaces/drawing/src/interfaces/strokeable.ts)

### `interface StrokeAble`

Object with an outline.

- **Properties**: `strokeColor: string | Color`, `strokeWidth: number`, `strokeOpacity: number`, `lineDash?: number[]`,
  `lineCap?: CanvasLineCap`, `joinType?: CanvasLineJoin`

## [`shapes/advanced-polygon-2d.ts`](../../workspaces/drawing/src/shapes/advanced-polygon-2d.ts)

### `class AdvancedPolygon2d implements Polygon2d`

Polygon with fill, stroke and bounding box helpers.

- **Constructor**: `constructor(points: readonly ReadonlySimpleVector2[])`
- **Properties**: `type: typeof DrawingObjectType.POLYGON`, `fillColor: Color`, `fillOpacity: number`,
  `strokeColor: Color`, `strokeOpacity: number`, `strokeWidth: number`, `shadowOptions?: ShadowOptions`,
  `points: readonly ReadonlySimpleVector2[]`
- **Methods**
  - `getMin(): ReadonlySimpleVector2`
  - `getMax(): ReadonlySimpleVector2`
  - `clone(): AdvancedPolygon2d`

## [`shapes/circle.ts`](../../workspaces/drawing/src/shapes/circle.ts)

### `interface Circle extends DrawingObject, PositionAble, FillAble, StrokeAble`

Circle given by its center position and radius.

- **Properties**: `radius: number`, `innerRadius: number`, `startAngle: number`, `endAngle: number`

## [`shapes/drawer-polyline.ts`](../../workspaces/drawing/src/shapes/drawer-polyline.ts)

### `interface DrawerPolyline extends DrawingObject, PointAble, StrokeAble, ShadowAble`

Open polyline.

## [`shapes/ellipse.ts`](../../workspaces/drawing/src/shapes/ellipse.ts)

- `type Ellipse = AbstractEllipse & PositionAble`: Ellipse (arc) inscribed into the box given by position and size.

### `interface AbstractEllipse extends DrawingObject, SizeAble, FillAble, StrokeAble, ShadowAble`

Ellipse properties without the position.

- **Properties**: `rotation: number`, `innerWidth: number`, `innerHeight: number`, `startAngle: number`,
  `endAngle: number`

## [`shapes/polygon-2d-factory.ts`](../../workspaces/drawing/src/shapes/polygon-2d-factory.ts)

### `interface Polygon2dFactoryParams`

Transformation flags of `Polygon2dFactory`.

- **Properties**: `normalized?: boolean`, `centered?: boolean`

### `class Polygon2dFactory`

Builds polygons from points, optionally centering and/or normalizing them.

- **Constructor**: `constructor(points: readonly ReadonlySimpleVector2[], params: Polygon2dFactoryParams)`
- **Methods**
  - `setCentered(centered: boolean): this`
  - `setNormalized(normalized: boolean): this`
  - `setPoints(points: readonly ReadonlySimpleVector2[]): this`
  - `getPolygon2d(): Polygon2d`
  - `getAdvancedPolygon2d(): AdvancedPolygon2d`

## [`shapes/polygon-2d.ts`](../../workspaces/drawing/src/shapes/polygon-2d.ts)

### `interface Polygon2d extends DrawingObject, PointAble, ShadowAble, FillAble, StrokeAble`

Closed polygon.

## [`shapes/rectangle.ts`](../../workspaces/drawing/src/shapes/rectangle.ts)

- `type Rectangle = PositionAble & AbstractRectangle`: Axis aligned rectangle.

### `interface AbstractRectangle extends DrawingObject, SizeAble, FillAble, StrokeAble, ShadowAble`

Rectangle properties without the position.

- **Properties**:
  `roundedCorners: number | [number, number, number, number] | { tr: number; tl: number; br: number; bl: number; }`

## [`shapes/text.ts`](../../workspaces/drawing/src/shapes/text.ts)

### `interface Text extends DrawingObject, PositionAble, ShadowAble, FillAble, StrokeAble`

Text drawn at a position.

- **Properties**: `text: string`, `verticalAlign: "top" | "middle" | "bottom"`,
  `horizontalAlign: "left" | "center" | "right"`, `font: string`,
  `weight: "normal" | "bold" | "bolder" | "lighter" | number`, `fontSize: number | string`

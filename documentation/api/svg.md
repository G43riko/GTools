# `@g43/svg` API index

> Snapshot of every public export, generated from `deno doc workspaces/svg/src/index.ts`. Run that command for the live
> truth (full JSDoc, parameters, examples). Rules and gotchas:
> [`workspaces/svg/AGENTS.md`](../../workspaces/svg/AGENTS.md).

## [`diagrams/svg-bar-diagram.ts`](../../workspaces/svg/src/diagrams/svg-bar-diagram.ts)

- `type DiagramProvider<PropType, DataType> = PropType | ((data: DataType, index: number) => PropType)`: Constant value
  or a function of the data item.
- `type DiagramColorProvider<DataType> = DiagramProvider<string | Color, DataType>`: Color or a color provider.
- `type DiagramNumberProvider<DataType> = DiagramProvider<number, DataType>`: Number or a number provider.

### `interface SvgBarDiagramOptions<DataType = unknown>`

Options of `SvgBarDiagram`.

- **Properties**: `grid: { color: string | Color; width: number; x: boolean; y: boolean; }`,
  `axis: { color: string | Color; width: number; x: boolean; y: boolean; }`, `width: number`, `height: number`,
  `gap?: number`, `verticalPadding?: number`, `maxColumnWidth?: number`, `maxColumns?: number`,
  `column: { fillColor: DiagramColorProvider<DataType>; strokeColor: DiagramColorProvider<DataType>; strokeWidth: DiagramNumberProvider<DataType>; }`,
  `fillColor: string | Color`

### `class SvgBarDiagram<T = unknown> extends SvgDiagram`

Bar chart rendered as SVG.

- **Constructor**: `constructor(position: SimpleVector2)`
- **Properties**: `position: SimpleVector2`
- **Methods**
  - `getWrapperProxy(): SvgElementProxy`
  - `getPropertyFor(provider: DiagramProvider<S, T>, item: T, index: number): S`
  - `getBackgroundRect(): SvgElementProxy`

## [`diagrams/svg-diagram.ts`](../../workspaces/svg/src/diagrams/svg-diagram.ts)

### `abstract class SvgDiagram`

Base of SVG diagrams holding the common stroke settings.

- **Properties**: `strokeColor: string | Color | undefined`, `strokeWidth: number | undefined`
- **Methods**
  - `setStrokeColor(color?: string | Color): this`
  - `setStrokeWidth(width?: number): this`

## [`diagrams/svg-pie-diagram.ts`](../../workspaces/svg/src/diagrams/svg-pie-diagram.ts)

### `class SvgPieDiagram extends SvgDiagram`

Pie (or donut, with an inner radius) chart rendered into an SVG `<g>` element.

- **Constructor**:
  `constructor(data: (number | { value: number; label: string; color?: Color | string; })[], center: SimpleVector2, outerRadius: number, innerRadius: number, padAngle: number)`
- **Properties**: `data: (number | { value: number; label: string; color?: Color | string; })[]`,
  `center: SimpleVector2`, `outerRadius: number`, `innerRadius: number`, `padAngle: number`
- **Methods**
  - `getWrapperProxy(): SvgElementProxy`

## [`factories/svg-arc-element-factory.ts`](../../workspaces/svg/src/factories/svg-arc-element-factory.ts)

### `class SvgArcElementFactory extends SvgPathElementFactory`

Builder of circular arcs, pie slices and rings (rendered as an SVG `<path>`).

- **Static**
  - `fromEllipse(ellipse: Ellipse, factory: SvgArcElementFactory): SvgArcElementFactory`
- **Properties**: `type: typeof DrawingObjectType.ARC`, `startAngle: number`, `endAngle: number`, `innerRadius: number`,
  `outerRadius: number`, `cx: number`, `cy: number`
- **Methods**
  - `patchFrom(ellipse: Partial<Ellipse>): this`
  - `setFrom(ellipse: Ellipse): this`
  - `setCenter(center: ReadonlySimpleVector2): this` (+1)
  - `setStartAngle(r: number): this`
  - `setEndAngle(r: number): this`
  - `setInnerRadius(r: number): this`
  - `setOuterRadius(r: number): this`
  - `setRadius(r: number): this`
  - `setCx(x: number): this`
  - `setCy(y: number): this`
  - `isFullArc(): boolean`

## [`factories/svg-circle-element-factory.ts`](../../workspaces/svg/src/factories/svg-circle-element-factory.ts)

### `class SvgCircleElementFactory extends SvgElementFactory`

Builds `<circle>` elements.

- **Constructor**: `constructor()`
- **Static**
  - `fromCircle(circle: Circle, factory: SvgCircleElementFactory): SvgCircleElementFactory`
- **Properties**: `type: typeof DrawingObjectType.CIRCLE`, `fillColor: string | Color`, `strokeColor: string | Color`,
  `strokeWidth: number`, `radius: number`, `cx: number`, `cy: number`, `pathLength: number`
- **Methods**
  - `setFrom(circle: Circle): this`
  - `patchFrom(circle: Partial<Circle>): this`
  - `setFillColor(color?: string | Color): this`
  - `setStrokeColor(color?: string | Color): this`
  - `setStrokeWidth(width?: number): this`
  - `setCenter(center: ReadonlySimpleVector2): this` (+1)
  - `setRadius(r: number): this`
  - `setCx(x: number): this`
  - `setCy(y: number): this`
  - `setPathLength(pathLength: number): this`

## [`factories/svg-element-factory.ts`](../../workspaces/svg/src/factories/svg-element-factory.ts)

### `abstract class SvgElementFactory`

Base class of the SVG element builders.

- **Properties**: `type: DrawingObjectType`, `id: string`, `classList: DOMTokenList`, `elementName: string`,
  `element: SvgElementProxy`
- **Methods**
  - `getSvgString(): string`
  - `addClassName(className: string): this`
  - `setFrom(object: DrawingObject): this`
  - `patchFrom(object: Partial<DrawingObject>): this`
  - `setTransformSingle(rot: number, originX: number, originY: number, posX: number, posY: number, scaleX: number, scaleY: number): this`
  - `setTransform(position: ReadonlySimpleVector2, rotation: number, scale: ReadonlySimpleVector2): this`
  - `setStyles(styles: string): this`
  - `setHoverStyles(hoverAble: string): this`
  - `getDefsString(): string`
  - `getStyleString(): string`

## [`factories/svg-gradient-factory.ts`](../../workspaces/svg/src/factories/svg-gradient-factory.ts)

### `class SvgGradientFactory`

Converts drawing gradients into SVG gradient definitions.

- **Static**
  - `createGradient(gradient: Gradient): [string, string]`

## [`factories/svg-path-element-factory.ts`](../../workspaces/svg/src/factories/svg-path-element-factory.ts)

### `class SvgPathElementFactory extends SvgElementFactory`

Builder of SVG `<path>` elements (fill, stroke and path length; subclasses set the path data).

- **Constructor**: `constructor()`
- **Properties**: `type: DrawingObjectType`, `fillColor: string | Color | Gradient`, `strokeColor: string | Color`,
  `strokeWidth: number`, `pathLength: number`
- **Methods**
  - `setFillColor(color: string | Color | Gradient): this`
  - `setStrokeColor(color?: string | Color): this`
  - `setStrokeWidth(width?: number): this`
  - `setPathLength(pathLength: number): this`

## [`factories/svg-polygon-element-factory.ts`](../../workspaces/svg/src/factories/svg-polygon-element-factory.ts)

### `class SvgPolygonElementFactory extends SvgPathElementFactory`

Builder of closed polygons (rendered as an SVG `<path>` ending with `Z`).

- **Static**
  - `fromPolygon(polygon: Polygon2d, factory: SvgPolygonElementFactory): SvgPolygonElementFactory`
  - `getPathFromPoints(points: readonly ReadonlySimpleVector2[]): string`
- **Properties**: `type: typeof DrawingObjectType.POLYGON`
- **Methods**
  - `setFrom(polygon: Polygon2d): this`
  - `setPoints(points: readonly (ReadonlySimpleVector2 | [number, number])[]): this`
  - `addPoints(...points: (ReadonlySimpleVector2 | [number, number])[]): this`

## [`factories/svg-polyline-element-factory.ts`](../../workspaces/svg/src/factories/svg-polyline-element-factory.ts)

### `class SvgPolylineElementFactory extends SvgElementFactory`

Builder of open polylines (rendered as an unfilled SVG `<path>`).

- **Constructor**: `constructor()`
- **Static**
  - `fromPoints(points: readonly (ReadonlySimpleVector2 | [number, number])[]): SvgPolylineElementFactory`
  - `getPathFromPoints(points: readonly ReadonlySimpleVector2[]): string`
- **Properties**: `type: typeof DrawingObjectType.POLYLINE`, `strokeColor: string | Color`, `strokeWidth: number`,
  `pathLength: number`
- **Methods**
  - `setStrokeColor(color: string | Color): this`
  - `setStrokeWidth(width: number): this`
  - `setPathLength(pathLength: number): this`
  - `setFrom(polygon: DrawerPolyline): this`
  - `setPoints(points: readonly (ReadonlySimpleVector2 | [number, number])[]): this`
  - `addPoints(...points: (ReadonlySimpleVector2 | [number, number])[]): this`

## [`factories/svg-rect-element-factory.ts`](../../workspaces/svg/src/factories/svg-rect-element-factory.ts)

### `class SvgRectElementFactory extends SvgElementFactory`

Builds `<rect>` elements.

- **Constructor**: `constructor()`
- **Static**
  - `fromRectangle(rectangle: Rectangle, factory: SvgRectElementFactory): SvgRectElementFactory`
- **Properties**: `type: typeof DrawingObjectType.RECTANGLE`, `fillColor: string | Color | Gradient`,
  `strokeColor: string | Color`, `strokeWidth: number`, `width: number`, `height: number`, `x: number`, `y: number`,
  `rx: number`, `ry: number`, `pathLength: number`
- **Methods**
  - `patchFrom(rectangle: Partial<Rectangle>): this`
  - `setFrom(rectangle: Rectangle): this`
  - `setFillColor(color: string | Color | Gradient): this`
  - `setStrokeColor(color?: string | Color): this`
  - `setStrokeWidth(width?: number): this`
  - `setSize(size: ReadonlySimpleVector2): this` (+1)
  - `setPosition(position: ReadonlySimpleVector2): this` (+1)
  - `setWidth(x: number): this`
  - `setHeight(y: number): this`
  - `setX(x: number): this`
  - `setY(y: number): this`
  - `setRx(x: number): this`
  - `setRound(round: ReadonlySimpleVector2): this` (+1)
  - `setRy(y: number): this`
  - `setPathLength(pathLength: number): this`

## [`factories/svg-text-element-factory.ts`](../../workspaces/svg/src/factories/svg-text-element-factory.ts)

### `class SvgTextElementFactory extends SvgElementFactory`

Builder of SVG `<text>` elements.

- **Constructor**: `constructor()`
- **Static**
  - `from(text: PartiallyRequired<Text, "x" | "y" | "text" | "type">, result: SvgTextElementFactory): SvgTextElementFactory`
- **Properties**: `type: typeof DrawingObjectType.TEXT`, `fillColor: string | Color | Gradient`,
  `strokeColor: string | Color`, `strokeWidth: number`, `text: string | undefined`,
  `horizontalAlign: "start" | "middle" | "end" | undefined`, `fontWeight: string`, `fontSize: string | undefined`,
  `verticalAlign: "middle" | "hanging" | "baseline" | undefined`, `width: number`, `height: number`, `x: number`,
  `y: number`
- **Methods**
  - `setFrom(text: PartiallyRequired<Text, "x" | "y" | "text" | "type">): this`
  - `setFillColor(color: string | Color | Gradient): this`
  - `setFont(font: string): this`
  - `setStrokeColor(color: string | Color): this`
  - `setStrokeWidth(width: number): this`
  - `setPosition(position: ReadonlySimpleVector2): this` (+1)
  - `setSize(size: ReadonlySimpleVector2): this` (+1)
  - `setText(text: string): this`
  - `setHorizontalAlign(align: "left" | "center" | "right" | "start" | "middle" | "end"): this`
  - `setVerticalAlign(align: "top" | "middle" | "bottom" | "hanging" | "baseline" | "central"): this`
  - `setWeight(size: "normal" | "bold" | "bolder" | "lighter" | number): this`
  - `setFontSize(size: number | string): this`
  - `setWidth(x: number): this`
  - `setHeight(y: number): this`
  - `setX(x: number): this`
  - `setY(y: number): this`

## [`proxy/custom-svg-element-class-list.ts`](../../workspaces/svg/src/proxy/custom-svg-element-class-list.ts)

### `class CustomSvgElementClassList implements DOMTokenList`

DOM-free `DOMTokenList` implementation used by `CustomSvgElement`.

- **Properties**: `length: number`
- **Methods**
  - `entries(): ArrayIterator<[number, string]>`
  - `values(): ArrayIterator<string>`
  - `keys(): ArrayIterator<number>`
  - `contains(className: string): boolean`
  - `add(...tokens: string[]): void`
  - `forEach(callbackfn: (value: string, key: number, parent: CustomSvgElementClassList & DOMTokenList) => void, thisArg?: unknown): void`
  - `item(index: number): string | null`
  - `remove(...tokens: string[]): void`
  - `replace(token: string, newToken: string): boolean`
  - `supports(_token: string): boolean`
  - `toggle(token: string, force?: boolean): boolean`

## [`proxy/custom-svg-element.ts`](../../workspaces/svg/src/proxy/custom-svg-element.ts)

- `escapeXml(value: string): string`: Escapes `& < > " '` so the value can be safely used as XML text or attribute
  value.

### `class CustomSvgElement implements SvgElementProxy`

String based `SvgElementProxy` used where no DOM is available (Deno, Node, workers).

- **Constructor**: `constructor(name: string)`
- **Properties**: `textContent: string`, `classList: CustomSvgElementClassList`, `name: string`,
  `parentElement: SvgElementProxy | undefined`, `outerHTML: string`
- **Methods**
  - `querySelector(selector: string): SvgElementProxy | undefined`
  - `calculateBoundingBox(): XYWH`
  - `addEventListener(_type: K, _listener: (this: SVGElement, ev: SVGElementEventMap[K]) => any, _options?: boolean | AddEventListenerOptions): void`
  - `removeEventListener(_type: K, _listener: (this: SVGElement, ev: SVGElementEventMap[K]) => any, _options?: boolean | AddEventListenerOptions): void`
  - `setParent(parent: SvgElementProxy): void`
  - `addChild(child: SVGElement | SvgElementProxy | string): void`
  - `prependTo(element?: Element): void`
  - `appendTo(element?: Element): void`
  - `removeFrom(element: Element): void`
  - `clear(): void`
  - `setAttribute(attribute: string, value?: string): void`
  - `setAttributeNumber(attribute: SvgElementProxyAttribute, value: number): void`
  - `getAttribute(attribute: string): string | undefined`
  - `removeAttribute(attribute: string): void`

## [`proxy/dom-svg-element.ts`](../../workspaces/svg/src/proxy/dom-svg-element.ts)

### `class DOMSvgElement implements SvgElementProxy`

`SvgElementProxy` backed by a real DOM element.

- **Constructor**: `constructor(element: SVGElement)`
- **Properties**: `classList: DOMTokenList`, `element: SVGElement`, `parentElement: SvgElementProxy | undefined`,
  `outerHTML: string`
- **Methods**
  - `addEventListener(type: K, listener: (this: SVGElement, ev: SVGElementEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void`
  - `removeEventListener(type: K, listener: (this: SVGElement, ev: SVGElementEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void`
  - `addChild(child: SVGElement | SvgElementProxy | string): void`
  - `querySelector(selector: string): SvgElementProxy | undefined`
  - `calculateBoundingBox(): XYWH`
  - `appendTo(element: Element): void`
  - `prependTo(element: Element): void`
  - `removeFrom(element: Element): void`
  - `clear(): void`
  - `getAttribute(attribute: string): string | undefined`
  - `removeAttribute(attribute: string): void`
  - `setAttribute(attribute: string, value?: string): void`
  - `setAttributeNumber(attribute: SvgElementProxyAttribute, value: number): void`

## [`proxy/svg-element-proxy.ts`](../../workspaces/svg/src/proxy/svg-element-proxy.ts)

- `type CommonAttribute = "title" | "class" | "transform"`: Attributes shared by all SVG elements.
- `type SvgElementProxyAttribute = "d" | "fill" | "stroke" | "stroke-width" | "pathLength" | "r" | "cx" | "cy" | "rx" | "ry" | "x" | "y" | "width" | "height" | "font-size" | "alignment-baseline" | "text-anchor" | "stroke-dasharray" | "font-weight" | "font-fami...`:
  Attributes supported by `SvgElementProxy`.
- `const SvgElementProxy: { create: (name: string) => SvgElementProxy; }`: SVG element abstraction working with and
  without a DOM.

### `interface SvgElementProxy`

SVG element abstraction working with and without a DOM.

- **Properties**: `parentElement?: SvgElementProxy`, `outerHTML: string`, `classList: DOMTokenList`,
  `textContent: string`
- **Methods**
  - `addEventListener(type: K, listener: (this: SVGElement, ev: SVGElementEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void`
  - `removeEventListener(type: K, listener: (this: SVGElement, ev: SVGElementEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void`
  - `calculateBoundingBox(): XYWH`
  - `querySelector(selector: string): SvgElementProxy | undefined`
  - `addChild(child: SVGElement | SvgElementProxy | string): void`
  - `setAttribute(attribute: SvgElementProxyAttribute, value?: string): void`
  - `setAttributeNumber(attribute: SvgElementProxyAttribute, value: number): void`
  - `getAttribute(attribute: SvgElementProxyAttribute): string | undefined`
  - `removeAttribute(attribute: string): void`
  - `appendTo(element?: Element): void`
  - `prependTo(element?: Element): void`
  - `removeFrom(element: Element): void`
  - `clear(): void`

## [`svg-drawer.ts`](../../workspaces/svg/src/svg-drawer.ts)

### `class PaintSvgDrawer`

Converts drawing objects (`@g43/drawing`) to SVG.

- **Methods**
  - `getSvgHolderForObjects(width: number, height: number, objects: readonly DrawingObject[]): SvgHolder`
  - `getSvgStringForObjects(width: number, height: number, objects: readonly DrawingObject[]): string`
  - `getSvgForObjects(width: number, height: number, objects: readonly DrawingObject[]): SVGSVGElement`

## [`svg-holder.ts`](../../workspaces/svg/src/svg-holder.ts)

### `interface SvgHolderFactories`

Factory creators passed to `SvgHolder.add`.

- **Properties**: `rect: () => SvgRectElementFactory`, `circle: () => SvgCircleElementFactory`,
  `path: () => SvgPathElementFactory`, `arc: () => SvgArcElementFactory`

### `class SvgHolder`

Root `<svg>` element with helpers to add shapes.

- **Constructor**: `constructor(svg: SvgElementProxy)`
- **Static**
  - `createNew(size?: ReadonlySimpleVector2): SvgHolder`
- **Properties**: `svg: SvgElementProxy`, `getSvgElement: SVGSVGElement | undefined`
- **Methods**
  - `toString(): string`
  - `add(callback: (creator: SvgHolderFactories) => SvgElementFactory | SVGElement): this`
  - `append(element: SvgElementFactory | SVGElement | SvgElementProxy): this`
  - `removeFrom(element: Element): this`
  - `appendTo(element: Element): this`

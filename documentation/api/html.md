# `@g43/html` API index

> Snapshot of every public export, generated from `deno doc workspaces/html/src/index.ts`. Run that command for the live
> truth (full JSDoc, parameters, examples). Rules and gotchas:
> [`workspaces/html/AGENTS.md`](../../workspaces/html/AGENTS.md).

## [`escape-html.ts`](../../workspaces/html/src/escape-html.ts)

- `escapeHtml(value: string): string`: Escapes `&`, `<`, `>`, `"` and `'` so the value can be inserted into HTML text or
  a quoted attribute.

## [`html-renderer.ts`](../../workspaces/html/src/html-renderer.ts)

- `renderPage(bodyContent: string, {includeTailwind, title, encoding, language}: RenderPageOptions): string`: Wraps HTML
  content into a complete HTML5 document.

### `interface RenderPageOptions`

Options of `renderPage`.

- **Properties**: `includeTailwind?: boolean`, `title?: string`, `encoding?: string`, `language?: string`

## [`table-maker/table-maker-config.ts`](../../workspaces/html/src/table-maker/table-maker-config.ts)

- `const FilterType: { STRING: string; NUMBER: string; BOOLEAN: string; }`: How a column can be filtered.
- `type FilterType = (typeof FilterType)[keyof typeof FilterType]`: How a column can be filtered.
- `const FooterType: { SUM: string; MAX: string; MIN: string; AVG: string; }`: Aggregation shown in a column footer.
- `type FooterType = (typeof FooterType)[keyof typeof FooterType]`: Aggregation shown in a column footer.
- `const SelectionType: { NONE: string; SINGLE: string; MULTI: string; }`: Row selection mode.
- `type SelectionType = (typeof SelectionType)[keyof typeof SelectionType]`: Row selection mode.
- `const SortOrder: { ASC: string; DESC: string; }`: Sort direction.
- `type SortOrder = (typeof SortOrder)[keyof typeof SortOrder]`: Sort direction.

### `interface FilterConfig`

Filter settings of a column.

- **Properties**: `type: FilterType`

### `interface ColumnConfig<Obj, Key extends keyof Obj = keyof Obj>`

Configuration of a single table column.

- **Properties**: `filter?: FilterConfig`, `sort?: boolean`, `label?: string`,
  `customContent?: (row: Obj) => string | null | undefined`, `hidden?: boolean`, `footer?: FooterType`,
  `customFooter?: (iterator: IterableIterator<Obj>) => string`, `columnDef: Key | string`

### `interface TableConfig<Obj>`

Configuration of a generated table.

- **Properties**: `stickyHeader?: boolean`, `rowHoverColor?: string`, `backgroundColor?: string`,
  `selectable?: SelectionType`, `onSelectionChange?: (selectedRows: readonly Obj[]) => void`,
  `columns: ColumnConfig<Obj>[]`, `rowClass?: (row: Obj, rowIndex: number, config: TableConfig<Obj>) => string`,
  `cellClass?: (row: Obj, cellIndex: number, rowIndex: number) => string`,
  `rowVisible?: (row: Obj, rowIndex: number) => boolean`,
  `onRowClick?: (row: Obj, rowIndex: number, config: TableConfig<Obj>) => void`

## [`table-maker/table-maker.ts`](../../workspaces/html/src/table-maker/table-maker.ts)

- `const TABLE_CLASS: "g43-table"`: Class of every table rendered by `TableMaker` (without tailwind).
- `const STICKY_HEADER_CLASS: "g43-table--sticky-header"`: Modifier class added when `TableConfig.stickyHeader` is
  enabled.

### `class TableMaker<T>`

Renders arrays of objects as HTML tables (as a string, so it also works on the server).

- **Constructor**: `constructor(config: TableConfig<T>)`
- **Methods**
  - `render(data: readonly T[], {useTailwind}: { useTailwind?: boolean; }): string`

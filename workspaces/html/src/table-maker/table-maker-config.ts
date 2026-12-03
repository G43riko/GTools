/** How a column can be filtered. */
export const FilterType = {
    STRING: "STRING",
    NUMBER: "NUMBER",
    BOOLEAN: "BOOLEAN",
} as const;
/** How a column can be filtered. */
export type FilterType = (typeof FilterType)[keyof typeof FilterType];

/** Aggregation shown in a column footer. */
export const FooterType = {
    SUM: "SUM",
    MAX: "MAX",
    MIN: "MIN",
    AVG: "AVG",
} as const;
/** Aggregation shown in a column footer. */
export type FooterType = (typeof FooterType)[keyof typeof FooterType];

/** Row selection mode. */
export const SelectionType = {
    NONE: "NONE",
    SINGLE: "SINGLE",
    MULTI: "MULTI",
} as const;
/** Row selection mode. */
export type SelectionType = (typeof SelectionType)[keyof typeof SelectionType];
/** Sort direction. */
export const SortOrder = {
    ASC: "ASC",
    DESC: "DESC",
} as const;
/** Sort direction. */
export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];

/** Filter settings of a column. */
export interface FilterConfig {
    /** Kind of values the filter input accepts. */
    readonly type: FilterType;
}
/** Configuration of a single table column. */
export interface ColumnConfig<Obj, Key extends keyof Obj = keyof Obj> {
    /** Adds a filter input to the column header. */
    readonly filter?: FilterConfig;
    /** Whether the column can be sorted. */
    readonly sort?: boolean;
    /** Header text (defaults to `columnDef`). */
    readonly label?: string;
    /** Cell content renderer; the result is inserted as HTML without escaping. */
    readonly customContent?: (row: Obj) => string | null | undefined;
    /** Hides the column. */
    readonly hidden?: boolean;
    /** Aggregation shown in the footer. */
    readonly footer?: FooterType;
    /** Footer content renderer; the result is inserted as HTML without escaping. */
    readonly customFooter?: (iterator: IterableIterator<Obj>) => string;
    /** Property of the row object shown in the column (or a custom identifier). */
    readonly columnDef: Key | string;
    // sticky: "LEFT" | "RIGHT"
}
/** Configuration of a generated table. */
export interface TableConfig<Obj> {
    // sticky footer
    /** Keeps the header visible while scrolling. */
    readonly stickyHeader?: boolean;
    /** CSS color of a hovered row. */
    readonly rowHoverColor?: string;
    /** CSS background color of the table. */
    readonly backgroundColor?: string;
    /** Row selection mode. */
    readonly selectable?: SelectionType;
    /** Called with the selected rows whenever the selection changes. */
    readonly onSelectionChange?: (selectedRows: readonly Obj[]) => void;
    /** Column definitions, in display order. */
    readonly columns: ColumnConfig<Obj>[];
    /** CSS class of a row. */
    readonly rowClass?: (row: Obj, rowIndex: number, config: TableConfig<Obj>) => string;
    /** CSS class of a cell. */
    readonly cellClass?: (row: Obj, cellIndex: number, rowIndex: number) => string;
    /** Rows for which this returns `false` are not rendered. */
    readonly rowVisible?: (row: Obj, rowIndex: number) => boolean;
    /** Called when a row is clicked. */
    readonly onRowClick?: (row: Obj, rowIndex: number, config: TableConfig<Obj>) => void;
}

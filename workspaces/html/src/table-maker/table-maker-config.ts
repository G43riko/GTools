/** How a column can be filtered. */
export const FilterType = {
    STRING: "STRING",
    NUMBER: "NUMBER",
    BOOLEAN: "BOOLEAN",
};
/** How a column can be filtered. */
export type FilterType = (typeof FilterType)[keyof typeof FilterType];

/** Aggregation shown in a column footer. */
export const FooterType = {
    SUM: "SUM",
    MAX: "MAX",
    MIN: "MIN",
    AVG: "AVG",
};
/** Aggregation shown in a column footer. */
export type FooterType = (typeof FooterType)[keyof typeof FooterType];

/** Row selection mode. */
export const SelectionType = {
    NONE: "NONE",
    SINGLE: "SINGLE",
    MULTI: "MULTI",
};
/** Row selection mode. */
export type SelectionType = (typeof SelectionType)[keyof typeof SelectionType];
/** Sort direction. */
export const SortOrder = {
    ASC: "ASC",
    DESC: "DESC",
};
/** Sort direction. */
export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];

/** Filter settings of a column. */
export interface FilterConfig {
    /** Discriminator of the object type. */
    readonly type: FilterType;
}
/** Configuration of a single table column. */
export interface ColumnConfig<Obj, Key extends keyof Obj = keyof Obj> {
    /** Filter. */
    readonly filter?: FilterConfig;
    /** Sort. */
    readonly sort?: boolean;
    /** Label. */
    readonly label?: string;
    /** Custom content. */
    readonly customContent?: (row: Obj) => string | null | undefined;
    /** Hidden. */
    readonly hidden?: boolean;
    /** Footer. */
    readonly footer?: FooterType;
    /** Custom footer. */
    readonly customFooter?: (iterator: IterableIterator<Obj>) => string;
    /** Column def. */
    readonly columnDef: Key | string;
    // sticky: "LEFT" | "RIGHT"
}
/** Configuration of a generated table. */
export interface TableConfig<Obj> {
    // sticky footer
    /** Sticky header. */
    readonly stickyHeader?: boolean;
    /**
     * CSS Color
     */
    readonly rowHoverColor?: string;
    /** Background color. */
    readonly backgroundColor?: string;
    /** Selectable. */
    readonly selectable?: SelectionType;
    /** On selection change. */
    readonly onSelectionChange?: (selectedRows: readonly Obj[]) => void;
    /** Columns. */
    readonly columns: ColumnConfig<Obj>[];
    /** Row class. */
    readonly rowClass?: (row: Obj, rowIndex: number, config: TableConfig<Obj>) => string;
    /** Cell class. */
    readonly cellClass?: (row: Obj, cellIndex: number, rowIndex: number) => string;
    /** Row visible. */
    readonly rowVisible?: (row: Obj, rowIndex: number) => boolean;
    /** On row click. */
    readonly onRowClick?: (row: Obj, rowIndex: number, config: TableConfig<Obj>) => void;
}

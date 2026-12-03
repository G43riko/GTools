import { type ColumnConfig, FooterType, SortOrder, type TableConfig } from "./table-maker-config.ts";

import { escapeHtml } from "../escape-html.ts";

/** Class of every table rendered by {@link TableMaker} (without tailwind). */
export const TABLE_CLASS = "g43-table";
/** Modifier class added when {@link TableConfig.stickyHeader} is enabled. */
export const STICKY_HEADER_CLASS = "g43-table--sticky-header";

/**
 * Renders arrays of objects as HTML tables (as a string, so it also works on the server).
 *
 * Plain cell values are HTML escaped, `customContent` and `customFooter` results are inserted as they are.
 *
 * @example
 * ```ts
 * import { assertStringIncludes } from "@std/assert";
 *
 * const table = new TableMaker<{ name: string; age: number }>({
 *     columns: [{ columnDef: "name", label: "Name" }, { columnDef: "age", label: "Age", footer: "SUM" }],
 * });
 * const html = table.render([{ name: "Ann", age: 30 }, { name: "<b>Bob</b>", age: 20 }]);
 * assertStringIncludes(html, "<td>&lt;b&gt;Bob&lt;/b&gt;</td>");
 * assertStringIncludes(html, "<td>Sum: 50</td>");
 * ```
 */
export class TableMaker<T> {
    private readonly config: TableConfig<T>;
    private sort?: SortOrder;
    private sortColumn?: (keyof T) | string;
    private readonly filters: { [key in keyof T]?: string | number } = {};
    private readonly utils = {
        getRowName<Key extends keyof T>(config: ColumnConfig<T, Key>): Key {
            return config.columnDef as Key;
        },
        createElement<S extends HTMLElement>(elementName: string): S {
            return document.createElement(elementName) as S;
        },
    };

    /** Returns the text. */
    private getText<Key extends keyof T>(config: ColumnConfig<T, Key>, rowData: T): string | number {
        if (typeof config.customContent === "function") {
            return config.customContent(rowData) ?? "";
        }
        const rowName = this.utils.getRowName(config);
        const value = rowData[rowName] as string | number | null | undefined;
        if (value === null || value === undefined) {
            return "";
        }

        return typeof value === "number" ? value : escapeHtml(String(value));
    }

    /** Creates a table renderer for the given configuration. */
    public constructor(config: TableConfig<T>) {
        this.config = config;
    }
    /**
     * Renders the rows as an HTML `<table>` string.
     *
     * @param data - Rows to render.
     * @param options.useTailwind - Use Tailwind classes instead of the embedded stylesheet.
     */
    public render(
        data: readonly T[],
        {
            useTailwind,
        }: { useTailwind?: boolean } = {},
    ): string {
        const tableId = TABLE_CLASS;
        const tableHeader = this.renderHeader({ useTailwind });

        const hasAnyData = data.length;
        const tableBody = hasAnyData ? this.renderBody(data) : "";

        const tableFooter = this.renderFooter(data);

        if (useTailwind) {
            return `<table class="${tableId}">
                ${tableHeader}
                ${tableBody}
                ${tableFooter}
            </table>`;
        }

        const tableStyles = this.renderStyles();

        const customAttributes: [string, string | undefined][] = [
            ["row-hover-color", this.config.rowHoverColor],
            ["background-color", this.config.backgroundColor],
        ];
        const styleVariables = customAttributes.filter(([_, value]) => !!value).map(([key, value]) =>
            `--${key}: ${value}`
        );
        const styleVariablesHtml = styleVariables.length ? `style="${styleVariables.join(";")}"` : "";

        return `
        ${tableStyles}
        <table class="${tableId}${this.config.stickyHeader ? ` ${STICKY_HEADER_CLASS}` : ""}" ${styleVariablesHtml}>
            ${tableHeader}
            ${tableBody}
            ${tableFooter}
        </table>`;
    }

    /**
     * Generic styles shared by all rendered tables (they only depend on CSS variables and modifier classes),
     * so rendering the same block multiple times is harmless.
     */
    private renderStyles(
        {
            bgColor = "white",
            rowHoverColor = "rgba(0, 0, 0, 0.1)",
        } = {},
    ): string {
        return `<style>
            .${TABLE_CLASS} {
                width: 100%;
                background: var(--background-color, ${bgColor});
                border-collapse: collapse;
                > tbody > tr:hover {
                    background: var(--row-hover-color, ${rowHoverColor});
                }
            }
            .${TABLE_CLASS}.${STICKY_HEADER_CLASS} > thead > tr {
                position: sticky;
                top: 0;
                background: var(--background-color, ${bgColor});
            }
        </style>`;
    }

    /** Renders header. */
    private renderHeader({ useTailwind = false, bgColor = "white" } = {}): string {
        const hasAnyFilter = this.config.columns.some((config) => !!config.filter);
        const renderFirstRow = (): string => {
            const columns = this.config.columns.filter(this.isVisible.bind(this)).map((column) => {
                if (typeof column.label === "string") {
                    return column.label;
                }
                if (column.sort === true) {
                    throw new Error("Sorting is not supported for rendered table");
                }
            }).filter((e) => !!e).map((e) => `<th>${e}</th>`);

            if (useTailwind) {
                return `<tr class="top-0 sticky bg-${bgColor}">${columns.join("")}</tr>`;
            }

            return `<tr>${columns.join("")}</tr>`;
        };

        if (hasAnyFilter) {
            throw new Error("Filtering is not supported for rendered table");
        }

        return `<thead>${renderFirstRow()}</thead>`;
    }

    /** Whether this is visible. */
    private isVisible(column: ColumnConfig<T>): boolean {
        return !column.hidden;
    }
    /** Text of the footer cell of `column`, or `undefined` when the column has no footer. */
    private getFooterText(column: ColumnConfig<T>, data: readonly T[]): string | undefined {
        if (typeof column.customFooter === "function") {
            return column.customFooter(data.values());
        }
        if (!column.footer || data.length === 0) {
            return undefined;
        }

        let sum = 0;
        let min = Infinity;
        let max = -Infinity;
        for (const row of data) {
            const value = Number(this.getText(column, row));
            sum += value;
            min = value < min ? value : min;
            max = value > max ? value : max;
        }

        switch (column.footer) {
            case FooterType.MAX:
                return `Max: ${max}`;
            case FooterType.MIN:
                return `Min: ${min}`;
            case FooterType.SUM:
                return `Sum: ${sum}`;
            case FooterType.AVG:
                return `Avg: ${sum / data.length}`;
            default:
                return undefined;
        }
    }

    /** Renders the footer, or an empty string when no column has a footer. */
    private renderFooter(data: readonly T[]): string {
        const texts = this.config.columns.filter((column) => this.isVisible(column)).map((column) =>
            this.getFooterText(column, data)
        );
        if (texts.every((text) => text === undefined)) {
            return "";
        }

        // empty cells keep the footer aligned with the columns
        return `<tfoot><tr>${texts.map((text) => `<td>${text ?? ""}</td>`).join("")}</tr></tfoot>`;
    }

    /** Renders body. */
    private renderBody(data: readonly T[]): string {
        const renderCell = (rowData: T, config: ColumnConfig<T>, rowIndex: number, cellIndex: number): string => {
            const columntTitle = this.utils.getRowName(config);
            const text = this.getText(config, rowData);
            const filterValue = this.filters[columntTitle];
            if (typeof filterValue === "string") {
                if (String(text).indexOf(filterValue) < 0) {
                    return "";
                }
            }

            const classes = new Array<string>();
            if (typeof this.config.cellClass === "function") {
                const cellClasses = this.config.cellClass(rowData, cellIndex, rowIndex);
                if (typeof cellClasses === "string") {
                    classes.push(...cellClasses.split(" "));
                }
            }

            const classesString = classes.length ? ` class="${classes.join(" ")}"` : "";
            return `<td${classesString}>${text}</td>`;
        };
        const renderRow = (rowData: T, rowIndex: number): string => {
            const cells = new Array<string>();
            const classes = new Array<string>();
            for (let columnIndex = 0; columnIndex < this.config.columns.length; columnIndex++) {
                const columnConfig = this.config.columns[columnIndex];
                if (!this.isVisible(columnConfig)) {
                    continue;
                }
                const newCell = renderCell(rowData, columnConfig, rowIndex, columnIndex);
                if (newCell) {
                    cells.push(newCell);
                }
            }

            if (typeof this.config.rowClass === "function") {
                const rowClasses = this.config.rowClass(rowData, rowIndex, this.config);
                if (typeof rowClasses === "string") {
                    classes.push(...rowClasses.split(" "));
                }
            }

            if (typeof this.config.onRowClick === "function") {
                throw new Error("OnRowClick is not supported for rendered table");
            }

            const classesString = classes.length ? ` class="${classes.join(" ")}"` : "";

            return `<tr${classesString}>${cells.join("")}</tr>`;
        };

        const rows = new Array<string>();

        data.toSorted((a, b) => {
            if (!this.sort || !this.sortColumn) {
                return 0;
            }
            const valA = String((a as any)[this.sortColumn]);
            const valB = String((b as any)[this.sortColumn]);
            const result = valA.localeCompare(valB);

            return this.sort === SortOrder.ASC ? result : -result;
        }).forEach((row: T, index: number) => {
            if (typeof this.config.rowVisible === "function" && !this.config.rowVisible(row, index)) {
                return;
            }
            const newRow = renderRow(row, index);
            if (newRow) {
                rows.push(newRow);
            }
        });

        return `<tbody>${rows.join("")}</tbody>`;
    }
}

[![license](https://img.shields.io/github/license/mashape/apistatus.svg)](https://github.com/G43riko/GTools/blob/master/LICENSE)
[![JSR](https://jsr.io/badges/@g43/html)](https://jsr.io/@g43/html)
[![JSR Score](https://jsr.io/badges/@g43/html/score)](https://jsr.io/@g43/html)

# @g43/html

DOM-free helpers producing HTML strings, usable both in the browser and on the server.

## Installation

```bash
deno add jsr:@g43/html
# or
npx jsr add @g43/html
```

## Features

- **`escapeHtml`**: escapes `&`, `<`, `>`, `"` and `'` for safe insertion into markup.
- **`renderPage`**: wraps content into a complete HTML5 document (title, charset, language, optional Tailwind).
- **`TableMaker`**: renders arrays of objects as tables with labels, hidden columns, custom cell renderers, footer
  aggregations (`SUM`, `MIN`, `MAX`, `AVG`), sticky header and row / cell classes. Plain values are escaped.

## Usage

```typescript
import { renderPage, TableMaker } from "@g43/html";

const table = new TableMaker<{ name: string; age: number }>({
    stickyHeader: true,
    columns: [
        { columnDef: "name", label: "Name" },
        { columnDef: "age", label: "Age", footer: "AVG" },
    ],
});

const html = renderPage(table.render([{ name: "Ann", age: 30 }, { name: "Bob", age: 20 }]), { title: "People" });
```

## API Documentation

For detailed API documentation, see the [full documentation](https://g43riko.github.io/GTools/).

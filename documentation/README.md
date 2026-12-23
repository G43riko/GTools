# GTools developer documentation

Hand-written documentation of the repository. (`docs/` in the root is git-ignored: it is the generated HTML output of
`deno task doc`, never write there.)

| Document                                     | Read it when you want to…                                                          |
| :------------------------------------------- | :--------------------------------------------------------------------------------- |
| [architecture.md](architecture.md)           | understand how the packages fit together (context, layers, dependencies, patterns) |
| [package-internals.md](package-internals.md) | see classes and modules inside one package (class and structure diagrams)          |
| [data-flows.md](data-flows.md)               | follow data at runtime (rendering, world generation, collisions, HTTP requests)    |
| [reuse-guide.md](reuse-guide.md)             | find an existing function or class **before writing a new one**                    |
| [api/](api)                                  | look up every public export with its signature, one file per package               |
| [development.md](development.md)             | set up, run, test, benchmark, and add functions or packages                        |
| [ci-and-release.md](ci-and-release.md)       | know what CI runs and how a release is made                                        |
| [../TODO.md](../TODO.md)                     | see plans, known bugs, issues and potential improvements                           |
| [../AGENTS.md](../AGENTS.md)                 | get the short rules for AI agents (each workspace has its own `AGENTS.md` too)     |

```mermaid
flowchart LR
    task(["New task"]) --> agents["AGENTS.md<br/>rules, commands"]
    agents --> ws["workspaces/&lt;pkg&gt;/AGENTS.md<br/>gotchas of the package"]
    ws --> reuse["reuse-guide.md<br/>does it exist already?"]
    reuse -->|"yes"| api["api/&lt;pkg&gt;.md<br/>signature"]
    reuse -->|"no"| dev["development.md<br/>how to add it"]
    ws -.->|"need the big picture"| arch["architecture.md<br/>package-internals.md<br/>data-flows.md"]
    dev --> todo["TODO.md<br/>known bugs, open plans"]
```

## Keeping it current

- A new, renamed or removed export: update `api/<package>.md`, and `reuse-guide.md` when it answers a new "I need…".
- A new package or a changed dependency: update the diagrams and tables in `architecture.md`, and the root `AGENTS.md`.
- A fixed bug or a finished plan: remove it from `TODO.md`. A discovered one: add it there and nowhere else.
- Format Markdown with `deno fmt <file>`; CI checks it.

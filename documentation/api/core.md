# `@g43/core` API index

> Snapshot of every public export, generated from `deno doc workspaces/core/src/index.ts`. Run that command for the live
> truth (full JSDoc, parameters, examples). Rules and gotchas:
> [`workspaces/core/AGENTS.md`](../../workspaces/core/AGENTS.md).

## [`value-provider.ts`](../../workspaces/core/src/value-provider.ts)

- `type ValueProvider<T, Args extends unknown[] = []> = T | ((...args: Args) => T)`: Represents either a direct value of
  type T or a function that returns a value of type T.
- `isProviderFunction<T, Args extends unknown[] = []>(provider: ValueProvider<T, Args>): provider is (...args: Args) => T`:
  Determines whether a given provider is a function.
- `getValueFromProvider<T, Args extends unknown[]>(provider: ValueProvider<T, Args>, ...args: Args): T`: Retrieves a
  value from the given provider.

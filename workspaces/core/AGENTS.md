# AGENTS.md: @g43/core

One concept: a value that may be given directly or as a function. General rules: [root AGENTS.md](../../AGENTS.md).
[API index](../../documentation/api/core.md).

- `ValueProvider<T, Args>`: `T | ((...args: Args) => T)`
- `getValueFromProvider(provider, ...args)`: returns the value
- `isProviderFunction(provider)`: type guard

## Rules

- Use it for every option which can be constant or computed; do not write `typeof x === "function" ? x() : x` again.
- `T` must not itself be a function type: it could not be told apart from a provider.
- No dependencies. Add only things needed by several packages that fit neither `types` nor `utils`.

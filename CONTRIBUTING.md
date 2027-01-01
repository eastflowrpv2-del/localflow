# Contributing

Thanks for helping make localflow useful and dependable.

## Before you start

- Search existing issues before opening a new one.
- For a large or behavior-changing proposal, open an issue first to agree on scope.
- Keep changes focused; safe defaults and a small runtime footprint are core project goals.

## Development setup

1. Install Node.js 20 or newer.
2. Run `npm ci`.
3. Make a focused change and add tests for new behavior.
4. Run `npm run lint`, `npm run typecheck`, and `npm test`.

## Pull requests

Explain the user-facing behavior and motivation. Include tests and update documentation when the CLI or configuration changes. Avoid adding runtime dependencies unless there is a clear need and the benefit outweighs maintenance cost.

By contributing, you agree that your contributions are provided under the project's MIT license.

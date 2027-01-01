# localflow

**Small, predictable automation for the project chores you repeat locally.**

localflow is an open-source developer CLI for standardizing lightweight setup and maintenance tasks without a service, plugin marketplace, or large configuration system. It is designed for indie developers, students, and solo maintainers who want a few safe commands that work across operating systems.

## The gap

Many workflow tools solve organization-wide orchestration, remote execution, or complex build pipelines. That can be more machinery than a small project needs. Meanwhile, each repository accumulates little bits of manual setup that are easy to forget and difficult to share consistently. localflow aims to fill that gap: an inspectable local manifest, small composable commands, and safe behavior by default.

## Quickstart

Requirements: Node.js 20 or newer.

```sh
npm install
npm run build
node dist/cli.js init
node dist/cli.js check
node dist/cli.js sync --dry-run
```

To try the built command through npm:

```sh
npm link
localflow --help
```

## Commands

```text
localflow init [--dry-run]  Create .localflow.json; never overwrite
localflow check             Validate the manifest (read-only)
localflow sync [--dry-run]  Create configured directories only
localflow --help
localflow --version
```

`sync` is deliberately non-destructive: it creates missing directories and does not delete or replace files. A dry run prints what would be created. Errors are written to stderr with exit code `1` for operational failures and `2` for usage or invalid configuration.

## Configuration

`localflow init` creates `.localflow.json`:

```json
{
  "version": 1,
  "directories": ["docs", "scripts"]
}
```

The version is currently `1`. `directories` accepts relative project paths only; parent traversal, absolute paths, Windows drive paths, duplicate paths, and symbolic links along existing directory paths are rejected. See the [configuration reference](docs/configuration.md).

## Development

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

The implementation is TypeScript and uses only Node.js APIs at runtime. TypeScript is the default for strict types and readable refactoring as the CLI grows. To switch to Python, keep the command/config behavior and tests, replace `src/` with a small `argparse` package, and update `pyproject.toml`, CI, and the installation instructions; no runtime framework needs to be replaced.

## Contributing

Bug reports, focused feature ideas, and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) first.

## Roadmap

- [x] Safe manifest initialization and validation
- [x] Cross-platform directory path normalization
- [x] Non-destructive sync and dry runs
- [ ] User-defined named tasks with explicit allowlisted commands
- [ ] Optional configuration schema validation in editors
- [ ] Release binaries and package registry publishing

## License

MIT. See [LICENSE](LICENSE).

# Configuration

localflow reads `.localflow.json` from the current project directory. `localflow init` creates a starter file and never overwrites an existing one.

```json
{
  "version": 1,
  "directories": ["docs", "scripts"]
}
```

`version` must be the integer `1`. `directories` is a list of project-relative directory paths. Paths may use `/` or `\\`; localflow normalizes either separator. Absolute paths, drive-letter paths, null bytes, parent traversal (`..`), and duplicates are rejected.

`localflow check` validates the file without changing the project. `localflow sync` creates configured directories only; it never removes or replaces files. Existing symbolic links in a configured path are rejected. Add only directories you trust and intend to create.

## Dry runs

Use `localflow init --dry-run` or `localflow sync --dry-run` to preview the operation without writing. `check` is already read-only.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeProjectPath, validateConfig } from '../src/config.js';
import { CliError } from '../src/errors.js';

test('validates a well-formed configuration', () => {
  assert.deepEqual(
    validateConfig({ version: 1, directories: ['docs', 'scripts/generated'] }),
    { version: 1, directories: ['docs', 'scripts/generated'] },
  );
});

test('rejects invalid versions and path traversal', () => {
  assert.throws(
    () => validateConfig({ version: 2, directories: [] }),
    (error: unknown) => error instanceof CliError && error.exitCode === 2,
  );
  assert.throws(() => validateConfig({ version: 1, directories: ['../outside'] }), CliError);
});

test('normalizes Windows separators and rejects Windows absolute paths', () => {
  assert.equal(normalizeProjectPath('scripts\\generated'), 'scripts/generated');
  assert.throws(() => normalizeProjectPath('C:\\outside'), CliError);
  assert.throws(() => normalizeProjectPath('\\\\server\\share'), CliError);
});

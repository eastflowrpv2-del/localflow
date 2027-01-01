import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { runCli } from '../src/runner.js';

async function withProject(run: (directory: string) => Promise<void>): Promise<void> {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'localflow-test-'));
  try {
    await run(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test('init, check, and sync work on a fresh project', async () => {
  await withProject(async (cwd) => {
    const output: string[] = [];
    const errors: string[] = [];
    const io = { cwd, version: '0.1.0', stdout: (message: string) => output.push(message), stderr: (message: string) => errors.push(message) };

    assert.equal(await runCli(['init'], io), 0);
    assert.match(await readFile(path.join(cwd, '.localflow.json'), 'utf8'), /"version": 1/);
    assert.equal(await runCli(['check'], io), 0);
    assert.equal(await runCli(['sync', '--dry-run'], io), 0);
    assert.deepEqual(errors, []);
    assert.deepEqual(output.slice(-2), ['Would create docs/.', 'Would create scripts/.']);
  });
});

test('check reports invalid JSON with a configuration exit code', async () => {
  await withProject(async (cwd) => {
    await writeFile(path.join(cwd, '.localflow.json'), '{nope');
    const errors: string[] = [];
    const code = await runCli(['check'], {
      cwd,
      version: '0.1.0',
      stdout: () => undefined,
      stderr: (message) => errors.push(message),
    });

    assert.equal(code, 2);
    assert.match(errors[0] ?? '', /not valid JSON/);
  });
});

test('sync creates configured directories and refuses to overwrite on init', async () => {
  await withProject(async (cwd) => {
    await writeFile(path.join(cwd, '.localflow.json'), JSON.stringify({ version: 1, directories: ['nested\\output'] }));
    const errors: string[] = [];
    const io = { cwd, version: '0.1.0', stdout: () => undefined, stderr: (message: string) => errors.push(message) };

    assert.equal(await runCli(['sync'], io), 0);
    assert.equal((await stat(path.join(cwd, 'nested', 'output'))).isDirectory(), true);
    assert.equal(await runCli(['init'], io), 1);
    assert.match(errors.at(-1) ?? '', /already exists/);
  });
});

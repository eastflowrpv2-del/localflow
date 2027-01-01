#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { runCli } from './runner.js';

const packageJson = JSON.parse(
  await readFile(new URL('../package.json', import.meta.url), 'utf8'),
) as { version: string };

const exitCode = await runCli(process.argv.slice(2), {
  stdout: (message) => console.log(message),
  stderr: (message) => console.error(message),
  version: packageJson.version,
});

process.exitCode = exitCode;

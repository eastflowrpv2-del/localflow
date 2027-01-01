import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { CliError } from './errors.js';

export const CONFIG_FILE = '.localflow.json';

export interface LocalflowConfig {
  version: 1;
  directories: string[];
}

export function normalizeProjectPath(input: string): string {
  if (input.includes('\0')) {
    throw new CliError('Directory paths cannot contain a null byte.', 2);
  }

  const normalized = input.replaceAll('\\', '/');
  if (
    normalized.length === 0 ||
    normalized.startsWith('/') ||
    /^[A-Za-z]:/.test(normalized)
  ) {
    throw new CliError(`Directory path must be relative: "${input}".`, 2);
  }

  const segments = normalized.split('/');
  if (segments.some((segment) => segment === '..')) {
    throw new CliError(`Directory path cannot escape the project: "${input}".`, 2);
  }

  const safeSegments = segments.filter((segment) => segment !== '' && segment !== '.');
  if (safeSegments.length === 0) {
    throw new CliError(`Directory path must name a project subdirectory: "${input}".`, 2);
  }

  return safeSegments.join('/');
}

export function validateConfig(value: unknown): LocalflowConfig {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new CliError('Configuration must be a JSON object.', 2);
  }

  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  if (keys.length !== 2 || keys[0] !== 'directories' || keys[1] !== 'version') {
    throw new CliError('Configuration must contain only "version" and "directories".', 2);
  }

  if (record.version !== 1) {
    throw new CliError('Configuration "version" must be 1.', 2);
  }

  if (!Array.isArray(record.directories) || !record.directories.every((item) => typeof item === 'string')) {
    throw new CliError('Configuration "directories" must be an array of relative path strings.', 2);
  }

  const directories = record.directories.map(normalizeProjectPath);
  if (new Set(directories).size !== directories.length) {
    throw new CliError('Configuration "directories" cannot contain duplicate paths.', 2);
  }

  return { version: 1, directories };
}

export async function readConfig(projectRoot: string): Promise<LocalflowConfig> {
  const configPath = path.join(projectRoot, CONFIG_FILE);
  let contents: string;
  try {
    contents = await readFile(configPath, 'utf8');
  } catch (error) {
    if (isNodeError(error) && error.code === 'ENOENT') {
      throw new CliError(`Configuration file not found: ${CONFIG_FILE}. Run "localflow init" first.`, 1);
    }
    throw error;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(contents);
  } catch {
    throw new CliError(`${CONFIG_FILE} is not valid JSON.`, 2);
  }

  return validateConfig(parsed);
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && 'code' in error;
}

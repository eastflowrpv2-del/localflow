import { lstat, mkdir, realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { CONFIG_FILE, type LocalflowConfig, readConfig } from './config.js';
import { CliError } from './errors.js';

const INITIAL_CONFIG = `${JSON.stringify(
  {
    version: 1,
    directories: ['docs', 'scripts'],
  },
  null,
  2,
)}\n`;

export async function initialize(projectRoot: string, dryRun: boolean): Promise<string> {
  const configPath = path.join(projectRoot, CONFIG_FILE);
  if (await exists(configPath)) {
    throw new CliError(`${CONFIG_FILE} already exists; it was not changed.`, 1);
  }

  if (dryRun) {
    return `Would create ${CONFIG_FILE}.`;
  }

  try {
    await writeFile(configPath, INITIAL_CONFIG, { encoding: 'utf8', flag: 'wx' });
  } catch (error) {
    if (isNodeError(error) && error.code === 'EEXIST') {
      throw new CliError(`${CONFIG_FILE} already exists; it was not changed.`, 1);
    }
    throw error;
  }
  return `Created ${CONFIG_FILE}.`;
}

export async function check(projectRoot: string): Promise<string> {
  const config = await readConfig(projectRoot);
  return `Configuration is valid (${config.directories.length} directories).`;
}

export async function sync(projectRoot: string, dryRun: boolean): Promise<string[]> {
  const config = await readConfig(projectRoot);
  const root = await realpath(projectRoot);
  const messages: string[] = [];

  for (const directory of config.directories) {
    const target = path.resolve(root, ...directory.split('/'));
    const relative = path.relative(root, target);
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      throw new CliError(`Refusing to write outside the project: "${directory}".`, 2);
    }

    const status = await prepareDirectory(root, directory, dryRun);
    messages.push(status === 'created' ? `Created ${directory}/.` : status === 'planned' ? `Would create ${directory}/.` : `Already exists: ${directory}/.`);
  }

  return messages.length > 0 ? messages : ['Nothing to sync; no directories are configured.'];
}

type DirectoryStatus = 'created' | 'planned' | 'existing';

async function prepareDirectory(
  root: string,
  directory: string,
  dryRun: boolean,
): Promise<DirectoryStatus> {
  let current = root;
  let status: DirectoryStatus = 'existing';

  for (const segment of directory.split('/')) {
    current = path.join(current, segment);
    let info;
    try {
      info = await lstat(current);
    } catch (error) {
      if (!isNodeError(error) || error.code !== 'ENOENT') {
        throw error;
      }
      if (dryRun) {
        status = 'planned';
        continue;
      }
      await mkdir(current);
      info = await lstat(current);
      status = 'created';
    }

    if (info !== undefined && info.isSymbolicLink()) {
      throw new CliError(`Refusing to follow symbolic link in configured path: "${directory}".`, 1);
    }
    if (info !== undefined && !info.isDirectory()) {
      throw new CliError(`Cannot create "${directory}": "${current}" exists and is not a directory.`, 1);
    }
  }

  return status;
}

async function exists(filePath: string): Promise<boolean> {
  try {
    await lstat(filePath);
    return true;
  } catch (error) {
    if (isNodeError(error) && error.code === 'ENOENT') {
      return false;
    }
    throw error;
  }
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && 'code' in error;
}

export type { LocalflowConfig };

import { check, initialize, sync } from './operations.js';
import { CliError, errorMessage } from './errors.js';

export interface CliIO {
  stdout(message: string): void;
  stderr(message: string): void;
  version: string;
  cwd?: string;
}

const HELP = `localflow - lightweight local project setup

Usage:
  localflow <command> [--dry-run]
  localflow --help
  localflow --version

Commands:
  init       Create a starter .localflow.json (never overwrites)
  check      Validate the configuration file
  sync       Create configured directories without deleting anything

Options:
  --dry-run  Show changes without writing to disk
  -h, --help Show this help
  -v, --version Show the installed version`;

export async function runCli(args: string[], io: CliIO): Promise<number> {
  try {
    const parsed = parseArguments(args);
    if (parsed.help) {
      io.stdout(HELP);
      return 0;
    }
    if (parsed.version) {
      io.stdout(`localflow ${io.version}`);
      return 0;
    }

    const cwd = io.cwd ?? process.cwd();
    switch (parsed.command) {
      case 'init':
        io.stdout(await initialize(cwd, parsed.dryRun));
        break;
      case 'check':
        io.stdout(await check(cwd));
        break;
      case 'sync':
        for (const message of await sync(cwd, parsed.dryRun)) {
          io.stdout(message);
        }
        break;
    }
    return 0;
  } catch (error) {
    const exitCode = error instanceof CliError ? error.exitCode : 1;
    io.stderr(`Error: ${errorMessage(error)}`);
    return exitCode;
  }
}

interface ParsedArguments {
  command: 'init' | 'check' | 'sync';
  dryRun: boolean;
  help: boolean;
  version: boolean;
}

function parseArguments(args: string[]): ParsedArguments {
  const help = args.includes('--help') || args.includes('-h');
  const version = args.includes('--version') || args.includes('-v');
  const filtered = args.filter((argument) => !['--help', '-h', '--version', '-v'].includes(argument));
  const dryRun = filtered.includes('--dry-run');
  const positional = filtered.filter((argument) => argument !== '--dry-run');

  if (help || version) {
    return { command: 'check', dryRun, help, version };
  }

  if (positional.length !== 1) {
    throw new CliError(`Expected one command (init, check, or sync).\n\n${HELP}`, 2);
  }

  const command = positional[0];
  if (command !== 'init' && command !== 'check' && command !== 'sync') {
    throw new CliError(`Unknown command "${command}".\n\n${HELP}`, 2);
  }

  const unknownOption = positional.find((argument) => argument.startsWith('-'));
  if (unknownOption !== undefined) {
    throw new CliError(`Unknown option "${unknownOption}".`, 2);
  }

  return { command, dryRun, help: false, version: false };
}

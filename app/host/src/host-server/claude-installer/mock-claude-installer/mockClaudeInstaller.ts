// A mock of Claude Code's installer for the tests, which installs nothing:
// MockClaudeInstallerProgram, run with Node in a process of its own, as the installer is, so
// the tests can see what it prints and how it exits.
import { fileURLToPath } from 'node:url';
import { ClaudeInstaller } from '../claudeInstaller.ts';
import type { InstallerOutcome } from './InstallerOutcome.ts';

export class MockClaudeInstaller extends ClaudeInstaller {
  protected readonly program = process.execPath;
  protected readonly programArgs: string[];

  // An installer that prints stdout and stderr, and exits with code, which is 0, as when
  // Claude Code has been installed, unless another is given.
  constructor({ stdout = '', stderr = '', code = 0 }: Partial<InstallerOutcome> = {}) {
    super();
    const outcome: InstallerOutcome = { stdout, stderr, code };
    this.programArgs = [fileURLToPath(new URL('./mockClaudeInstallerProgram.ts', import.meta.url)), JSON.stringify(outcome)];
  }
}

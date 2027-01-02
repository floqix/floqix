// A mock of claude for the tests, which calls no model: MockClaudeProgram, run with Node
// in a process of its own, as claude is, so the tests can write to it, signal it and see
// it exit. mockClaudeProgram.ts says what it prints and what it answers.
import { fileURLToPath } from 'node:url';
import { ClaudeCli } from '../claudeCli.ts';
import type { MockClaudeStart } from './MockClaudeStart.ts';

export class MockClaudeCli extends ClaudeCli {
  private static readonly PROGRAM = fileURLToPath(new URL('./mockClaudeProgram.ts', import.meta.url));

  protected readonly program = process.execPath;
  protected readonly programArgs: string[];

  // One that's signed in, and says authStatus of its sign-in (`claude auth status --text`), or
  // without that, one that isn't signed in.
  constructor(authStatus?: string) {
    super();
    this.programArgs = [MockClaudeCli.PROGRAM, ...(authStatus === undefined ? [] : [`--auth-status=${authStatus}`])];
  }

  // How one was started, as it says in the first line of what it printed (printed), each line
  // parsed from its JSON.
  static readStart(printed: unknown[]) {
    // As MockClaudeProgram prints it.
    return printed[0] as MockClaudeStart;
  }
}

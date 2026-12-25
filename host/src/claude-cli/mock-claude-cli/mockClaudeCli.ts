// A mock of claude for the tests, which calls no model: MockClaudeProgram, run with Node
// in a process of its own, as claude is, so the tests can write to it, signal it and see
// it exit. mockClaudeProgram.ts says what it prints and what it answers.
import { fileURLToPath } from 'node:url';
import { ClaudeCli } from '../claudeCli.ts';

export class MockClaudeCli extends ClaudeCli {
  protected readonly program = process.execPath;
  protected readonly programArgs = [fileURLToPath(new URL('./mockClaudeProgram.ts', import.meta.url))];
}

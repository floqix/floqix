// Runs in the main process (see the top of main.ts): a change wasn't compared with its file as
// the file doesn't hold what Claude's call is about (see UncomparedReason).
import { UncomparedReason } from './uncomparedReason.main.ts';

export class UnmatchedFile extends UncomparedReason {
  reason(input: Record<string, unknown>, name: string) {
    return `${name} doesn't have the ${input.notebook_path === undefined ? 'text that Claude replaces' : 'cell that Claude changes'}`;
  }
}

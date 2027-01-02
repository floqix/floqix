// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a call of a tool in a session's conversation, as Claude reads it (see SessionTurn):
// the tool, by the name Claude knows it by, with what it was called for, and how the call
// ended. What the tool returned isn't in it, as it's most of a conversation's size, and often
// other people's text.
import type { ToolStep } from '../../../../bridge.ts';

export class ToolCallWords {
  // What says what a call was for, by the names Claude Code's own tools have for it: the
  // first of these that a call has.
  private static readonly FIELDS = ['command', 'file_path', 'notebook_path', 'pattern', 'url', 'query', 'skill', 'description', 'prompt'];

  // The call, such as "Bash: npm test", or for a tool with none of those fields, all it was
  // called with, in JSON.
  static of(step: ToolStep) {
    const input = step.input ?? {};
    const field = ToolCallWords.FIELDS.map((name) => input[name]).find((value) => typeof value === 'string' && value.trim());
    if (typeof field === 'string') return `${step.tool}: ${field.trim()}`;
    return Object.keys(input).length > 0 ? `${step.tool}: ${JSON.stringify(input)}` : step.tool;
  }

  // How the call ended, or that it runs still, or undefined for one that did what it was
  // called for.
  static state({ status, exitCode }: ToolStep) {
    if (status === 'done') return undefined;
    return status === 'failed' && exitCode ? `exit code ${exitCode}` : status;
  }
}

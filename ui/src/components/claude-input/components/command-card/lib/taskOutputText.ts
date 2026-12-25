import { TerminalText } from '@/components/claude-input/lib/terminalText';

// What a command in the background printed, as its card shows it (see OutputTail).
export class TaskOutputText {
  // The text of what it printed (output): without colour codes, each line a progress bar
  // rewrote with carriage returns at its last state, and, when it's only the end
  // (truncated), without its first line, which the cut may have split.
  static of(output: string, truncated: boolean) {
    const lines = TerminalText.withoutEscapes(output)
      .split('\n')
      .map((line) => line.replace(/\r$/, '').split('\r').at(-1) ?? '');
    return (truncated ? lines.slice(1) : lines).join('\n');
  }
}

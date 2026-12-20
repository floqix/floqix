// Runs in the main process (see the top of main.ts): what a command claude runs in the
// background has printed, as claude reads the end of it for the app (get_task_output,
// see TabClaude.taskOutput in tabClaude.main.ts). It needs nothing of Electron's, so the test beside it can
// load it.
import type { TaskOutput } from '../../../lib/bridge.ts';
import type { ControlResponse } from './interfaces/ControlResponse.main.ts';

export class CommandOutput {
  // The escape sequences a terminal reads as colours and cursor moves, which would show
  // as clutter such as [0m.
  private static readonly ANSI = /\x1b\[[0-?]*[ -/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g;

  // How much of a line is kept, in characters: more than a line under a step shows.
  private static readonly MAX_LINE = 300;

  // claude's answer to get_task_output (response) as the page gets it: the end of the
  // output, how much was printed in all, and whether that's all of it; or why claude
  // couldn't read it, such as for a task it doesn't have.
  static of(response: ControlResponse): TaskOutput {
    if (response.subtype !== 'success') return { error: response.error || "Claude couldn't read the command's output." };
    const { output, total_bytes: totalBytes, truncated } = response.response ?? {};
    if (typeof output !== 'string') return { error: "Claude couldn't read the command's output." };
    return { output, totalBytes: typeof totalBytes === 'number' ? totalBytes : output.length, truncated: truncated === true };
  }

  // The last line of text that isn't blank, without its colour codes, and of a line a
  // progress bar rewrote with carriage returns, only its last state, cut to MAX_LINE
  // characters; or none when it has printed nothing.
  static lastLine(text: string) {
    const lines = text.replace(CommandOutput.ANSI, '').split(/\r?\n/);
    for (let index = lines.length - 1; index >= 0; index -= 1) {
      const line = lines[index]
        .split('\r')
        .findLast((state) => state.trim() !== '')
        ?.trim();
      if (line) return line.length > CommandOutput.MAX_LINE ? `${line.slice(0, CommandOutput.MAX_LINE)}…` : line;
    }
    return undefined;
  }
}

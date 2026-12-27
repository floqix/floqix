// Runs in the main process (see the top of main.ts): how much of a tool call the app
// keeps in its step: what Claude called the tool with, whose fields ToolCallHandlers picks
// by the tool's kind, and what came of it.
import type { CutPayload } from '../../../../lib/bridge.ts';
import type { ContentBlock } from '../../../../lib/claude-client/interfaces/StreamMessage.main.ts';

export class StepPayloads {
  // How much of a step is kept, in characters: a tool's input or answer up to 8K, and the
  // last 64K of what a command printed, which is where a build or test run says how it
  // went. Past them a step would cost more to send and save than a reader gets from it. A
  // permission request keeps as much (see permissionRequests.main.ts).
  static readonly MAX_PAYLOAD = 8 * 1024;
  private static readonly MAX_OUTPUT = 64 * 1024;

  // A tool's input or answer as it's kept: itself while it's small enough, or else a
  // placeholder that says it wasn't kept and how big it was ({ cut: true, size }). An
  // input's placeholder keeps its short text fields, such as a file's path or a search's
  // pattern, so the chat can still name the step.
  static of<T>(value: T) {
    const size = typeof value === 'string' ? value.length : (JSON.stringify(value) ?? '').length;
    if (size <= StepPayloads.MAX_PAYLOAD) return value;
    const kept: Record<string, string> = {};
    if (value && typeof value === 'object') {
      for (const [key, field] of Object.entries(value)) {
        if (typeof field === 'string' && field.length <= 300) kept[key] = field;
      }
    }
    const cut: CutPayload = { ...kept, cut: true, size };
    return cut;
  }

  // The text of a tool's result, which claude gives as a string or as blocks of text and
  // images.
  static resultText(content: Extract<ContentBlock, { type: 'tool_result' }>['content']) {
    if (typeof content === 'string') return content;
    if (!Array.isArray(content)) return '';
    return content.map((block) => (block.type === 'text' ? block.text : block.type === 'image' ? '[image]' : '')).join('\n');
  }

  // What a command printed, its last MAX_OUTPUT characters (outputCut when that's not all),
  // and its exit code when it exited non-zero, which claude puts on a line of its own
  // before the output.
  static commandResult(text: string) {
    const exit = /^Exit code (\d+)\r?\n?/.exec(text);
    const output = exit ? text.slice(exit[0].length) : text;
    const cut = output.length > StepPayloads.MAX_OUTPUT;
    return {
      output: cut ? output.slice(-StepPayloads.MAX_OUTPUT) : output,
      outputCut: cut,
      exitCode: exit ? Number(exit[1]) : undefined,
    };
  }

  // A text field of what a tool was called with, when it is one.
  static textField(value: unknown) {
    return typeof value === 'string' ? value : undefined;
  }
}

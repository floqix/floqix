// Runs in the main process (see the top of main.ts): what claude says in a request to use a
// tool (see ToolPermissionAsk), as text the chat can show.
import type { ToolPermissionAsk } from '../../../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';

export class AskText {
  // text without the terminal's colour codes and the other control characters claude may
  // leave in what it says, but for tabs and line breaks; undefined when nothing's left.
  static plain(text: unknown) {
    if (typeof text !== 'string') return undefined;
    const plain = text
      .replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, '')
      .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')
      .trim();
    return plain || undefined;
  }

  // The name of the tool claude asks to use (ask).
  static toolOf(ask: ToolPermissionAsk) {
    return AskText.plain(ask.tool_name) ?? 'a tool';
  }
}

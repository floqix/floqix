// The base class of what titles the calls of one tool (see ToolTitleHandlers).
import type { ToolCallTitle } from './toolCallTitle.ts';
import type { ToolTitleInput } from './toolTitleInput.ts';

export abstract class ToolTitleHandler {
  // Whether given is a call of this tool.
  abstract isMatch(given: ToolTitleInput): boolean;

  // Titles the call, once isMatch has said that given is one of this tool's.
  abstract handle(given: ToolTitleInput): ToolCallTitle;
}

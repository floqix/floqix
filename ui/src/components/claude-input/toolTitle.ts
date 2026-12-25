// The title of a tool call, in the words the Claude Code extension for VS Code gives
// each of Claude Code's tools, as the user asked: on a subagent's timeline (see
// TimelineStep), and on a subagent's card in the chat's map of them (see AgentCard),
// for what it's doing and the calls it made. Our own code, written to read as the
// extension's titles do.

import type { ToolStep } from '@/lib/bridge';
import type { ToolCallTitle } from './lib/tool-title-handlers/toolCallTitle';
import { ToolTitleHandlers } from './lib/tool-title-handlers/toolTitleHandlers';
import { ToolTitleInput } from './lib/tool-title-handlers/toolTitleInput';

export class ToolTitle {
  // The title of a tool call (step; see ToolCallTitle).
  static of(step: ToolStep): ToolCallTitle {
    return ToolTitleHandlers.handle(new ToolTitleInput(step));
  }
}

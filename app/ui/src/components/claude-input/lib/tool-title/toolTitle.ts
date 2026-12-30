// The title of a tool call, in a few words for each of Claude Code's tools: on a
// subagent's timeline (see TimelineStep), and on a subagent's card in the chat's map of
// them (see AgentCard), for what it's doing and the calls it made.

import type { ToolStep } from '@/lib/bridge';
import type { ToolCallTitle } from './tool-title-handlers/toolCallTitle';
import { ToolTitleHandlers } from './tool-title-handlers/toolTitleHandlers';
import { ToolTitleInput } from './tool-title-handlers/toolTitleInput';

export class ToolTitle {
  // The title of a tool call (step; see ToolCallTitle).
  static of(step: ToolStep): ToolCallTitle {
    return ToolTitleHandlers.handle(new ToolTitleInput(step));
  }
}

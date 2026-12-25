// Titles a call that starts a subagent.
import { Subagents } from '../../../subagents.ts';
import { ToolCallTitle } from '../toolCallTitle.ts';
import { ToolTitleHandler } from '../toolTitleHandler.ts';
import type { ToolTitleInput } from '../toolTitleInput.ts';
import { AgentToolTitleInput } from './agentToolTitleInput.ts';

export class AgentToolTitleHandler extends ToolTitleHandler {
  isMatch(given: ToolTitleInput) {
    return Subagents.isAgentCall(given.step);
  }

  handle(given: ToolTitleInput) {
    const input = new AgentToolTitleInput(given);
    return new ToolCallTitle('Agent:', input.description);
  }
}

// What claude says of a subagent's task as it works (message, see StreamMessage), as every
// handler of it gets it, with the details its call has so far (agent). What each subtype
// says is in an input of its own, which extends this one.
import type { AgentDetails } from '../../../../../../../lib/bridge.ts';
import type { StreamMessage } from '../../../../../../../lib/claude-client/interfaces/StreamMessage.main.ts';

export class SubagentTaskInput {
  readonly message: StreamMessage;
  readonly agent: AgentDetails;

  constructor(message: StreamMessage, agent: AgentDetails) {
    this.message = message;
    this.agent = agent;
  }
}

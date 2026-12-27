// What a message about a subagent's task changes in its details (changes), as every handler
// of one returns it, and whether it's the last claude says of the task (ended). A taskId or
// background among the changes is new.
import type { AgentDetails } from '../../../../../../../lib/bridge.ts';

export class SubagentTaskOutput {
  readonly changes: Partial<AgentDetails>;
  readonly ended: boolean;

  constructor(changes: Partial<AgentDetails>, ended = false) {
    this.changes = changes;
    this.ended = ended;
  }
}

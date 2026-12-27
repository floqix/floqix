import type { MockMessage } from './MockMessage.main.ts';
import type { BackgroundOutputs } from './BackgroundOutputs.main.ts';

// What a mock claude does (see MockClaudeCli in mockClaudeCli.main.ts): turns, the turn
// it answers each message with, the first message with the first, and every message
// after the last with the last; and outputs, what each command Claude runs in the
// background has printed, by the command's task ID, which it gives the app as claude
// reads the end of a command's output for it (get_task_output).
export interface MockScript {
  turns: MockMessage[][];
  outputs: BackgroundOutputs;
}

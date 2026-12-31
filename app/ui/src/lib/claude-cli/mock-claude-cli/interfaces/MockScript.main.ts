import type { CommandOutputs } from './CommandOutputs.main.ts';
import type { MockMessage } from './MockMessage.main.ts';

// What a mock claude does (see MockClaudeCli in mockClaudeCli.main.ts): turns, the turn
// it answers each message with, the first message with the first, and every message
// after the last with the last; outputs, what each command Claude runs in the background
// has printed, by the command's task ID, which it gives the app as claude reads the end of
// a command's output for it (get_task_output); and models, the models it offers, each as
// claude describes it when the app asks (see ModelReplies.choicesOf). When they're left out,
// it offers none, and the app asks the claude that's installed for the models that the text
// box's menu lists (see ClaudeStarter.startForModels).
export interface MockScript {
  turns: MockMessage[][];
  outputs: CommandOutputs;
  models?: object[];
}

// The types come by their path rather than through @/, so the tests beside this file,
// which Node runs, can check them too.
import type { ChatMessage } from '../../../lib/bridge.ts';
import type { RollbackPoint } from './interfaces/RollbackPoint.ts';

export class Rollback {
  // Where each answer in the conversation (messages) can be rolled back to (see
  // RollbackPoint), by the answer's place in it: a reply, or a turn you stopped, after a
  // message you sent, when the answer before that message, if there is one, says where
  // claude's session went on from (forkPoint). An answer from before the app kept that,
  // such as one in a conversation started before rollbacks came in, or one to a turn
  // claude couldn't start, leaves the exchange after it with no way back on its own:
  // rolling back an earlier one takes it too. A turn Claude started by itself, with no
  // message of yours before it, isn't an exchange of its own: it's rolled back with the
  // exchange before it.
  static points(messages: ChatMessage[]) {
    const points = new Map<number, RollbackPoint>();
    // Where the answer before the exchange is in messages, or -1 before the first.
    let before = -1;
    messages.forEach((message, index) => {
      if (message.role === 'user') return;
      const start = before + 1;
      const first = messages[start];
      const resumeAt = before < 0 ? null : messages[before].forkPoint;
      const messageId = first.role === 'user' ? (first.runId ?? first.steerId) : undefined;
      const answered = message.role === 'claude' || message.role === 'stopped';
      if (answered && start < index && messageId && resumeAt !== undefined) points.set(index, { start, resumeAt, messageId });
      before = index;
    });
    return points;
  }
}

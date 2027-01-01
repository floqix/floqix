// The types come by their path rather than through @/, so the tests beside this file,
// which Node runs, can check them too.
import type { ChatMessage } from '../../../../lib/bridge.ts';
import type { RollbackPoint } from './RollbackPoint.ts';
import { TurnTracker } from './turnTracker.ts';

// The places in a conversation that it can be rolled back to, one for each answer that can be
// rolled back.
export class RollbackPoints {
  // Where each answer in the conversation (messages) can be rolled back to (see
  // RollbackPoint), by the answer's index in it: a reply, or a turn you stopped, after a
  // message you sent, when the answer before that message, if there is one, says where
  // claude's session went on from (forkPoint). An answer from before the app kept that,
  // such as one in a conversation started before rollbacks came in, or one to a turn
  // claude couldn't start, leaves the turn after it with no way back on its own: rolling
  // back an earlier one takes it too. A turn Claude started by itself, with no message of
  // yours in it, has none either: it's rolled back with the turn before it.
  static of(messages: ChatMessage[]) {
    const points = new Map<number, RollbackPoint>();
    const turns = new TurnTracker();
    messages.forEach((message, index) => {
      if (message.role === 'user') return;
      const { start, before } = turns.end(message, index);
      const first = messages[start];
      const saysWhere = !before || before.forkPoint !== undefined;
      const messageId = first.role === 'user' ? (first.runId ?? first.steerId) : undefined;
      const answered = message.role === 'claude' || message.role === 'stopped';
      if (answered && start < index && messageId && saysWhere) points.set(index, { start, messageId, ...(before && { resumeAt: before.forkPoint }) });
    });
    return points;
  }
}

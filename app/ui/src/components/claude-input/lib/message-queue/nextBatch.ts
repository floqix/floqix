import type { QueuedMessage } from '../../../../lib/interfaces/QueuedMessage.ts';
import { SavedModelPick } from '../../../../lib/savedModelPick.ts';
import { JoinedMessages } from '../joinedMessages.ts';
import { SlashCommand } from '../slashCommand.ts';

// The messages of a chat's queue that go next, together, as one message (see MessageQueue):
// the first alone, or, when stopping Claude has released it, with the released ones after
// it. That's how claude itself takes the messages waiting for it as it starts a turn, joining
// them into one, but it doesn't take all of them so: written to it together, the first starts
// a turn of its own, as claude 2.1.332 did in December 2026.
//
// A slash command goes on its own, as it runs as a command only at the start of a message,
// and a message queued in another permission mode, or with another model or effort level
// picked, or one you're editing, ends the batch before it: the messages released after it go
// at once in a batch of their own.
export class NextBatch {
  // The first of the messages, and those that go with it.
  private readonly first: QueuedMessage;
  private readonly others: QueuedMessage[];

  private constructor(first: QueuedMessage, others: QueuedMessage[]) {
    this.first = first;
    this.others = others;
  }

  // The messages at the front of queue that go next. None while there are none, or while
  // you're editing the first (the message with the ID editingId), which holds the queue until
  // you've saved or cancelled the edit.
  static of(queue: QueuedMessage[], editingId?: string) {
    const [first, ...after] = queue;
    if (!first || first.id === editingId) return undefined;
    if (!NextBatch.goesWithOthers(first)) return new NextBatch(first, []);
    const end = after.findIndex(
      (message) => message.id === editingId || !NextBatch.goesWithOthers(message) || !NextBatch.goTheSameWay(message, first),
    );
    return new NextBatch(first, end === -1 ? after : after.slice(0, end));
  }

  // The rest of queue, which it's the front of.
  restOf(queue: QueuedMessage[]) {
    return queue.slice(1 + this.others.length);
  }

  // The one message they go as, in the permission mode they share, with the model and effort
  // level they share (pick), and when you sent it, once it waits for the session's turn to run
  // (sentAt).
  asOne() {
    const { id, permissionMode, sentAt } = this.first;
    return { id, ...JoinedMessages.of([this.first, ...this.others]), permissionMode, pick: NextBatch.pickOf(this.first), sentAt };
  }

  // Whether it waits for the session's turn to run already, as the one message it goes as.
  isInLine() {
    return this.first.sentAt !== undefined && this.others.length === 0;
  }

  // Whether two queued messages (one and other) go in the same permission mode, with the
  // same model and effort level, so they can go as one.
  private static goTheSameWay(one: QueuedMessage, other: QueuedMessage) {
    const [onePick, otherPick] = [NextBatch.pickOf(one), NextBatch.pickOf(other)];
    const samePick = onePick.model === otherPick.model && onePick.effort === otherPick.effort && onePick.afterSwitch === otherPick.afterSwitch;
    return one.permissionMode === other.permissionMode && samePick;
  }

  // The model and effort level a queued message (message) goes with: for one queued before
  // the app could pick a model, neither, so Claude Code's settings choose, as they did then,
  // and for one saved before a pick left out what it left to them, as SavedModelPick reads it.
  private static pickOf(message: QueuedMessage) {
    return SavedModelPick.of(message.pick);
  }

  // Whether a message (message) can go together with others: it's released, and not a
  // slash command.
  private static goesWithOthers(message: QueuedMessage) {
    return message.released === true && !SlashCommand.matches(message.text);
  }
}

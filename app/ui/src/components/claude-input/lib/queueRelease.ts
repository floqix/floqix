// Its imports come by their path rather than through @/, and with their extension, so
// the tests beside this file, which Node runs, can load it.
import type { ModelPick } from '../../../lib/interfaces/ModelPick.ts';
import type { QueuedMessage } from '../../../lib/interfaces/QueuedMessage.ts';
import { SlashCommand } from './slashCommand.ts';

// What a chat's queue sends next, once Claude is done (see the queue in ClaudeInput.tsx).
// The queue goes one message at a time, each once Claude has answered the one before,
// but as the user asked, stopping Claude releases the messages waiting then (released;
// see QueuedMessage), which go at once, as one message: their texts one after another,
// with a blank line between, and all their files. That's how claude itself takes the
// messages waiting for it as it starts a turn, joining them into one, but it doesn't
// take all of them so: written to it together, the first starts a turn of its own, as
// claude 2.1.332 did in December 2026.
//
// A slash command goes on its own, as it runs as a command only at the start of a
// message, and a message queued in another permission mode, or with another model or
// effort level picked, or one you're editing, ends the batch before it: the messages
// released after it go at once in a batch of their own.
//
// What goes next may have to wait for the session's turn to run, as its project runs as
// many sessions as it may (see ConcurrencyLimit). It's one message from then on (inLine),
// which the conversation shows rather than the queue, and stopping takes it back, with the
// rest of the queue, for the text box (takenBack).
export class QueueRelease {
  // What a message queued before the app could pick a model goes with: neither picked, so
  // Claude Code's settings choose, as they did then.
  private static readonly NO_PICK: ModelPick = { model: null, effort: null };

  // The queue (queue) with every message in it released, as stopping Claude leaves it, or
  // the queue itself when each one already is, so the chat doesn't render for nothing.
  static released(queue: QueuedMessage[]) {
    return queue.every((message) => message.released) ? queue : queue.map((message) => ({ ...message, released: true }));
  }

  // The messages at the front of the queue (queue) that go next, together: the first,
  // and, when it's released, the released messages after it that can go with it (see
  // above). None while you're editing the first (the message with the ID editingId),
  // which holds the queue until you've saved or cancelled the edit.
  static next(queue: QueuedMessage[], editingId: string | null): QueuedMessage[] {
    const [first, ...after] = queue;
    if (!first || first.id === editingId) return [];
    const going = [first];
    if (!QueueRelease.goesWithOthers(first)) return going;
    for (const message of after) {
      if (message.id === editingId || !QueueRelease.goesWithOthers(message) || !QueueRelease.goTheSameWay(message, first)) break;
      going.push(message);
    }
    return going;
  }

  // The one message that messages going together (going, from next) go as, in the
  // permission mode they share, with the model and effort level they share (pick).
  static joined(going: QueuedMessage[]) {
    return { ...QueueRelease.together(going), permissionMode: going[0].permissionMode, pick: QueueRelease.pickOf(going[0]) };
  }

  // The queue (queue) once what goes next (going, from next) waits for the session's turn
  // to run, from at (a Date.now() time): as the one message it goes as, at the front. When
  // that waits already, it's the queue itself, so the chat doesn't render for nothing.
  static inLine(queue: QueuedMessage[], going: QueuedMessage[], at: number): QueuedMessage[] {
    const [first, ...others] = going;
    if (first.sentAt !== undefined && others.length === 0) return queue;
    return [{ id: first.id, ...QueueRelease.joined(going), sentAt: first.sentAt ?? at }, ...queue.slice(going.length)];
  }

  // The text and files of messages (messages) as one, for the text box to take back.
  static takenBack(messages: Pick<QueuedMessage, 'text' | 'files'>[]) {
    return QueueRelease.together(messages);
  }

  // The text of messages (messages) one after another, with a blank line between, and all
  // their files.
  private static together(messages: Pick<QueuedMessage, 'text' | 'files'>[]) {
    return {
      text: messages.map((message) => message.text).filter((text) => text !== '').join('\n\n'),
      files: messages.flatMap((message) => message.files),
    };
  }

  // Whether two queued messages (one and other) go in the same permission mode, with the
  // same model and effort level, so they can go as one.
  private static goTheSameWay(one: QueuedMessage, other: QueuedMessage) {
    const [onePick, otherPick] = [QueueRelease.pickOf(one), QueueRelease.pickOf(other)];
    return one.permissionMode === other.permissionMode && onePick.model === otherPick.model && onePick.effort === otherPick.effort;
  }

  // The model and effort level a queued message (message) goes with.
  private static pickOf(message: QueuedMessage) {
    return message.pick ?? QueueRelease.NO_PICK;
  }

  // Whether a message (message) can go together with others: it's released, and not a
  // slash command.
  private static goesWithOthers(message: QueuedMessage) {
    return message.released === true && !SlashCommand.matches(message.text);
  }
}

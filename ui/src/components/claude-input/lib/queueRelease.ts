// Its imports come by their path rather than through @/, and with their extension, so
// the tests beside this file, which Node runs, can load it.
import type { Draft } from '../../../lib/interfaces/Draft.ts';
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
// Messages that waited when the app was closed go back in the text box, joined the same
// way, rather than going by themselves once it reopens (see draftOf).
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
    return {
      text: going.map((message) => message.text).filter((text) => text !== '').join('\n\n'),
      files: going.flatMap((message) => message.files),
      permissionMode: going[0].permissionMode,
      pick: QueueRelease.pickOf(going[0]),
    };
  }

  // What the text box holds once the messages that waited in the queue (queue) go back in
  // it, as when the app reopens on a chat it was closed on, rather than going by
  // themselves: one message, joined as released ones are (see joined), each file with an
  // ID of the box's own (see AttachedFile), in the first one's permission mode and with
  // its pick; or undefined when none waited.
  static draftOf(queue: QueuedMessage[] | undefined): Draft | undefined {
    if (!queue?.length) return undefined;
    const { text, files, permissionMode, pick } = QueueRelease.joined(queue);
    return { text, files: files.map((file) => ({ ...file, id: crypto.randomUUID() })), permissionMode, pick };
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

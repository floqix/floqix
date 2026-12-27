// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import type { QueuedMessage } from '../../../../lib/interfaces/QueuedMessage.ts';
import type { WrittenMessage } from '../../../../lib/interfaces/WrittenMessage.ts';
import { NextBatch } from './nextBatch.ts';

// The messages you sent in a chat that wait their turn, the next first, and which of them
// you're editing in the text box (see ClaudeInput). They go one at a time, each once Claude
// has answered the one before, but as the user asked, stopping Claude releases the messages
// waiting then (released), which go at once, as one message (see NextBatch). Those you queue
// after that go as usual.
//
// What goes next may have to wait for the session's turn to run, as its project runs as many
// sessions as it may (see ConcurrencyLimit). It's one message from then on (withNextInLine),
// which the conversation shows rather than the queue, and stopping takes it back, with the
// rest of the queue, for the text box (toTakeBack).
//
// It never changes: what becomes of the queue gives another, for the chat to keep in its
// place, or the same one when nothing changes, so the chat doesn't render for nothing.
export class MessageQueue {
  // The messages, the next first, and the ID of the one you're editing, or null.
  private readonly list: QueuedMessage[];
  private readonly editingId: string | null;

  constructor(list: QueuedMessage[] = [], editingId: string | null = null) {
    this.list = list;
    this.editingId = editingId;
  }

  // The messages, the next first: the same list for as long as they stay as they are.
  messages(): QueuedMessage[] {
    return this.list;
  }

  isEmpty() {
    return this.list.length === 0;
  }

  // The message you're editing, or null.
  edited(): QueuedMessage | null {
    return this.list.find((message) => message.id === this.editingId) ?? null;
  }

  // Whether the next message goes as soon as Claude isn't working and the session may run, as
  // it does unless you're editing it, or Claude's latest answer was an error (failed): as the
  // user asked of a session cut off or stopped by a problem, the queue then waits until you've
  // sent your next message, which goes first. One that waits for the session's turn already
  // goes all the same.
  nextGoes(failed: boolean): boolean {
    const [first] = this.list;
    return first !== undefined && first.id !== this.editingId && (!failed || first.sentAt !== undefined);
  }

  // What goes next, as the one message it goes as, or undefined while nothing does.
  next() {
    return NextBatch.of(this.list, this.editingId)?.asOne();
  }

  // The message that waits for the session's turn to run, or undefined when none does, or
  // while you're editing it.
  inLine(): QueuedMessage | undefined {
    const [first] = this.list;
    return first?.sentAt !== undefined && first.id !== this.editingId ? first : undefined;
  }

  // The messages that stopping takes back while the first waits for the session's turn, for
  // the text box: all but the one you're editing there.
  toTakeBack(): QueuedMessage[] {
    return this.list.filter((message) => message.id !== this.editingId);
  }

  // Once message waits after the others.
  withLast(message: QueuedMessage): MessageQueue {
    return new MessageQueue([...this.list, message], this.editingId);
  }

  // Once messages wait before the others, in their order.
  withFirst(...messages: QueuedMessage[]): MessageQueue {
    return new MessageQueue([...messages, ...this.list], this.editingId);
  }

  // Once what goes next has gone.
  withoutNext(): MessageQueue {
    const batch = NextBatch.of(this.list, this.editingId);
    return batch ? new MessageQueue(batch.restOf(this.list), this.editingId) : this;
  }

  // Once what goes next waits for the session's turn to run, from at (a Date.now() time): as
  // the one message it goes as, before the rest.
  withNextInLine(at: number): MessageQueue {
    const batch = NextBatch.of(this.list, this.editingId);
    if (!batch || batch.isInLine()) return this;
    const waiting = batch.asOne();
    return new MessageQueue([{ ...waiting, sentAt: waiting.sentAt ?? at }, ...batch.restOf(this.list)], this.editingId);
  }

  // Once stopping Claude has released every message in it.
  released(): MessageQueue {
    if (this.list.every((message) => message.released)) return this;
    return new MessageQueue(this.list.map((message) => ({ ...message, released: true })), this.editingId);
  }

  // Once the messages that stopping takes back are out of it (see toTakeBack).
  withoutTakenBack(): MessageQueue {
    return new MessageQueue(this.list.filter((message) => message.id === this.editingId), this.editingId);
  }

  // Once the message with the ID id is out of it, as you've deleted it, or steered it into
  // Claude's turn. That ends an edit of it.
  without(id: string): MessageQueue {
    return new MessageQueue(this.list.filter((message) => message.id !== id), id === this.editingId ? null : this.editingId);
  }

  // Once you've dragged its messages into the order of ids. A message that isn't in ids, as
  // the queue isn't shown with the one that waits for the session's turn to run, stays first.
  reordered(ids: string[]): MessageQueue {
    const moved = ids.map((id) => this.list.find((message) => message.id === id)).filter((message) => message !== undefined);
    return new MessageQueue([...this.list.filter((message) => !ids.includes(message.id)), ...moved], this.editingId);
  }

  // Once you're editing the message with the ID id in the text box.
  withEdit(id: string): MessageQueue {
    return new MessageQueue(this.list, id);
  }

  // Once you've saved the edit: the message has the text and files the text box had (edit).
  withSavedEdit(edit: WrittenMessage): MessageQueue {
    return new MessageQueue(this.list.map((message) => (message.id === this.editingId ? { ...message, ...edit } : message)));
  }

  // Once you've cancelled the edit, which leaves the message as it was.
  withoutEdit(): MessageQueue {
    return new MessageQueue(this.list);
  }
}

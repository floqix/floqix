import { useRef } from 'react';

// The message the text box sent or steered last: whether that was a moment ago, for
// Ctrl/Cmd+Enter in the empty box, which steers the next queued message (see
// QueuedMessages), but not within a second of a send, when it would steer the message just
// queued.
export class LastSentMessage {
  // How long it stays recent, in ms.
  private static readonly MOMENT_MS = 1000;

  // When the box sent or steered it, as a Date.now() time.
  private sentAt = 0;

  // The LastSentMessage of the text box that calls it, made once for it.
  static useLastSentMessage(): LastSentMessage {
    const last = useRef<LastSentMessage>(null);
    last.current ??= new LastSentMessage();
    return last.current;
  }

  // The box sent or steered a message just now.
  record() {
    this.sentAt = Date.now();
  }

  // Whether the box sent or steered it within the last second.
  isRecent(): boolean {
    return Date.now() - this.sentAt < LastSentMessage.MOMENT_MS;
  }
}

import { useRef } from 'react';

// Whether the text box sent a message a moment ago, for Ctrl/Cmd+Enter in the empty box,
// which steers the next queued message (see QueuedMessages), but not within a second of
// a send, when it would steer the message just queued.
export class RecentSend {
  // How long a send stays recent, in ms.
  private static readonly MOMENT_MS = 1000;

  // When the box last sent or steered a message, as a Date.now() time.
  private sentAt = 0;

  // The RecentSend of the text box that calls it, made once for it.
  static useRecentSend(): RecentSend {
    const recent = useRef<RecentSend | null>(null);
    recent.current ??= new RecentSend();
    return recent.current;
  }

  // The box sent or steered a message just now.
  record() {
    this.sentAt = Date.now();
  }

  // Whether the box sent or steered a message within the last second.
  isRecent(): boolean {
    return Date.now() - this.sentAt < RecentSend.MOMENT_MS;
  }
}

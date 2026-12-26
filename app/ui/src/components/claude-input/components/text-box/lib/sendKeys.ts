import type { KeyboardEvent } from 'react';

// The key presses in the text box that send what's in it (see TextBox): Enter sends it,
// queues it while Claude works, or saves the edit of a queued message, and with Ctrl/Cmd
// held, steers it into the turn Claude is working on, as holding Ctrl/Cmd makes the send
// button do. Shift+Enter adds a line break, and an Enter that confirms an input method's
// composition is left alone.
export class SendKeys {
  // Whether a key press is an Enter that sends (see above).
  static isSend(event: KeyboardEvent): boolean {
    return event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing;
  }

  // Whether Ctrl/Cmd is held, which makes Enter and the send button steer.
  static holdsSteer(event: KeyboardEvent): boolean {
    return event.metaKey || event.ctrlKey;
  }
}

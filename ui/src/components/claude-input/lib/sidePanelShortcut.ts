import type { KeyboardEvent } from 'react';

export class SidePanelShortcut {
  // The keys that open and close the chat's side panel (see ChatSidePanel):
  // Ctrl+Shift+B, or Cmd+Shift+B on a Mac, where Ctrl works too. Its button's tooltip
  // names them so.
  static readonly KEYS = 'Ctrl+Shift+B';

  // Whether a key press (event) is that shortcut: Ctrl or Cmd, and Shift, with the
  // letter B.
  static matches(event: KeyboardEvent) {
    return (event.ctrlKey || event.metaKey) && event.shiftKey && !event.altKey && event.key.toLowerCase() === 'b';
  }
}

import { useEffect, type RefObject } from 'react';

// Where the focus goes as the chat's side panel covers the chat (see ChatSidePanel), which
// is out of reach under it.
export class FocusUnderPanel {
  // Takes the focus to the panel (panel) once it covers the chat (covers), when it was in
  // what's covered, such as the text box as Ctrl+Shift+B opens the panel, so the chat's
  // keys still work. It stays on the panel's button when you clicked that. Once the panel
  // no longer covers the chat, the panel gives it up, for the text box to take back (see
  // PermissionPromptFocus.useReturnToBox).
  static useFocusUnderPanel(covers: boolean, panel: RefObject<HTMLElement | null>) {
    useEffect(() => {
      const cover = panel.current;
      if (!covers || !cover) return;
      if (document.activeElement?.closest('[inert]')) cover.focus();
      return () => {
        const focused = document.activeElement;
        if (focused instanceof HTMLElement && cover.contains(focused)) focused.blur();
      };
    }, [covers]);
  }
}

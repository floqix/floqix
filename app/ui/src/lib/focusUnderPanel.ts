import { useEffect, type createRef } from 'react';

// Where the focus goes as a side panel covers what it's about (see SidePanelRoom), which is
// out of reach under it: the chat's over the chat (ChatSidePanel), or an event's details
// over the Performance page's list (SidePanel).
export class FocusUnderPanel {
  // Takes the focus to the panel (panel) once it covers what it's about (covers), when it
  // was in what's covered, such as the row that opened the panel, so the keyboard goes on
  // in the panel. It stays on the chat's button for the panel when you clicked that. Once
  // the panel no longer covers it, what had the focus gets it back, unless you took the
  // focus elsewhere meanwhile. Neither scrolls to what gets the focus, so what the panel
  // covers stays scrolled as you left it. When nothing covered had it, the panel only gives
  // it up, which the chat's text box then takes (see PermissionPromptFocus.useReturnToBox).
  static useFocusUnderPanel(covers: boolean, panel: ReturnType<typeof createRef<HTMLElement>>) {
    useEffect(() => {
      const cover = panel.current;
      if (!covers || !cover) return;
      const covered = FocusUnderPanel.coveredFocus();
      if (covered) cover.focus({ preventScroll: true });
      return () => {
        const focused = document.activeElement;
        if (focused instanceof HTMLElement && cover.contains(focused)) focused.blur();
        if (document.activeElement === document.body) covered?.focus({ preventScroll: true });
      };
    }, [covers]);
  }

  // What has the focus, when it's covered.
  private static coveredFocus() {
    const focused = document.activeElement;
    return focused instanceof HTMLElement && focused.closest('[inert]') ? focused : undefined;
  }
}

import { useEffect, useState } from 'react';
import type { ReportedArtifact } from '@/lib/bridge';
import type { ChatUiState } from '@/lib/interfaces/ChatUiState';
import { SessionStore } from '@/services/session-store/sessionStore';
import { SidePanelState } from './sidePanelState';

// The side panel at a chat's right (see ChatSidePanel), as the chat keeps it for when it
// starts over: whether it's open, and which of its tabs it shows.
export class KeptSidePanel {
  // What it shows, as of this render.
  readonly now: SidePanelState;
  private readonly setPanel: (change: (panel: SidePanelState) => SidePanelState) => void;

  private constructor(now: SidePanelState, setPanel: KeptSidePanel['setPanel']) {
    this.now = now;
    this.setPanel = setPanel;
  }

  // The side panel of the chat that calls it, of the tab with the ID tabId, as it is in
  // this render, kept as it changes. tooNarrow says whether the window is too narrow for the
  // chat and the panel (see SidePanelRoom).
  static useKeptSidePanel(tabId: number, tooNarrow: boolean) {
    const sessionStore = SessionStore.useSessionStore();
    const [panel, setPanel] = useState(() =>
      SidePanelState.ofKept(sessionStore.kept(tabId, 'sidePanel'), sessionStore.kept(tabId, 'sidePanelTab'), sessionStore.kept(tabId, 'latestChange') !== undefined),
    );
    const now = panel.resized(tooNarrow);
    if (now !== panel) setPanel(now);
    const { sidePanel, sidePanelTab } = now.kept();

    useEffect(() => {
      sessionStore.keep(tabId, 'sidePanel', sidePanel);
    }, [sidePanel]);

    useEffect(() => {
      sessionStore.keep(tabId, 'sidePanelTab', sidePanelTab);
    }, [sidePanelTab]);

    return new KeptSidePanel(now, setPanel);
  }

  // Opens it, or closes it, as its button and Ctrl+Shift+B do, and Escape while it covers the
  // chat.
  readonly toggle = () => {
    this.setPanel((panel) => panel.toggled());
  };

  // Shows a tab, as you pick it.
  readonly showTab = (tab: ChatUiState['sidePanelTab']) => {
    this.setPanel((panel) => panel.tabPicked(tab));
  };

  // Opens the diff of the change that Claude asks to make, from the permission prompt.
  openDiff() {
    this.setPanel((panel) => panel.diffOpened());
  }

  closeDiff() {
    this.setPanel((panel) => panel.diffClosed());
  }

  // Takes in that you've answered what Claude asked.
  answered() {
    this.setPanel((panel) => panel.answered());
  }

  // Takes what Claude reported (reported) in a chat whose artifacts were artifacts, while the
  // change in its Changes tab waits for your answer, or doesn't (waiting).
  takeReport(artifacts: ReportedArtifact[], reported: ReportedArtifact, waiting: boolean) {
    this.setPanel((panel) => panel.reported(artifacts, reported, waiting));
  }
}

import { useEffect, useState } from 'react';
import type { ReportedArtifact } from '@/lib/bridge';
import type { ChatUiState } from '@/lib/interfaces/ChatUiState';
import { SessionStore } from '@/services/session-store/sessionStore';
import { SidePanelOpening } from './sidePanelOpening';

type OpenState = ChatUiState['sidePanel'] | undefined;
type PanelTab = ChatUiState['sidePanelTab'];

// The side panel at a chat's right (see ChatSidePanel), as the chat keeps it for when it
// starts over: whether it's open, and which of its tabs it shows.
export class KeptSidePanel {
  // Whether it's open, or closed once you've closed it, from the first time it opens, and
  // closed until then (see SidePanelOpening), as of this render.
  private readonly state: OpenState;
  private readonly setState: (change: (state: OpenState) => OpenState) => void;
  // The tab you last opened, from the first time you change it.
  private readonly pickedTab: PanelTab | undefined;
  // Shows a tab, as you pick it.
  readonly showTab: (tab: PanelTab) => void;

  private constructor(
    state: OpenState,
    setState: KeptSidePanel['setState'],
    pickedTab: PanelTab | undefined,
    showTab: KeptSidePanel['showTab'],
  ) {
    this.state = state;
    this.setState = setState;
    this.pickedTab = pickedTab;
    this.showTab = showTab;
  }

  // The side panel of the chat that calls it, of the tab with the ID tabId, as it is in
  // this render, kept as it changes.
  static useKeptSidePanel(tabId: number) {
    const sessionStore = SessionStore.useSessionStore();
    const [state, setState] = useState(() => sessionStore.kept(tabId, 'sidePanel'));
    const [pickedTab, showTab] = useState(() => sessionStore.kept(tabId, 'sidePanelTab'));

    useEffect(() => {
      if (state) sessionStore.keep(tabId, 'sidePanel', state);
    }, [state]);

    useEffect(() => {
      if (pickedTab) sessionStore.keep(tabId, 'sidePanelTab', pickedTab);
    }, [pickedTab]);

    return new KeptSidePanel(state, setState, pickedTab, showTab);
  }

  isOpen() {
    return SidePanelOpening.isOpen(this.state);
  }

  // The tab it shows: Artifacts until you change it.
  tab(): PanelTab {
    return this.pickedTab ?? 'artifacts';
  }

  // Opens it, or closes it, as its button and Ctrl+Shift+B do.
  readonly toggle = () => {
    this.setState(SidePanelOpening.toggled);
  };

  // Takes what Claude reported (reported) in a chat whose artifacts were artifacts: news
  // opens it on Artifacts, even once you've closed it (see SidePanelOpening).
  takeReport(artifacts: ReportedArtifact[], reported: ReportedArtifact) {
    if (!SidePanelOpening.opensFor(artifacts, reported)) return;
    this.setState(() => 'open');
    this.showTab('artifacts');
  }
}

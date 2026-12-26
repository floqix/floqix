import type { PanelLayout } from '../interfaces/PanelLayout.ts';
import type { PanelState, SidePanelTab } from '../interfaces/PanelState.ts';
import type { PanelWidths } from '../panelWidths.ts';

// Where an option shows the diff you open, and what becomes of the side panel as you open it,
// close it, answer, and do the rest. Each method but the first two takes what the side panel
// shows (panel) and says what it shows next.
//
// What's here is how the app's side panel works now, with the diff open or closed apart from it,
// and closed by your answer. Each option says where it differs.
export abstract class DiffPlace {
  // What's at the right of the chat, in the room there is.
  abstract layout(panel: PanelState, widths: PanelWidths): PanelLayout;

  // Whether the diff is in view.
  showsDiff(panel: PanelState) {
    return panel.diff;
  }

  // Once you've opened the diff.
  opened(panel: PanelState): PanelState {
    return { ...panel, diff: true };
  }

  // Once you've closed it.
  closed(panel: PanelState): PanelState {
    return { ...panel, diff: false };
  }

  // Once you've allowed the change or denied it. covers says whether the panel is one that covers
  // the chat.
  answered(panel: PanelState, _covers: boolean, _widths: PanelWidths): PanelState {
    return this.closed(panel);
  }

  // Once Claude's turn has ended, so it asks about no more changes.
  ended(panel: PanelState): PanelState {
    return panel;
  }

  // Once you've picked a tab.
  tabPicked(panel: PanelState, tab: SidePanelTab): PanelState {
    return { ...panel, tab };
  }

  // Once you've pressed the side panel's button, or its keys.
  toggled(panel: PanelState, _widths: PanelWidths): PanelState {
    return { ...panel, open: !panel.open };
  }

  // Once something new is in Artifacts, which opens the side panel there. waiting says whether
  // Claude waits for your answer.
  reported(panel: PanelState, _waiting: boolean): PanelState {
    return { ...panel, open: true, tab: 'artifacts' };
  }

  // How wide the side panel is with the diff elsewhere.
  protected static ownWidth(panel: PanelState, widths: PanelWidths) {
    return panel.tab === 'artifacts' && panel.previewing ? widths.preview() : widths.list();
  }
}

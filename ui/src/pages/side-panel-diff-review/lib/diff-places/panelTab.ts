import type { PanelLayout } from '../interfaces/PanelLayout.ts';
import type { PanelState, SidePanelTab } from '../interfaces/PanelState.ts';
import type { PanelWidths } from '../panelWidths.ts';
import { DiffPlace } from './diffPlace.ts';

// The option where the side panel has a tab for the change Claude asks about, Changes. It stays
// open once you've answered, and shows the next change by itself.
export class PanelTab extends DiffPlace {
  layout(panel: PanelState, widths: PanelWidths): PanelLayout {
    return {
      sidePanel: { open: panel.open, width: panel.tab === 'changes' ? widths.diff() : DiffPlace.ownWidth(panel, widths) },
      diff: { open: false, width: 0 },
      toggle: true,
    };
  }

  override showsDiff(panel: PanelState) {
    return panel.open && panel.tab === 'changes';
  }

  override opened(panel: PanelState): PanelState {
    return { ...panel, open: true, tab: 'changes', before: { open: panel.open, tab: panel.tab } };
  }

  // Back to what the panel showed as you opened the diff. When you came to the tab yourself, the
  // panel closes.
  override closed(panel: PanelState): PanelState {
    return { ...panel, open: false, ...panel.before, before: undefined };
  }

  // The tab stays as it is, unless it covers the chat, which you then get back.
  override answered(panel: PanelState, covers: boolean): PanelState {
    return covers ? { ...panel, open: false } : panel;
  }

  override tabPicked(panel: PanelState, tab: SidePanelTab): PanelState {
    return { ...super.tabPicked(panel, tab), before: undefined };
  }

  // What's new leaves the diff open while Claude waits for your answer to it, and is there once
  // you close it.
  override reported(panel: PanelState, waiting: boolean): PanelState {
    if (!waiting || !this.showsDiff(panel)) return super.reported(panel, waiting);
    return { ...panel, news: true, before: { open: true, tab: 'artifacts' } };
  }
}

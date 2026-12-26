import type { PanelLayout } from '../interfaces/PanelLayout.ts';
import type { PanelState, SidePanelTab } from '../interfaces/PanelState.ts';
import type { PanelWidths } from '../panelWidths.ts';
import { DiffPlace } from './diffPlace.ts';

// The option where the diff opens in the side panel, over what it shows, as a commit's view does,
// with a way back. The tabs stay in the corner, and picking one leaves the diff.
export class PanelView extends DiffPlace {
  layout(panel: PanelState, widths: PanelWidths): PanelLayout {
    return {
      sidePanel: { open: panel.open || panel.diff, width: panel.diff ? widths.diff() : DiffPlace.ownWidth(panel, widths) },
      diff: { open: false, width: 0 },
      toggle: true,
    };
  }

  override tabPicked(panel: PanelState, tab: SidePanelTab): PanelState {
    return { ...this.closed(panel), open: true, tab };
  }

  // The button closes the panel with the diff in it.
  override toggled(panel: PanelState, widths: PanelWidths): PanelState {
    return panel.diff ? { ...this.closed(panel), open: false } : super.toggled(panel, widths);
  }

  // What's new waits under the diff.
  override reported(panel: PanelState, waiting: boolean): PanelState {
    return { ...super.reported(panel, waiting), news: panel.diff };
  }
}

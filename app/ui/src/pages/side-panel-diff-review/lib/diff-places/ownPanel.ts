import type { PanelLayout } from '../interfaces/PanelLayout.ts';
import type { PanelState } from '../interfaces/PanelState.ts';
import type { PanelWidths } from '../panelWidths.ts';
import { DiffPlace } from './diffPlace.ts';

// The option where the diff has a panel of its own, which takes the side panel's place, its tabs
// and its button with it, until it closes. The side panel is then as it was.
export class OwnPanel extends DiffPlace {
  layout(panel: PanelState, widths: PanelWidths): PanelLayout {
    const replaced = panel.diff && this.replacesSidePanel(widths);
    return {
      sidePanel: { open: panel.open && !replaced, width: DiffPlace.ownWidth(panel, widths) },
      diff: { open: panel.diff, width: widths.diff() },
      toggle: !replaced,
    };
  }

  // While the diff is in the side panel's place, the keys close the diff.
  override toggled(panel: PanelState, widths: PanelWidths): PanelState {
    return panel.diff && this.replacesSidePanel(widths) ? this.closed(panel) : super.toggled(panel, widths);
  }

  // Whether the diff takes the side panel's place, rather than one beside it.
  protected replacesSidePanel(_widths: PanelWidths) {
    return true;
  }
}

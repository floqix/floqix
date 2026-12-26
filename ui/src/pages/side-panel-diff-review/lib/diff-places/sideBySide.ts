import type { PanelLayout } from '../interfaces/PanelLayout.ts';
import type { PanelState } from '../interfaces/PanelState.ts';
import type { PanelWidths } from '../panelWidths.ts';
import { OwnPanel } from './ownPanel.ts';

// The option where the diff has a column between the chat and the side panel, so both stay in
// view, where there's room for all three. It then stays open from one change to the next, so the
// two beside it don't take another width with every answer, until Claude's turn ends. Where
// there isn't room, it takes the side panel's place until you answer.
export class SideBySide extends OwnPanel {
  override layout(panel: PanelState, widths: PanelWidths): PanelLayout {
    const layout = super.layout(panel, widths);
    if (!layout.diff.open || !layout.sidePanel.open) return layout;
    const shared = widths.sharedWith(layout.sidePanel.width);
    return { ...layout, sidePanel: { open: true, width: shared.sidePanel }, diff: { open: true, width: shared.diff } };
  }

  override answered(panel: PanelState, covers: boolean, widths: PanelWidths): PanelState {
    return covers || this.replacesSidePanel(widths) ? this.closed(panel) : panel;
  }

  override ended(panel: PanelState): PanelState {
    return this.closed(panel);
  }

  protected override replacesSidePanel(widths: PanelWidths) {
    return !widths.fitsThree();
  }
}

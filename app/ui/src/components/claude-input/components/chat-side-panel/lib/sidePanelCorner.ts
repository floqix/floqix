// The top right corner of a chat's side panel, where its tabs sit beside its button (see
// SidePanelTabs and SidePanelToggle), and how the top of each of the panel's views stays
// clear of it.
export class SidePanelCorner {
  // The room the corner takes, which the panel (ChatSidePanel) sets for its views: the button,
  // 28px wide and 8px in from the panel's edge, the tabs 12px before it, 28px buttons 2px
  // apart, and about 12px before them, with two tabs, and with three once the panel has
  // Changes too. Kept whole for Tailwind to find.
  static readonly WITH_TWO_TABS = '[--side-panel-corner:120px]';
  static readonly WITH_THREE_TABS = '[--side-panel-corner:150px]';

  // What a view's top takes to leave that room at its right.
  static readonly CLEAR = 'pr-(--side-panel-corner)';
}

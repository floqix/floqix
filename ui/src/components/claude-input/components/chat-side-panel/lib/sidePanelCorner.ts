// The top right corner of a chat's side panel, where its tabs sit beside its button (see
// SidePanelTabs and SidePanelToggle), and how the top of each of the panel's views stays
// clear of it.
export class SidePanelCorner {
  // The room a view's top leaves at its right for the tabs and the button: the button,
  // 28px wide and 8px in from the panel's edge, the tabs 12px before it, two 28px buttons
  // 2px apart, and about 12px before them. Kept whole for Tailwind to find.
  static readonly CLEAR = 'pr-30';
}

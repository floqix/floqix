// The side panel's tabs, with Changes in the option that has one.
export type SidePanelTab = 'changes' | 'artifacts' | 'performance';

// What a demo's side panel shows: whether it's open, its open tab, and whether Artifacts shows
// the preview in the list's place (previewing). diff says whether the diff is open, in an option
// that shows it anywhere but in a tab, and before, in the one that has a tab for it, what the
// panel showed as you opened the diff. news says that Artifacts has something new, which the diff
// has kept you from seeing.
export interface PanelState {
  open: boolean;
  tab: SidePanelTab;
  previewing: boolean;
  diff: boolean;
  before?: { open: boolean; tab: SidePanelTab };
  news: boolean;
}

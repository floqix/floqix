// What a chat keeps of its side panel, for when it starts over (see SidePanelState and
// ChatUiState): whether it's open beside the chat (sidePanel), and the tab that's on there
// (sidePanelTab).
export interface KeptSidePanel {
  sidePanel: 'open' | 'closed';
  sidePanelTab: 'changes' | 'artifacts' | 'performance';
}

// What a chat keeps of its side panel, for when it starts over (see SidePanelState and
// ChatUiState, which extends it): whether it's open beside the chat (sidePanel, 'open' or
// 'closed'), and the tab that's on there (sidePanelTab).
export interface KeptSidePanel {
  sidePanel: string;
  sidePanelTab: string;
}

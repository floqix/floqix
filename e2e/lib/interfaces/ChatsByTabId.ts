// Each tab's conversation, by the tab's ID, as the app saves it in its data folder, for a
// test to write there before the app starts (see AppFolders.sessions).
export interface ChatsByTabId {
  [tabId: number]: object;
}

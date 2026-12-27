// The conversations the app opens with, as it saves them: each tab's, by the tab's ID (see
// AppFolders.sessions).
export interface SavedChats {
  [tabId: number]: object;
}

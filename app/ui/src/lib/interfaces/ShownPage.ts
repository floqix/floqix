import type { ChatSize } from './ChatSize.ts';

// What the panel beside the sidebar shows, as the hang log has it (see PageHangLog): its page,
// by name (see PanelPage.name), such as 'chat', and by its ID, the session, project, task or host
// that the page is of, if any, with how much there is in the session's chat.
export interface ShownPage {
  page: string;
  tabId?: number;
  projectId?: number;
  taskId?: number;
  hostId?: number;
  chat?: ChatSize;
}

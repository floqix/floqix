// A task of the claude of the tab with the ID tabId, by the task's ID (taskId), such as a
// command it runs in the background (see BackgroundCommand), to read the end of its
// output or to stop it. Whichever answer started it, the tab's claude runs it.
export interface TaskRequest {
  tabId: number;
  taskId: string;
}

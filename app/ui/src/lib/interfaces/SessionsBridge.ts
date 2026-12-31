import type { LoadedSessions } from './LoadedSessions.ts';
import type { SavedTabs } from './SavedTabs.ts';
import type { Chat } from './Chat.ts';
import type { ProjectAccess } from './ProjectAccess.ts';
import type { SessionWait } from './SessionWait.ts';
import type { Task } from './Task.ts';
import type { TaskContents } from './TaskContents.ts';

// The sessions, kept in the app's data folder so they're there again after the app
// restarts (see sessionStore.main.ts). Claude's tools change what's saved too, and the page is
// told of each change, with its number, once it's saved (see PendingChanges in
// pendingChanges.main.ts).
export interface SessionsBridge {
  // The sessions as they were last saved, when any are (see LoadedSessions).
  load(): Promise<LoadedSessions>;
  // Saves the list of tabs and projects, which has the changes of Claude's tools up to the one
  // numbered lastTaken in it. atWork has the IDs of the tabs whose sessions are at work now, which
  // isn't saved, for the main process to know how many of a project's sessions run (see
  // SessionStatePublisher).
  saveTabs(tabs: SavedTabs, lastTaken: number, atWork: number[]): Promise<void>;
  // Saves the conversation of the tab with the ID id.
  saveChat(id: number, chat: Chat): Promise<void>;
  // Removes the conversation of the tab with the ID id.
  deleteChat(id: number): Promise<void>;
  // Calls listener each time Claude changes a task, with the task's ID and what it changed of
  // it, such as its status. It returns a function that stops the calls.
  onTaskChanged(listener: (taskId: number, changes: Partial<TaskContents>, number: number) => void): () => void;
  // Calls listener each time Claude creates a task, with the task. It returns a function that
  // stops the calls.
  onTaskCreated(listener: (task: Task, number: number) => void): () => void;
  // Calls listener each time Claude deletes tasks, once you've allowed it, with their IDs. It
  // returns a function that stops the calls.
  onTasksDeleted(listener: (taskIds: number[], number: number) => void): () => void;
  // Calls listener each time you let the sessions in one project read those in another, as
  // Claude asked you to in a chat. It returns a function that stops the calls.
  onAccessAllowed(listener: (access: ProjectAccess, number: number) => void): () => void;
  // Calls listener with every session that waits its turn to run each time that changes (see
  // ConcurrencyManager). It returns a function that stops the calls.
  onWaits(listener: (waits: SessionWait[]) => void): () => void;
}

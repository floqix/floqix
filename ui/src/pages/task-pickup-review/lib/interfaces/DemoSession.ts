// A session in the sidebar of the review's demos: its ID, its title, the project it's in,
// by its ID, or null for none, and the task it works on, by its ID, when it's a task's.
// Then the message you, or the app for a task, sent it last, and when (sentAt, a
// Date.now() time), and Claude's answer to it (reply), which shows once Claude has
// finished: meanwhile it's working. It's unread from when Claude finishes until you open
// it.
export interface DemoSession {
  id: number;
  title: string;
  projectId: number | null;
  taskId?: number;
  message: string;
  reply: string;
  sentAt: number;
  working: boolean;
  unread: boolean;
}

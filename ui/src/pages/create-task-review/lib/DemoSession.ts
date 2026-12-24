// A session in the sidebar of the review's demos, there to set the tasks beside: its ID
// and title, the project it's in, by its ID, or null for none, the message it began with
// and Claude's answer, and how many minutes ago you sent it.
export interface DemoSession {
  id: number;
  title: string;
  projectId: number | null;
  message: string;
  reply: string;
  minutesAgo: number;
}
